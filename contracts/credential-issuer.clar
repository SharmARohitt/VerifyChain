;; VerifyChain Credential Issuer Contract
;; Manages trusted issuers and verifiable credentials

;; Import identity registry
(use-trait identity-registry-trait .identity-registry.identity-registry-trait)

;; Constants
(define-constant CONTRACT_OWNER tx-sender)
(define-constant ERR_UNAUTHORIZED (err u200))
(define-constant ERR_ISSUER_NOT_FOUND (err u201))
(define-constant ERR_ISSUER_EXISTS (err u202))
(define-constant ERR_CREDENTIAL_NOT_FOUND (err u203))
(define-constant ERR_CREDENTIAL_EXPIRED (err u204))
(define-constant ERR_CREDENTIAL_REVOKED (err u205))
(define-constant ERR_INVALID_ISSUER (err u206))
(define-constant ERR_IDENTITY_NOT_ACTIVE (err u207))

;; Credential status
(define-constant CREDENTIAL_ACTIVE u1)
(define-constant CREDENTIAL_REVOKED u2)

;; Data structures
(define-map issuers
  { issuer-did: (string-ascii 64) }
  {
    name: (string-ascii 128),
    description: (string-ascii 256),
    website: (optional (string-ascii 256)),
    public-key: (buff 33),
    reputation-score: uint,
    total-issued: uint,
    total-revoked: uint,
    registered-at: uint,
    status: uint
  }
)

(define-map credentials
  { credential-id: (string-ascii 64) }
  {
    issuer-did: (string-ascii 64),
    subject-did: (string-ascii 64),
    credential-type: (string-ascii 64),
    credential-hash: (buff 32),
    signature: (buff 65),
    issued-at: uint,
    expires-at: (optional uint),
    status: uint,
    metadata-uri: (optional (string-ascii 256))
  }
)

(define-map user-credentials
  { user-did: (string-ascii 64), credential-type: (string-ascii 64) }
  { credential-id: (string-ascii 64) }
)

;; Counters
(define-data-var credential-counter uint u0)
(define-data-var issuer-counter uint u0)

;; Events
(define-data-var last-event-id uint u0)

;; Private functions
(define-private (generate-credential-id)
  (let ((counter (+ (var-get credential-counter) u1)))
    (var-set credential-counter counter)
    (concat "cred:" (int-to-ascii counter))
  )
)

(define-private (is-issuer-authorized (issuer-did (string-ascii 64)))
  (match (map-get? issuers { issuer-did: issuer-did })
    issuer (is-eq (get status issuer) u1)
    false
  )
)

;; Public functions

;; Register a new trusted issuer (only contract owner)
(define-public (register-issuer 
  (issuer-did (string-ascii 64))
  (name (string-ascii 128))
  (description (string-ascii 256))
  (website (optional (string-ascii 256)))
  (public-key (buff 33))
)
  (let ((existing-issuer (map-get? issuers { issuer-did: issuer-did })))
    ;; Check authorization
    (asserts! (is-eq tx-sender CONTRACT_OWNER) ERR_UNAUTHORIZED)
    
    ;; Check if issuer already exists
    (asserts! (is-none existing-issuer) ERR_ISSUER_EXISTS)
    
    ;; Register issuer
    (map-set issuers
      { issuer-did: issuer-did }
      {
        name: name,
        description: description,
        website: website,
        public-key: public-key,
        reputation-score: u100, ;; Start with neutral score
        total-issued: u0,
        total-revoked: u0,
        registered-at: block-height,
        status: u1 ;; Active
      }
    )
    
    ;; Update counter
    (var-set issuer-counter (+ (var-get issuer-counter) u1))
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Issue a verifiable credential
(define-public (issue-credential
  (issuer-did (string-ascii 64))
  (subject-did (string-ascii 64))
  (credential-type (string-ascii 64))
  (credential-hash (buff 32))
  (signature (buff 65))
  (expires-at (optional uint))
  (metadata-uri (optional (string-ascii 256)))
)
  (let (
    (issuer (unwrap! (map-get? issuers { issuer-did: issuer-did }) ERR_ISSUER_NOT_FOUND))
    (credential-id (generate-credential-id))
    (current-block block-height)
  )
    ;; Check if issuer is authorized
    (asserts! (is-issuer-authorized issuer-did) ERR_INVALID_ISSUER)
    
    ;; TODO: Verify that subject-did exists and is active in identity registry
    
    ;; Create credential
    (map-set credentials
      { credential-id: credential-id }
      {
        issuer-did: issuer-did,
        subject-did: subject-did,
        credential-type: credential-type,
        credential-hash: credential-hash,
        signature: signature,
        issued-at: current-block,
        expires-at: expires-at,
        status: CREDENTIAL_ACTIVE,
        metadata-uri: metadata-uri
      }
    )
    
    ;; Map user credential for easy lookup
    (map-set user-credentials
      { user-did: subject-did, credential-type: credential-type }
      { credential-id: credential-id }
    )
    
    ;; Update issuer stats
    (map-set issuers
      { issuer-did: issuer-did }
      (merge issuer {
        total-issued: (+ (get total-issued issuer) u1)
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok credential-id)
  )
)

;; Revoke a credential
(define-public (revoke-credential (credential-id (string-ascii 64)))
  (let (
    (credential (unwrap! (map-get? credentials { credential-id: credential-id }) ERR_CREDENTIAL_NOT_FOUND))
    (issuer (unwrap! (map-get? issuers { issuer-did: (get issuer-did credential) }) ERR_ISSUER_NOT_FOUND))
  )
    ;; Check authorization (only issuer can revoke)
    (asserts! (is-issuer-authorized (get issuer-did credential)) ERR_UNAUTHORIZED)
    
    ;; Update credential status
    (map-set credentials
      { credential-id: credential-id }
      (merge credential {
        status: CREDENTIAL_REVOKED
      })
    )
    
    ;; Update issuer stats
    (map-set issuers
      { issuer-did: (get issuer-did credential) }
      (merge issuer {
        total-revoked: (+ (get total-revoked issuer) u1)
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Verify a credential
(define-read-only (verify-credential (credential-id (string-ascii 64)))
  (match (map-get? credentials { credential-id: credential-id })
    credential 
    (let ((current-block block-height))
      ;; Check if credential is active
      (if (is-eq (get status credential) CREDENTIAL_ACTIVE)
        ;; Check expiration
        (match (get expires-at credential)
          expiry (if (> current-block expiry)
                   (err ERR_CREDENTIAL_EXPIRED)
                   (ok credential))
          (ok credential))
        (err ERR_CREDENTIAL_REVOKED)))
    (err ERR_CREDENTIAL_NOT_FOUND)
  )
)

;; Get issuer information
(define-read-only (get-issuer (issuer-did (string-ascii 64)))
  (map-get? issuers { issuer-did: issuer-did })
)

;; Get credential information
(define-read-only (get-credential (credential-id (string-ascii 64)))
  (map-get? credentials { credential-id: credential-id })
)

;; Get user's credential of specific type
(define-read-only (get-user-credential (user-did (string-ascii 64)) (credential-type (string-ascii 64)))
  (match (map-get? user-credentials { user-did: user-did, credential-type: credential-type })
    mapping (map-get? credentials { credential-id: (get credential-id mapping) })
    none
  )
)

;; Check if credential is valid (active and not expired)
(define-read-only (is-credential-valid (credential-id (string-ascii 64)))
  (match (verify-credential credential-id)
    credential true
    error false
  )
)

;; Get issuer count
(define-read-only (get-issuer-count)
  (var-get issuer-counter)
)

;; Get credential count
(define-read-only (get-credential-count)
  (var-get credential-counter)
)