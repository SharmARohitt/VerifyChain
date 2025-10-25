;; VerifyChain Identity Registry Contract
;; Manages decentralized identifiers (DIDs) and identity commitments

;; Constants
(define-constant CONTRACT_OWNER tx-sender)
(define-constant ERR_UNAUTHORIZED (err u100))
(define-constant ERR_IDENTITY_EXISTS (err u101))
(define-constant ERR_IDENTITY_NOT_FOUND (err u102))
(define-constant ERR_INVALID_STATUS (err u103))

;; Identity status types
(define-constant STATUS_ACTIVE u1)
(define-constant STATUS_SUSPENDED u2)
(define-constant STATUS_REVOKED u3)

;; Data structures
(define-map identities
  { did: (string-ascii 64) }
  {
    owner: principal,
    identity-hash: (buff 32),
    status: uint,
    created-at: uint,
    updated-at: uint,
    metadata-uri: (optional (string-ascii 256))
  }
)

(define-map user-identities
  { user: principal }
  { did: (string-ascii 64) }
)

;; Identity counter for generating unique DIDs
(define-data-var identity-counter uint u0)

;; Events
(define-data-var last-event-id uint u0)

;; Private functions
(define-private (generate-did (user principal))
  (let ((counter (+ (var-get identity-counter) u1)))
    (var-set identity-counter counter)
    (concat "did:stacks:" (int-to-ascii counter))
  )
)

(define-private (is-valid-status (status uint))
  (or (is-eq status STATUS_ACTIVE)
      (or (is-eq status STATUS_SUSPENDED)
          (is-eq status STATUS_REVOKED)))
)

;; Public functions

;; Create a new decentralized identity
(define-public (create-identity (identity-hash (buff 32)) (metadata-uri (optional (string-ascii 256))))
  (let (
    (user tx-sender)
    (existing-identity (map-get? user-identities { user: user }))
    (new-did (generate-did user))
    (current-block block-height)
  )
    ;; Check if user already has an identity
    (asserts! (is-none existing-identity) ERR_IDENTITY_EXISTS)
    
    ;; Create identity record
    (map-set identities
      { did: new-did }
      {
        owner: user,
        identity-hash: identity-hash,
        status: STATUS_ACTIVE,
        created-at: current-block,
        updated-at: current-block,
        metadata-uri: metadata-uri
      }
    )
    
    ;; Map user to DID
    (map-set user-identities
      { user: user }
      { did: new-did }
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok new-did)
  )
)

;; Get identity by DID
(define-read-only (get-identity (did (string-ascii 64)))
  (map-get? identities { did: did })
)

;; Get user's DID
(define-read-only (get-user-did (user principal))
  (map-get? user-identities { user: user })
)

;; Update identity hash (only by owner)
(define-public (update-identity-hash (did (string-ascii 64)) (new-hash (buff 32)))
  (let (
    (identity (unwrap! (map-get? identities { did: did }) ERR_IDENTITY_NOT_FOUND))
    (current-block block-height)
  )
    ;; Check authorization
    (asserts! (is-eq tx-sender (get owner identity)) ERR_UNAUTHORIZED)
    
    ;; Update identity
    (map-set identities
      { did: did }
      (merge identity {
        identity-hash: new-hash,
        updated-at: current-block
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Update identity status (only by contract owner or identity owner)
(define-public (update-identity-status (did (string-ascii 64)) (new-status uint))
  (let (
    (identity (unwrap! (map-get? identities { did: did }) ERR_IDENTITY_NOT_FOUND))
    (current-block block-height)
  )
    ;; Validate status
    (asserts! (is-valid-status new-status) ERR_INVALID_STATUS)
    
    ;; Check authorization (contract owner or identity owner)
    (asserts! (or (is-eq tx-sender CONTRACT_OWNER)
                  (is-eq tx-sender (get owner identity))) ERR_UNAUTHORIZED)
    
    ;; Update status
    (map-set identities
      { did: did }
      (merge identity {
        status: new-status,
        updated-at: current-block
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Revoke identity (sets status to revoked)
(define-public (revoke-identity (did (string-ascii 64)))
  (update-identity-status did STATUS_REVOKED)
)

;; Check if identity is active
(define-read-only (is-identity-active (did (string-ascii 64)))
  (match (map-get? identities { did: did })
    identity (is-eq (get status identity) STATUS_ACTIVE)
    false
  )
)

;; Get identity count
(define-read-only (get-identity-count)
  (var-get identity-counter)
)

;; Get last event ID
(define-read-only (get-last-event-id)
  (var-get last-event-id)
)