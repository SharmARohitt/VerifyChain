;; VerifyChain Reputation Oracle Contract
;; Tracks issuer credibility and user verification history

;; Constants
(define-constant ERR_UNAUTHORIZED (err u500))
(define-constant ERR_ISSUER_NOT_FOUND (err u501))
(define-constant ERR_INVALID_RATING (err u502))
(define-constant ERR_ALREADY_RATED (err u503))
(define-constant ERR_INSUFFICIENT_HISTORY (err u504))

;; Rating bounds
(define-constant MIN_RATING u1)
(define-constant MAX_RATING u5)
(define-constant INITIAL_REPUTATION u100)
(define-constant SPAM_THRESHOLD u10)

;; Data structures
(define-map issuer-reputation
  { issuer-did: (string-ascii 64) }
  {
    total-score: uint,
    rating-count: uint,
    average-rating: uint,
    credentials-issued: uint,
    credentials-revoked: uint,
    last-updated: uint,
    status: uint ;; 1=active, 2=flagged, 3=suspended
  }
)

(define-map user-ratings
  { user: principal, issuer-did: (string-ascii 64) }
  {
    rating: uint,
    comment: (optional (string-ascii 256)),
    timestamp: uint
  }
)

(define-map verification-history
  { user-did: (string-ascii 64) }
  {
    total-verifications: uint,
    successful-verifications: uint,
    failed-verifications: uint,
    last-verification: uint,
    reputation-score: uint
  }
)

(define-map suspicious-activity
  { reporter: principal }
  {
    reports: (list 100 {
      target: (string-ascii 64),
      reason: (string-ascii 256),
      timestamp: uint,
      severity: uint
    })
  }
)

(define-map activity-flags
  { target: (string-ascii 64) }
  {
    flag-count: uint,
    last-flagged: uint,
    status: uint,
    review-required: bool
  }
)

;; Global statistics
(define-data-var total-ratings uint u0)
(define-data-var total-flags uint u0)

;; Events
(define-data-var last-event-id uint u0)

;; Private functions
(define-private (calculate-reputation-score 
  (total-score uint) 
  (rating-count uint) 
  (credentials-issued uint) 
  (credentials-revoked uint)
)
  (if (is-eq rating-count u0)
    INITIAL_REPUTATION
    (let (
      (average-rating (/ total-score rating-count))
      (revocation-rate (if (is-eq credentials-issued u0) 
        u0 
        (/ (* credentials-revoked u100) credentials-issued)))
      (base-score (* average-rating u20)) ;; Scale 1-5 to 20-100
      (penalty (/ revocation-rate u2)) ;; Reduce score based on revocation rate
    )
      (if (> base-score penalty)
        (- base-score penalty)
        u1)
    )
  )
)

(define-private (is-valid-rating (rating uint))
  (and (>= rating MIN_RATING) (<= rating MAX_RATING))
)

;; Public functions

;; Rate an issuer
(define-public (rate-issuer 
  (issuer-did (string-ascii 64))
  (rating uint)
  (comment (optional (string-ascii 256)))
)
  (let (
    (existing-rating (map-get? user-ratings { user: tx-sender, issuer-did: issuer-did }))
    (current-reputation (default-to 
      {
        total-score: u0,
        rating-count: u0,
        average-rating: u0,
        credentials-issued: u0,
        credentials-revoked: u0,
        last-updated: u0,
        status: u1
      }
      (map-get? issuer-reputation { issuer-did: issuer-did })
    ))
  )
    ;; Validate rating
    (asserts! (is-valid-rating rating) ERR_INVALID_RATING)
    
    ;; Check if user already rated this issuer
    (asserts! (is-none existing-rating) ERR_ALREADY_RATED)
    
    ;; Record user rating
    (map-set user-ratings
      { user: tx-sender, issuer-did: issuer-did }
      {
        rating: rating,
        comment: comment,
        timestamp: stacks-block-height
      }
    )
    
    ;; Update issuer reputation
    (let (
      (new-total-score (+ (get total-score current-reputation) rating))
      (new-rating-count (+ (get rating-count current-reputation) u1))
      (new-average (/ new-total-score new-rating-count))
    )
      (map-set issuer-reputation
        { issuer-did: issuer-did }
        (merge current-reputation {
          total-score: new-total-score,
          rating-count: new-rating-count,
          average-rating: new-average,
          last-updated: stacks-block-height
        })
      )
    )
    
    ;; Update global counter
    (var-set total-ratings (+ (var-get total-ratings) u1))
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Update issuer statistics (called by credential-issuer contract)
(define-public (update-issuer-stats 
  (issuer-did (string-ascii 64))
  (credentials-issued uint)
  (credentials-revoked uint)
)
  (let (
    (current-reputation (default-to 
      {
        total-score: u0,
        rating-count: u0,
        average-rating: u0,
        credentials-issued: u0,
        credentials-revoked: u0,
        last-updated: u0,
        status: u1
      }
      (map-get? issuer-reputation { issuer-did: issuer-did })
    ))
  )
    ;; TODO: Add authorization check (only credential-issuer contract should call this)
    
    ;; Update statistics
    (map-set issuer-reputation
      { issuer-did: issuer-did }
      (merge current-reputation {
        credentials-issued: credentials-issued,
        credentials-revoked: credentials-revoked,
        last-updated: stacks-block-height
      })
    )
    
    (ok true)
  )
)

;; Flag suspicious activity
(define-public (flag-suspicious-activity 
  (target (string-ascii 64))
  (reason (string-ascii 256))
  (severity uint)
)
  (let (
    (current-reports (default-to 
      { reports: (list) }
      (map-get? suspicious-activity { reporter: tx-sender })
    ))
    (current-flags (default-to 
      {
        flag-count: u0,
        last-flagged: u0,
        status: u1,
        review-required: false
      }
      (map-get? activity-flags { target: target })
    ))
    (new-report {
      target: target,
      reason: reason,
      timestamp: stacks-block-height,
      severity: severity
    })
  )
    ;; Validate severity (1-5 scale)
    (asserts! (and (>= severity u1) (<= severity u5)) ERR_INVALID_RATING)
    
    ;; Add report to reporter's history
    (map-set suspicious-activity
      { reporter: tx-sender }
      {
        reports: (unwrap! 
          (as-max-len? (append (get reports current-reports) new-report) u100)
          (err u999))
      }
    )
    
    ;; Update target's flag count
    (let ((new-flag-count (+ (get flag-count current-flags) u1)))
      (map-set activity-flags
        { target: target }
        {
          flag-count: new-flag-count,
          last-flagged: stacks-block-height,
          status: (if (> new-flag-count SPAM_THRESHOLD) u2 u1), ;; Auto-flag if too many reports
          review-required: (> new-flag-count SPAM_THRESHOLD)
        }
      )
    )
    
    ;; Update global counter
    (var-set total-flags (+ (var-get total-flags) u1))
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)

;; Update user verification history
(define-public (record-verification 
  (user-did (string-ascii 64))
  (successful bool)
)
  (let (
    (current-history (default-to 
      {
        total-verifications: u0,
        successful-verifications: u0,
        failed-verifications: u0,
        last-verification: u0,
        reputation-score: INITIAL_REPUTATION
      }
      (map-get? verification-history { user-did: user-did })
    ))
  )
    ;; TODO: Add authorization check (only verification-request contract should call this)
    
    ;; Update verification history
    (map-set verification-history
      { user-did: user-did }
      {
        total-verifications: (+ (get total-verifications current-history) u1),
        successful-verifications: (if successful 
          (+ (get successful-verifications current-history) u1)
          (get successful-verifications current-history)),
        failed-verifications: (if successful
          (get failed-verifications current-history)
          (+ (get failed-verifications current-history) u1)),
        last-verification: stacks-block-height,
        reputation-score: (calculate-user-reputation-score current-history successful)
      }
    )
    
    (ok true)
  )
)

;; Calculate user reputation score based on verification history
(define-private (calculate-user-reputation-score (history (tuple (total-verifications uint) (successful-verifications uint) (failed-verifications uint) (last-verification uint) (reputation-score uint))) (successful bool))
  (let (
    (total (get total-verifications history))
    (success-count (if successful 
      (+ (get successful-verifications history) u1)
      (get successful-verifications history)))
  )
    (if (is-eq total u0)
      INITIAL_REPUTATION
      (/ (* success-count u100) (+ total u1)))
  )
)

;; Read-only functions

;; Get issuer reputation score
(define-read-only (get-issuer-score (issuer-did (string-ascii 64)))
  (match (map-get? issuer-reputation { issuer-did: issuer-did })
    reputation 
    (calculate-reputation-score 
      (get total-score reputation)
      (get rating-count reputation)
      (get credentials-issued reputation)
      (get credentials-revoked reputation))
    INITIAL_REPUTATION
  )
)

;; Get detailed issuer reputation
(define-read-only (get-issuer-reputation (issuer-did (string-ascii 64)))
  (map-get? issuer-reputation { issuer-did: issuer-did })
)

;; Get user's rating for an issuer
(define-read-only (get-user-rating (user principal) (issuer-did (string-ascii 64)))
  (map-get? user-ratings { user: user, issuer-did: issuer-did })
)

;; Get user verification history
(define-read-only (get-user-history (user-did (string-ascii 64)))
  (map-get? verification-history { user-did: user-did })
)

;; Get activity flags for a target
(define-read-only (get-activity-flags (target (string-ascii 64)))
  (map-get? activity-flags { target: target })
)

;; Check if issuer is trustworthy (score above threshold)
(define-read-only (is-issuer-trustworthy (issuer-did (string-ascii 64)))
  (>= (get-issuer-score issuer-did) u70) ;; 70% threshold
)

;; Get global statistics
(define-read-only (get-global-stats)
  {
    total-ratings: (var-get total-ratings),
    total-flags: (var-get total-flags),
    last-event-id: (var-get last-event-id)
  }
)

;; Administrative functions (contract owner only)

;; Resolve flagged activity
(define-public (resolve-flag 
  (target (string-ascii 64))
  (resolution uint) ;; 1=cleared, 2=confirmed, 3=suspended
)
  (let (
    (current-flags (unwrap! (map-get? activity-flags { target: target }) ERR_ISSUER_NOT_FOUND))
  )
    ;; TODO: Add contract owner authorization check
    
    ;; Update flag status
    (map-set activity-flags
      { target: target }
      (merge current-flags {
        status: resolution,
        review-required: false
      })
    )
    
    ;; Emit event
    (var-set last-event-id (+ (var-get last-event-id) u1))
    
    (ok true)
  )
)