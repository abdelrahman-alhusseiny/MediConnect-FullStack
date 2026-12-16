
import { useCallback, useEffect, useState } from 'react'
import './DoctorReviews.css'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  CalendarCheck,
  History,
  MessageSquare,
  Bell,
  UserCircle,
  LogOut,
  Star,
  Users,
  RefreshCw,
  MessageCircle,
  Award,
  HeartPulse,
  ChevronRight,
  Stethoscope,
  ShieldCheck,
  Quote,
  TrendingUp
} from 'lucide-react'

const REVIEWS_API = `/api/Doctor/ReviewApi/GetAllReviews`
const LOGOUT_API = `/api/Identity/AccountApi/Logout`

function DoctorReviews() {
  const navigate = useNavigate()

  const [reviews, setReviews] = useState([])
  const [averageRating, setAverageRating] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const getPayload = (data) => {
    let payload = data

    for (let i = 0; i < 3; i += 1) {
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        break
      }

      if (payload.reviews || payload.Reviews) break

      payload = payload.data ?? payload.result ?? payload.value ?? payload
    }

    return payload
  }

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(REVIEWS_API, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json'
        }
      })

      if (!response.ok) {
        let serverMessage = ''

        try {
          const errorBody = await response.json()
          serverMessage =
            errorBody.message ||
            errorBody.title ||
            errorBody.detail ||
            ''
        } catch {
          try {
            serverMessage = await response.text()
          } catch {
            serverMessage = ''
          }
        }

        if (response.status === 401 || response.status === 403) {
          throw new Error(
            'Your session may have expired or you are not authorized to view these reviews. Please log in again.'
          )
        }

        throw new Error(
          serverMessage ||
          `Failed to load reviews. Server returned status ${response.status}.`
        )
      }

      const responseData = await response.json()
      const data = getPayload(responseData)

      const reviewsData = data?.reviews ?? data?.Reviews ?? []
      const average =
        data?.averageRating ??
        data?.AverageRating ??
        data?.averageRate ??
        data?.AverageRate ??
        0

      if (!Array.isArray(reviewsData)) {
        throw new Error(
          'The server response was received, but its reviews data is not in the expected format.'
        )
      }

      setReviews(reviewsData)
      setAverageRating(Number(average) || 0)
    } catch (err) {
      console.error('Doctor Reviews API Error:', err)
      setError(
        err.message || 'Something went wrong while loading reviews.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const handleLogout = async () => {
    try {
      setLoggingOut(true)

      const response = await fetch(LOGOUT_API, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: '*/*'
        }
      })

      if (!response.ok) {
        throw new Error('Logout failed. Please try again.')
      }

      sessionStorage.removeItem('userRole')
      alert('Logged out successfully.')
      navigate('/login')
    } catch (err) {
      alert(err.message || 'Something went wrong during logout.')
    } finally {
      setLoggingOut(false)
    }
  }

  const formatDate = (createdAt) => {
    if (!createdAt) return 'Date unavailable'

    const date = new Date(createdAt)

    if (Number.isNaN(date.getTime())) return 'Date unavailable'

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTime = (createdAt) => {
    if (!createdAt) return ''

    const date = new Date(createdAt)

    if (Number.isNaN(date.getTime())) return ''

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPatientImage = (imageUrl) => {
    const fallback = '/images/patients/default-patient-male.png'

    if (!imageUrl || typeof imageUrl !== 'string') return fallback

    if (/^https?:\/\//i.test(imageUrl)) return imageUrl

    return `http://mediconnect3.runasp.net${
      imageUrl.startsWith('/') ? '' : '/'
    }${imageUrl}`
  }

  const getReviewRating = (review) => {
    return Number(review?.rating ?? review?.Rating ?? review?.rate ?? 0) || 0
  }

  const getReviewComment = (review) => {
    return (
      review?.comment ??
      review?.Comment ??
      review?.reviewComment ??
      review?.ReviewComment ??
      ''
    )
  }

  const getReviewDate = (review) => {
    return (
      review?.createdAt ??
      review?.CreatedAt ??
      review?.reviewDate ??
      review?.ReviewDate
    )
  }

  const renderStars = (rating) => {
    const numericRating = Math.max(0, Math.min(5, Number(rating) || 0))

    return (
      <div
        className="reviews-stars"
        aria-label={`${numericRating} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={15}
            fill={star <= numericRating ? '#f4b740' : 'none'}
            color={star <= numericRating ? '#f4b740' : '#d9e0e9'}
            strokeWidth={2}
          />
        ))}
      </div>
    )
  }

  const totalReviews = reviews.length

  const positiveReviews = reviews.filter(
    (review) => getReviewRating(review) >= 4
  ).length

  const positivePercentage =
    totalReviews > 0
      ? Math.round((positiveReviews / totalReviews) * 100)
      : 0

  const ratingValue = Number(averageRating) || 0

  return (
    <div className="doctor-reviews-page">
      {/* SIDEBAR */}
      <aside className="doctor-sidebar">
        <Link to="/doctor/dashboard" className="doctor-brand">
          <div className="doctor-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div className="doctor-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="doctor-sidebar-label">DOCTOR WORKSPACE</div>

        <nav className="doctor-sidebar-nav">
          <Link to="/doctor/dashboard" className="doctor-side-link">
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </Link>

          <Link to="/doctor/clinics" className="doctor-side-link">
            <Building2 size={17} />
            <span>Clinics</span>
          </Link>

          <Link to="/doctor/schedules" className="doctor-side-link">
            <CalendarDays size={17} />
            <span>Schedules</span>
          </Link>

          <Link to="/doctor/appointments" className="doctor-side-link">
            <CalendarCheck size={17} />
            <span>Appointments</span>
          </Link>

          <Link to="/doctor/history" className="doctor-side-link">
            <History size={17} />
            <span>History</span>
          </Link>

          <Link to="/doctor/reviews" className="doctor-side-link active">
            <MessageSquare size={17} />
            <span>Reviews</span>
          </Link>

          <Link to="/doctor/notifications" className="doctor-side-link">
            <Bell size={17} />
            <span>Notifications</span>
          </Link>

          <Link to="/doctor/profile" className="doctor-side-link">
            <UserCircle size={17} />
            <span>My Profile</span>
          </Link>
        </nav>

        <div className="doctor-sidebar-bottom">
          <button
            className="doctor-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={16} />
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>

          <div className="doctor-sidebar-status">
            <span className="doctor-status-dot"></span>
            <span>System Operational</span>
          </div>

          <p>© 2026 MediConnect</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="doctor-main">
        {/* TOPBAR */}
        <header className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <span>Reviews</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>
            <div className="doctor-topbar-avatar">
              <Stethoscope size={19} />
            </div>
          </div>
        </header>

        <div className="doctor-content">
          {/* WELCOME SECTION */}
          <section className="reviews-welcome">
            <div className="reviews-welcome-content">
              <div className="reviews-eyebrow">
                <Star size={13} fill="currentColor" />
                PATIENT FEEDBACK
              </div>

              <h1>
                Your Patients' <span>Reviews</span>
              </h1>

              <p>
                Every review tells a story. Explore your patients' feedback,
                understand their experiences, and keep improving the quality
                of your healthcare services.
              </p>

              <div className="reviews-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your commitment to better healthcare makes a difference.
                </span>
              </div>
            </div>

            <div className="reviews-welcome-visual">
              <div className="reviews-visual-circle circle-one"></div>
              <div className="reviews-visual-circle circle-two"></div>

              <div className="reviews-visual-card">
                <div className="reviews-visual-icon">
                  <MessageCircle size={36} />
                </div>
                <div className="reviews-visual-line line-one"></div>
                <div className="reviews-visual-line line-two"></div>
              </div>

              <div className="reviews-visual-badge">
                <Star size={13} fill="currentColor" />
                Patient Feedback
              </div>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="reviews-stats">
            <div className="reviews-stat-card">
              <div className="reviews-stat-icon">
                <Star size={22} />
              </div>

              <div className="reviews-stat-info">
                <span>AVERAGE RATING</span>
                <div className="reviews-average-value">
                  <h3>{loading && !error ? '—' : ratingValue.toFixed(1)}</h3>
                  {!error && !loading && renderStars(Math.round(ratingValue))}
                </div>
                <small>Overall patient satisfaction</small>
              </div>
            </div>

            <div className="reviews-stat-card">
              <div className="reviews-stat-icon secondary">
                <Users size={22} />
              </div>

              <div className="reviews-stat-info">
                <span>TOTAL REVIEWS</span>
                <h3>{loading && !error ? '—' : totalReviews}</h3>
                <small>Feedback received from patients</small>
              </div>
            </div>

            <div className="reviews-stat-card">
              <div className="reviews-stat-icon third">
                <TrendingUp size={22} />
              </div>

              <div className="reviews-stat-info">
                <span>POSITIVE REVIEWS</span>
                <h3>{loading && !error ? '—' : `${positivePercentage}%`}</h3>
                <small>Reviews rated 4 stars or higher</small>
              </div>
            </div>
          </section>

          {/* REVIEWS CONTENT */}
          <section className="reviews-content">
            <div className="reviews-section-heading">
              <div>
                <span className="reviews-section-eyebrow">
                  PATIENT EXPERIENCES
                </span>
                <h2>Recent Patient Reviews</h2>
                <p>Read what your patients think about their experience.</p>
              </div>

              <div className="reviews-heading-actions">
                <button
                  className="reviews-refresh-btn"
                  onClick={fetchReviews}
                  disabled={loading}
                >
                  <RefreshCw
                    size={14}
                    className={loading ? 'reviews-refresh-spinning' : ''}
                  />
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </div>

            {error && (
              <div className="reviews-error">
                <div>
                  <strong>Unable to load reviews</strong>
                  <p>{error}</p>
                </div>

                <button onClick={fetchReviews} disabled={loading}>
                  Try Again
                </button>
              </div>
            )}

            {loading ? (
              <div className="reviews-loading">
                <div className="reviews-spinner"></div>
                <h3>Loading Reviews</h3>
                <p>Please wait while we fetch your patient feedback.</p>
              </div>
            ) : !error && reviews.length === 0 ? (
              <div className="reviews-empty">
                <div className="reviews-empty-icon">
                  <MessageSquare size={34} />
                </div>

                <span className="reviews-empty-eyebrow">NO FEEDBACK YET</span>
                <h3>No Reviews Available</h3>
                <p>
                  You haven't received any patient reviews yet. Once patients
                  share their feedback, it will appear here.
                </p>
              </div>
            ) : (
              !error && (
                <div className="reviews-results-heading">
                  <div>
                    <span>DISPLAYING</span>
                    <strong>{totalReviews} Patient Reviews</strong>
                  </div>

                  <span className="reviews-results-label">
                    PATIENT FEEDBACK
                  </span>
                </div>
              )
            )}

            {!loading && !error && reviews.length > 0 && (
              <div className="reviews-list">
                {reviews.map((review, index) => {
                  const patientName =
                    review?.patientName ??
                    review?.PatientName ??
                    'Anonymous Patient'

                  const patientImage =
                    review?.imageUrl ??
                    review?.ImageUrl ??
                    review?.patientImageUrl ??
                    review?.PatientImageUrl

                  const reviewDate = getReviewDate(review)
                  const reviewRating = getReviewRating(review)
                  const reviewComment = getReviewComment(review)

                  return (
                    <article
                      className="review-card"
                      key={
                        review?.id ??
                        review?.reviewId ??
                        `${patientName}-${reviewDate}-${index}`
                      }
                    >
                      <div className="review-card-header">
                        <div className="review-patient">
                          <img
                            src={getPatientImage(patientImage)}
                            alt={patientName}
                            className="review-patient-image"
                            onError={(event) => {
                              event.currentTarget.onerror = null
                              event.currentTarget.src =
                                '/images/patients/default-patient-male.png'
                            }}
                          />

                          <div className="review-patient-info">
                            <h3>{patientName}</h3>
                            <span>
                              {formatDate(reviewDate)}
                              {formatTime(reviewDate)
                                ? ` • ${formatTime(reviewDate)}`
                                : ''}
                            </span>
                          </div>
                        </div>

                        <div className="review-rating">
                          {renderStars(reviewRating)}
                          <strong>{reviewRating.toFixed(1)} / 5</strong>
                        </div>
                      </div>

                      <div className="review-comment">
                        <Quote size={18} />
                        <p>
                          {reviewComment || 'No written comment provided.'}
                        </p>
                      </div>

                      <div className="review-card-footer">
                        <span className="review-number">
                          REVIEW #{index + 1}
                        </span>

                        <span className="review-verified">
                          <ShieldCheck size={13} />
                          Patient Feedback
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* BOTTOM NOTE */}
          <section className="reviews-bottom-note">
            <div className="reviews-bottom-note-icon">
              <Award size={21} />
            </div>

            <div>
              <h3>Every Patient Experience Matters</h3>
              <p>
                Patient feedback helps you recognize what is working well and
                where you can make your healthcare service even better.
              </p>
            </div>

            <Link
              to="/doctor/dashboard"
              className="reviews-bottom-note-link"
            >
              Back to Dashboard
              <ChevronRight size={15} />
            </Link>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="doctor-footer">
          <div className="doctor-footer-brand">
            <HeartPulse size={18} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>
      </main>
    </div>
  )
}

export default DoctorReviews
