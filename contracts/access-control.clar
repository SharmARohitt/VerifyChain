;; VerifyChain Access Control Contract
;; Manages user permissions for credential sharing and time-bound access grants

;; Constants
(define-constant ERR_UNAUTHORIZED (err u400))
(define-constant ERR_ACCESS_NOT_FOUND (err u401))
(define-constant ERR_ACCESS_EXPIRED (err u402))
(define-constant ERR_ACCESS_REVOKED (err u403))
(define-constant ERR_INVALID_DURATION (err u404))
(define-constant ERR_INSUFFICIENT_SIGNERS (err u405))

;; Access status
(define-constant ACCESS_ACTIVE u1)
(define-constant ACCESS_REVOKED u2)
(define-constant ACCESS_EXPIRED u3)

;; Data structures
(define-map access-grants
  { grant-id: (string-ascii 64) }
  {
    grantor-did: (string-ascii 64),
    grantee: principal,
    credential-types: (list 10 (string-ascii 64)),
    granted-at: uint,
    expires-at: uint,
    status: uint,
    purpose: (string-ascii 256),
    conditions: (optional (string-ascii 512))
  }
)

(define-map user-grants
  { user-did: (string-ascii 64) }
  { active-grants: (list 100 (string-ascii 64)) }
)

(define-map grantee-access
  { grantee: principal }
  { granted-access: (list 100 (string-ascii 64)) }
)

;; Multi-signature access for sensitive credentials
(define-map multisig-requirements
  { user-did: (string-ascii 64), credential-type: (string-ascii 64) }
  {
    required-signers: uint,
    authorized-signers: (list 5 principal),
    threshold: uint
  }
)

(define-map multisig-approvals
  { grant-id: (string-ascii 64) }
  {
    approvers: (list 5 principal),
    approval-count: uint,
    required-count: uint,
    approved: bool
  }
)

;; Counters
(define-data-var grant-counter uint u0)

;; Events
(define-data-var last-event-id uint u0)

;; Private functions
(define-private (generate-grant-id)
  (let ((counter (+ (var-get grant-counter) u1)))
    (var-set grant-counter counter)
    (concat "grant:" (int-to-ascii counter))
  )
)

(define-private (is-access-expired (grant-id (string-ascii 64)))
  (match (map-get? access-grants { grant-id: grant-id })
    grant (> block-height (get expires-at grant))
    true
  )
)

(define-private (requires-multisig (user-did (string-ascii 64)) (credential-type (string-ascii 64)))
  (is-some (map-get? multisig-requirements { user-did: user-did, credential-type: credential-type }))
)

;; Public functions

;; Grant access to credentials
(define-public (grant-access
  (grantor-did (string-ascii 64))
  (grantee principal)
  (credential-types (list 10 (string-ascii 64)))
  (duration-blocks uint)
  (purpose (string-ascii 256))
  (conditions (optional (string-ascii 512)))
)
  (let (
    (grant-id (generate-grant-id))
    (current-block block-height)
    (expires-at (+ current-block duration-blocks))
  )
    ;; Validate duration
    (asserts! (> duration-blocks u0) ERR_INVALID_DURATION)
    (asserts! (<= duration-blocks u52560) ERR_INVALID_DURATION) ;; Max 1 year
    
    ;; TODO: Verify that tx-sender owns the grantor-did
    
    ;; Check if any credential requires multi-sig
    (let ((needs-multisig (fold check-multisig-requirement credential-types false)))
      (if needs-multisig
        ;; Create pending grant for multi-sig approval
        (begin
          (map-set access-grants
            { grant-id: grant-id }
            {
              grantor-did: grantor-did,
              grantee: grantee,
              credential-types: credential-types,
              granted-at: current-block,
              expires-at: expires-at,
              status: ACCESS_REVOKED, ;; Pending approval
              purpose: purpose,
              conditions: conditions
            }
          )
          ;; Initialize multi-sig approval tracking
          (map-set multisig-approvals
            { grant-id: grant-id }
            {
              approvers: (list),
              approval-count: u0,
              required-count: u2, ;; Default threshold
              approved: false
            }
          )
        )
        ;; Direct grant without multi-sig
        (begin
          (map-set access-grants
            { grant-id: grant-id }
            {
              grantor-did: grantor-did,
              grantee: grantee,
              credential-types: credential-types,
              granted-at: current-block,
              expires-at: expires-at,
              status: ACCESS_ACTIVE,
              purpose: purpose,
              conditions: conditions
            }
          )
          ;; Add to user's active grants
          (update-user-grants grantor-did grant-id)
          ;; Add to grantee's access list
          (update-grantee-access grantee grant-id)
        )
      )
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok grant-id)
  )
)

;; Helper function to check multi-sig requirements
(define-private (check-multisig-requirement (credential-type (string-ascii 64)) (acc bool))
  (or acc (requires-multisig "temp-did" credential-type)) ;; TODO: Use actual grantor-did
)

;; Helper function to update user grants
(define-private (update-user-grants (user-did (string-ascii 64)) (grant-id (string-ascii 64)))
  (let (
    (current-grants (default-to 
      { active-grants: (list) }
      (map-get? user-grants { user-did: user-did })
    ))
  )
    (map-set user-grants
      { user-did: user-did }
      {
        active-grants: (unwrap! 
          (as-max-len? (append (get active-grants current-grants) grant-id) u100)
          false)
      }
    )
  )
)

;; Helper function to update grantee access
(define-private (update-grantee-access (grantee principal) (grant-id (string-ascii 64)))
  (let (
    (current-access (default-to 
      { granted-access: (list) }
      (map-get? grantee-access { grantee: grantee })
    ))
  )
    (map-set grantee-access
      { grantee: grantee }
      {
        granted-access: (unwrap! 
          (as-max-len? (append (get granted-access current-access) grant-id) u100)
          false)
      }
    )
  )
)

;; Revoke access grant
(define-public (revoke-access (grant-id (string-ascii 64)))
  (let (
    (grant (unwrap! (map-get? access-grants { grant-id: grant-id }) ERR_ACCESS_NOT_FOUND))
  )
    ;; TODO: Verify that tx-sender owns the grantor-did
    
    ;; Update grant status
    (map-set access-grants
      { grant-id: grant-id }
      (merge grant {
        status: ACCESS_REVOKED
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Check if access is valid
(define-public (check-permission 
  (grant-id (string-ascii 64))
  (grantee principal)
  (credential-type (string-ascii 64))
)
  (let (
    (grant (unwrap! (map-get? access-grants { grant-id: grant-id }) ERR_ACCESS_NOT_FOUND))
  )
    ;; Check if grantee matches
    (asserts! (is-eq grantee (get grantee grant)) ERR_UNAUTHORIZED)
    
    ;; Check if access is active
    (asserts! (is-eq (get status grant) ACCESS_ACTIVE) ERR_ACCESS_REVOKED)
    
    ;; Check if not expired
    (asserts! (not (is-access-expired grant-id)) ERR_ACCESS_EXPIRED)
    
    ;; Check if credential type is included
    (asserts! (is-some (index-of (get credential-types grant) credential-type)) ERR_UNAUTHORIZED)
    
    (ok grant)
  )
)

;; Set access expiry
(define-public (set-access-expiry (grant-id (string-ascii 64)) (new-expiry uint))
  (let (
    (grant (unwrap! (map-get? access-grants { grant-id: grant-id }) ERR_ACCESS_NOT_FOUND))
  )
    ;; TODO: Verify that tx-sender owns the grantor-did
    
    ;; Validate new expiry
    (asserts! (> new-expiry block-height) ERR_INVALID_DURATION)
    
    ;; Update expiry
    (map-set access-grants
      { grant-id: grant-id }
      (merge grant {
        expires-at: new-expiry
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Multi-signature approval for sensitive credentials
(define-public (approve-multisig-grant (grant-id (string-ascii 64)))
  (let (
    (approval (unwrap! (map-get? multisig-approvals { grant-id: grant-id }) ERR_ACCESS_NOT_FOUND))
    (grant (unwrap! (map-get? access-grants { grant-id: grant-id }) ERR_ACCESS_NOT_FOUND))
  )
    ;; Check if already approved
    (asserts! (not (get approved approval)) ERR_UNAUTHORIZED)
    
    ;; Check if signer is authorized (TODO: implement proper authorization check)
    
    ;; Add approver if not already in list
    (let (
      (current-approvers (get approvers approval))
      (new-approvers (if (is-some (index-of current-approvers tx-sender))
        current-approvers
        (unwrap! (as-max-len? (append current-approvers tx-sender) u5) (err u999))))
      (new-count (len new-approvers))
    )
      ;; Update approval tracking
      (map-set multisig-approvals
        { grant-id: grant-id }
        (merge approval {
          approvers: new-approvers,
          approval-count: new-count,
          approved: (>= new-count (get required-count approval))
        })
      )
      
      ;; If threshold reached, activate the grant
      (if (>= new-count (get required-count approval))
        (begin
          (map-set access-grants
            { grant-id: grant-id }
            (merge grant {
              status: ACCESS_ACTIVE
            })
          )
          ;; Add to tracking lists
          (update-user-grants (get grantor-did grant) grant-id)
          (update-grantee-access (get grantee grant) grant-id)
        )
        true
      )
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Read-only functions

;; Get access grant details
(define-read-only (get-access-grant (grant-id (string-ascii 64)))
  (map-get? access-grants { grant-id: grant-id })
)

;; Get user's active grants
(define-read-only (get-user-grants (user-did (string-ascii 64)))
  (match (map-get? user-grants { user-did: user-did })
    grants (get active-grants grants)
    (list)
  )
)

;; Get grantee's access list
(define-read-only (get-grantee-access (grantee principal))
  (match (map-get? grantee-access { grantee: grantee })
    access (get granted-access access)
    (list)
  )
)

;; Check if access is currently valid
(define-read-only (is-access-valid (grant-id (string-ascii 64)))
  (match (map-get? access-grants { grant-id: grant-id })
    grant 
    (and 
      (is-eq (get status grant) ACCESS_ACTIVE)
      (not (is-access-expired grant-id)))
    false
  )
)

;; Get multi-sig approval status
(define-read-only (get-multisig-status (grant-id (string-ascii 64)))
  (map-get? multisig-approvals { grant-id: grant-id })
)