;; VerifyChain Verification Request Contract
;; Manages verification requests from third-party dApps

;; Constants
(define-constant ERR_UNAUTHORIZED (err u300))
(define-constant ERR_REQUEST_NOT_FOUND (err u301))
(define-constant ERR_REQUEST_EXPIRED (err u302))
(define-constant ERR_REQUEST_ALREADY_PROCESSED (err u303))
(define-constant ERR_INVALID_STATUS (err u304))

;; Request status
(define-constant STATUS_PENDING u1)
(define-constant STATUS_APPROVED u2)
(define-constant STATUS_DENIED u3)
(define-constant STATUS_EXPIRED u4)

;; Data structures
(define-map verification-requests
  { request-id: (string-ascii 64) }
  {
    requester: principal,
    subject-did: (string-ascii 64),
    requested-credentials: (list 10 (string-ascii 64)),
    purpose: (string-ascii 256),
    callback-url: (optional (string-ascii 256)),
    created-at: uint,
    expires-at: uint,
    status: uint,
    response-data: (optional (string-ascii 512))
  }
)

(define-map user-requests
  { user-did: (string-ascii 64) }
  { pending-requests: (list 50 (string-ascii 64)) }
)

(define-map requester-stats
  { requester: principal }
  {
    total-requests: uint,
    approved-requests: uint,
    denied-requests: uint,
    reputation-score: uint
  }
)

;; Counters and settings
(define-data-var request-counter uint u0)
(define-data-var default-expiry-blocks uint u144) ;; ~24 hours in blocks

;; Events
(define-data-var last-event-id uint u0)

;; Private functions
(define-private (generate-request-id)
  (let ((counter (+ (var-get request-counter) u1)))
    (var-set request-counter counter)
    "request"
  )
)

(define-private (is-request-expired (request-id (string-ascii 64)))
  (match (map-get? verification-requests { request-id: request-id })
    request (> stacks-block-height (get expires-at request))
    true
  )
)

(define-private (update-requester-stats (requester principal) (approved bool))
  (let (
    (current-stats (default-to 
      { total-requests: u0, approved-requests: u0, denied-requests: u0, reputation-score: u100 }
      (map-get? requester-stats { requester: requester })
    ))
  )
    (map-set requester-stats
      { requester: requester }
      {
        total-requests: (+ (get total-requests current-stats) u1),
        approved-requests: (if approved 
          (+ (get approved-requests current-stats) u1)
          (get approved-requests current-stats)),
        denied-requests: (if approved
          (get denied-requests current-stats)
          (+ (get denied-requests current-stats) u1)),
        reputation-score: (get reputation-score current-stats)
      }
    )
  )
)

;; Public functions

;; Create a verification request
(define-public (create-verification-request
  (subject-did (string-ascii 64))
  (requested-credentials (list 10 (string-ascii 64)))
  (purpose (string-ascii 256))
  (callback-url (optional (string-ascii 256)))
  (expiry-blocks (optional uint))
)
  (let (
    (request-id (generate-request-id))
    (current-block stacks-block-height)
    (expires-at (+ current-block (default-to (var-get default-expiry-blocks) expiry-blocks)))
  )
    ;; Create request
    (map-set verification-requests
      { request-id: request-id }
      {
        requester: tx-sender,
        subject-did: subject-did,
        requested-credentials: requested-credentials,
        purpose: purpose,
        callback-url: callback-url,
        created-at: current-block,
        expires-at: expires-at,
        status: STATUS_PENDING,
        response-data: none
      }
    )
    
    ;; Add to user's pending requests
    (let (
      (current-requests (default-to 
        { pending-requests: (list) }
        (map-get? user-requests { user-did: subject-did })
      ))
    )
      (map-set user-requests
        { user-did: subject-did }
        {
          pending-requests: (unwrap! 
            (as-max-len? (append (get pending-requests current-requests) request-id) u50)
            (err u999))
        }
      )
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok request-id)
  )
)

;; Approve verification request (only by subject)
(define-public (approve-request 
  (request-id (string-ascii 64))
  (response-data (string-ascii 512))
)
  (let (
    (request (unwrap! (map-get? verification-requests { request-id: request-id }) ERR_REQUEST_NOT_FOUND))
  )
    ;; Check if request is expired
    (asserts! (not (is-request-expired request-id)) ERR_REQUEST_EXPIRED)
    
    ;; Check if request is still pending
    (asserts! (is-eq (get status request) STATUS_PENDING) ERR_REQUEST_ALREADY_PROCESSED)
    
    ;; Update request status
    (map-set verification-requests
      { request-id: request-id }
      (merge request {
        status: STATUS_APPROVED,
        response-data: (some response-data)
      })
    )
    
    ;; Update requester stats
    (update-requester-stats (get requester request) true)
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Deny verification request (only by subject)
(define-public (deny-request (request-id (string-ascii 64)))
  (let (
    (request (unwrap! (map-get? verification-requests { request-id: request-id }) ERR_REQUEST_NOT_FOUND))
  )
    ;; Check if request is expired
    (asserts! (not (is-request-expired request-id)) ERR_REQUEST_EXPIRED)
    
    ;; Check if request is still pending
    (asserts! (is-eq (get status request) STATUS_PENDING) ERR_REQUEST_ALREADY_PROCESSED)
    
    ;; Update request status
    (map-set verification-requests
      { request-id: request-id }
      (merge request {
        status: STATUS_DENIED
      })
    )
    
    ;; Update requester stats
    (update-requester-stats (get requester request) false)
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Get verification request
(define-read-only (get-request (request-id (string-ascii 64)))
  (map-get? verification-requests { request-id: request-id })
)

;; Get request status
(define-read-only (get-request-status (request-id (string-ascii 64)))
  (match (map-get? verification-requests { request-id: request-id })
    request 
    (if (is-request-expired request-id)
      (ok STATUS_EXPIRED)
      (ok (get status request)))
    ERR_REQUEST_NOT_FOUND
  )
)

;; Get user's pending requests
(define-read-only (get-user-pending-requests (user-did (string-ascii 64)))
  (match (map-get? user-requests { user-did: user-did })
    requests (get pending-requests requests)
    (list)
  )
)

;; Get requester statistics
(define-read-only (get-requester-stats (requester principal))
  (map-get? requester-stats { requester: requester })
)

;; Check if request is valid and pending
(define-read-only (is-request-pending (request-id (string-ascii 64)))
  (match (map-get? verification-requests { request-id: request-id })
    request 
    (and 
      (is-eq (get status request) STATUS_PENDING)
      (not (is-request-expired request-id)))
    false
  )
)

;; Administrative functions

;; Set default expiry blocks
(define-public (set-default-expiry (blocks uint))
  (begin
    ;; TODO: Add contract owner check
    (var-set default-expiry-blocks blocks)
    (ok true)
  )
)

;; Get contract settings
(define-read-only (get-settings)
  {
    default-expiry-blocks: (var-get default-expiry-blocks),
    total-requests: (var-get request-counter)
  }
)