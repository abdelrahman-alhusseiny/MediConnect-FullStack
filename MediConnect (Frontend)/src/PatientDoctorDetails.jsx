import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  History,
  Bell,
  UserRound,
  LogOut,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  HeartPulse,
  Activity,
  Star,
  Stethoscope,
  Phone,
  Mail,
  RefreshCw,
  MessageSquare,
  Users,
  Send,
  Edit3,
  Trash2,
  X,
  Save
} from 'lucide-react'
import './PatientDoctorDetails.css'

const API_BASE_URL = 'http://mediconnect3.runasp.net'

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound }
]

function PatientDoctorDetails() {
  const { doctorId } = useParams()
  const navigate = useNavigate()

  const [doctor, setDoctor] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  // Add review
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewError, setReviewError] = useState('')

  // Edit review
  const [editingReview, setEditingReview] = useState(false)
  const [editRating, setEditRating] = useState(0)
  const [editComment, setEditComment] = useState('')
  const [updatingReview, setUpdatingReview] = useState(false)
  const [deletingReview, setDeletingReview] = useState(false)
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const myReview = reviews.find(review => review.isCurrentPatient === true)

  useEffect(() => {
    loadDoctorDetails()
  }, [doctorId])

  // The reviews endpoint may return an error when a doctor has no reviews.
  // This is a valid empty state, not a reason to hide the doctor's profile.
  async function readDoctorReviews(response) {
    if (response.status === 204) return []

    const responseText = await response.text()

    if (!response.ok) {
      let message = responseText

      try {
        const data = JSON.parse(responseText)
        message = data.message || data.title || data.detail || responseText
      } catch {
        // Keep the plain-text response message.
      }

      if (/no reviews found for this doctor/i.test(message)) {
        return []
      }

      throw new Error(message || 'Failed to load reviews.')
    }

    if (!responseText.trim()) return []

    try {
      const reviewsData = JSON.parse(responseText)
      return Array.isArray(reviewsData) ? reviewsData : []
    } catch {
      throw new Error('The reviews response could not be read.')
    }
  }

  async function loadDoctorDetails() {
    try {
      setLoading(true)
      setError('')

      const [doctorResponse, reviewsResponse] = await Promise.all([
        fetch(`/api/Patient/BookingApi/GetDoctor/${doctorId}`, {
          credentials: 'include',
          headers: { Accept: '*/*' }
        }),
        fetch(`/api/Patient/BookingApi/GetDoctorReviews/${doctorId}`, {
          credentials: 'include',
          headers: { Accept: '*/*' }
        })
      ])

      if (!doctorResponse.ok) {
        throw new Error(
          await getErrorMessage(doctorResponse) ||
          'Failed to load doctor details.'
        )
      }

      const doctorData = await doctorResponse.json()
      const reviewsData = await readDoctorReviews(reviewsResponse)

      setDoctor(doctorData)
      setReviews(reviewsData)
    } catch (err) {
      console.error('Doctor Details Error:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function refreshDoctorReviews() {
    const [doctorResponse, reviewsResponse] = await Promise.all([
      fetch(`/api/Patient/BookingApi/GetDoctor/${doctorId}`, {
        credentials: 'include',
        headers: { Accept: '*/*' }
      }),
      fetch(`/api/Patient/BookingApi/GetDoctorReviews/${doctorId}`, {
        credentials: 'include',
        headers: { Accept: '*/*' }
      })
    ])

    if (!doctorResponse.ok) {
      throw new Error(
        'The operation succeeded, but refreshing the doctor details failed.'
      )
    }

    const doctorData = await doctorResponse.json()
    const reviewsData = await readDoctorReviews(reviewsResponse)

    setDoctor(doctorData)
    setReviews(reviewsData)
  }

  async function getErrorMessage(response) {
    const responseText = await response.text()

    try {
      const data = JSON.parse(responseText)
      return data.message || data.title || data.detail || responseText
    } catch {
      return responseText || 'Something went wrong.'
    }
  }

  function getImageUrl(imageUrl) {
    if (!imageUrl) return ''
    return imageUrl.startsWith('http')
      ? imageUrl
      : `${API_BASE_URL}${imageUrl}`
  }

  function renderStars(starRating, size = 17) {
    const value = Number(starRating) || 0

    return (
      <div className="pdd-stars">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            size={size}
            fill={star <= Math.round(value) ? '#b99a3e' : 'none'}
            color={star <= Math.round(value) ? '#b99a3e' : '#cbd5d9'}
          />
        ))}
      </div>
    )
  }

  function formatDate(date) {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  async function handleSubmitReview(event) {
    event.preventDefault()
    setReviewMessage('')
    setReviewError('')

    if (rating < 1 || rating > 5) {
      setReviewError('Please select a rating from 1 to 5 stars.')
      return
    }

    if (!comment.trim()) {
      setReviewError('Please write your review before submitting.')
      return
    }

    try {
      setSubmittingReview(true)

      const response = await fetch(
        `/api/Patient/BookingApi/CreateDoctorReview/${doctorId}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: '*/*'
          },
          body: JSON.stringify({
            rating,
            comment: comment.trim()
          })
        }
      )

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      setRating(0)
      setComment('')

      try {
        await refreshDoctorReviews()
        setReviewMessage('Your review has been submitted successfully!')
      } catch {
        setReviewMessage(
          'Review submitted successfully. Please refresh the page to see it.'
        )
      }
    } catch (err) {
      console.error('Create Review Error:', err)
      setReviewError(err.message)
    } finally {
      setSubmittingReview(false)
    }
  }

  function startEditingReview(review) {
    setEditingReview(true)
    setEditRating(Number(review.rating) || 0)
    setEditComment(review.comment || '')
    setActionMessage('')
    setActionError('')
  }

  function cancelEditingReview() {
    setEditingReview(false)
    setEditRating(0)
    setEditComment('')
    setActionError('')
  }

  async function handleEditReview(event) {
    event.preventDefault()
    setActionMessage('')
    setActionError('')

    if (editRating < 1 || editRating > 5) {
      setActionError('Please select a rating from 1 to 5 stars.')
      return
    }

    if (!editComment.trim()) {
      setActionError('Please write your review.')
      return
    }

    try {
      setUpdatingReview(true)

      const response = await fetch(
        `/api/Patient/BookingApi/EditDoctorReview/${doctorId}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: '*/*'
          },
          body: JSON.stringify({
            rating: editRating,
            comment: editComment.trim()
          })
        }
      )

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      cancelEditingReview()

      try {
        await refreshDoctorReviews()
        setActionMessage('Your review has been updated successfully!')
      } catch {
        setActionMessage(
          'Review updated successfully. Please refresh the page to see it.'
        )
      }
    } catch (err) {
      console.error('Edit Review Error:', err)
      setActionError(err.message)
    } finally {
      setUpdatingReview(false)
    }
  }

  async function handleDeleteReview() {
    const confirmed = window.confirm(
      'Are you sure you want to delete your review? This action cannot be undone.'
    )

    if (!confirmed) return

    setActionMessage('')
    setActionError('')

    try {
      setDeletingReview(true)

      const response = await fetch(
        `/api/Patient/BookingApi/DeleteDoctorReview/${doctorId}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      setEditingReview(false)

      try {
        await refreshDoctorReviews()
        setActionMessage('Your review has been deleted successfully.')
      } catch {
        setActionMessage(
          'Review deleted successfully. Please refresh the page.'
        )
      }
    } catch (err) {
      console.error('Delete Review Error:', err)
      setActionError(err.message)
    } finally {
      setDeletingReview(false)
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(`/api/Identity/AccountApi/Logout`, {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: '*/*' }
      })

      if (!response.ok) {
        throw new Error(await response.text() || 'Logout failed.')
      }

      sessionStorage.removeItem('userRole')
      navigate('/login')
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="patient-doctor-details-page">

      {/* Sidebar */}
      <aside className="patient-sidebar">
        <Link to="/patient/dashboard" className="patient-brand">
          <div className="patient-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div className="patient-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="patient-sidebar-label">PATIENT WORKSPACE</div>

        <nav className="patient-sidebar-nav">
          {patientLinks.map(item => {
            const Icon = item.icon

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`patient-side-link ${item.label === 'Booking' ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="patient-sidebar-bottom">
          <button
            type="button"
            className="patient-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={16} />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot"></span>
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* Main */}
      <main className="patient-main">
        {/* Topbar */}
        <header className="patient-topbar">
          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <Link to="/patient/booking">Booking</Link>
            <ChevronRight size={14} />
            <span>Doctor Details</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>
            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </header>

        <div className="patient-content">
          <div className="pdd-container">
            <Link to="/patient/booking" className="pdd-back-link">
              <ArrowLeft size={17} />
              BACK TO DOCTORS
            </Link>

            {loading && (
              <div className="pdd-message">
                <div className="pdd-spinner"></div>
                <h3>Loading Doctor Details...</h3>
                <p>Please wait while we load the doctor's information.</p>
              </div>
            )}

            {!loading && error && (
              <div className="pdd-message pdd-error">
                <h3>Unable to Load Doctor Details</h3>
                <p>{error}</p>
                <button type="button" onClick={loadDoctorDetails}>
                  <RefreshCw size={16} /> TRY AGAIN
                </button>
              </div>
            )}

            {!loading && !error && doctor && (
              <>
                {/* Doctor Profile */}
                <section className="pdd-profile-card">
                  <div className="pdd-profile-image">
                    {doctor.displayImageUrl ? (
                      <img
                        src={getImageUrl(doctor.displayImageUrl)}
                        alt={doctor.fullName}
                      />
                    ) : (
                      <div className="pdd-profile-placeholder">
                        <UserRound size={65} />
                      </div>
                    )}
                  </div>

                  <div className="pdd-profile-info">
                    <span className="pdd-eyebrow">MEDICONNECT SPECIALIST</span>
                    <h1>{doctor.fullName}</h1>

                    <div className="pdd-specialty">
                      <Stethoscope size={18} />
                      {doctor.departmentName}
                    </div>

                    <div className="pdd-profile-rating">
                      {renderStars(doctor.averageRating, 19)}
                      <strong>
                        {Number(doctor.averageRating || 0).toFixed(1)}
                        <small> / 5</small>
                      </strong>
                    </div>

                    <div className="pdd-quick-details">
                      <div>
                        <UserRound size={17} />
                        <span>{doctor.age} Years</span>
                      </div>
                      <div>
                        <Users size={17} />
                        <span>{doctor.gender}</span>
                      </div>
                    </div>

                    <Link
                      to={`/patient/booking/doctors/${doctorId}/clinics`}
                      className="pdd-clinics-btn"
                    >
                      VIEW CLINICS & SCHEDULES
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                </section>

                {/* About and Contact */}
                <section className="pdd-information-grid">
                  <div className="pdd-info-card">
                    <div className="pdd-card-heading">
                      <div className="pdd-heading-icon">
                        <UserRound size={20} />
                      </div>
                      <h2>About Doctor</h2>
                    </div>

                    <p className="pdd-about-text">
                      {doctor.aboutMe || 'No information available.'}
                    </p>

                    {doctor.departmentDescription && (
                      <div className="pdd-department-description">
                        <h3>Specialty Information</h3>
                        <p>{doctor.departmentDescription}</p>
                      </div>
                    )}
                  </div>

                  <div className="pdd-info-card">
                    <div className="pdd-card-heading">
                      <div className="pdd-heading-icon">
                        <Phone size={20} />
                      </div>
                      <h2>Contact Information</h2>
                    </div>

                    <div className="pdd-contact-list">
                      <div className="pdd-contact-item">
                        <div className="pdd-contact-icon">
                          <Mail size={18} />
                        </div>
                        <div>
                          <span>Email Address</span>
                          <strong>{doctor.appUserEmail || 'Not available'}</strong>
                        </div>
                      </div>

                      <div className="pdd-contact-item">
                        <div className="pdd-contact-icon">
                          <Phone size={18} />
                        </div>
                        <div>
                          <span>Phone Number</span>
                          <strong>{doctor.phoneNumber || 'Not available'}</strong>
                        </div>
                      </div>

                      <div className="pdd-contact-item">
                        <div className="pdd-contact-icon">
                          <Stethoscope size={18} />
                        </div>
                        <div>
                          <span>Department</span>
                          <strong>{doctor.departmentName || 'Not available'}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Reviews */}
                <section className="pdd-reviews-section">
                  <div className="pdd-reviews-heading">
                    <div>
                      <span>PATIENT FEEDBACK</span>
                      <h2>Patient Reviews</h2>
                      <p>See what other patients say about this doctor.</p>
                    </div>

                    <div className="pdd-reviews-count">
                      <MessageSquare size={19} />
                      {reviews.length} Reviews
                    </div>
                  </div>

                  {/* Add Review Form */}
                  {!myReview && (
                    <form className="pdd-review-form" onSubmit={handleSubmitReview}>
                      <div className="pdd-review-form-heading">
                        <div className="pdd-heading-icon">
                          <MessageSquare size={20} />
                        </div>
                        <div>
                          <h3>Write a Review</h3>
                          <p>Share your experience with this doctor.</p>
                        </div>
                      </div>

                      <div className="pdd-rating-picker">
                        <label>Your Rating</label>
                        <div className="pdd-rating-stars">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              type="button"
                              className={star <= rating ? 'selected' : ''}
                              onClick={() => {
                                setRating(star)
                                setReviewError('')
                                setReviewMessage('')
                              }}
                              aria-label={`Rate ${star} out of 5`}
                            >
                              <Star
                                size={30}
                                fill={star <= rating ? '#b99a3e' : 'none'}
                                color={star <= rating ? '#b99a3e' : '#cbd5d9'}
                              />
                            </button>
                          ))}
                        </div>
                        <span className="pdd-rating-hint">
                          {rating === 0 ? 'Select your rating' : `${rating} out of 5 stars`}
                        </span>
                      </div>

                      <div className="pdd-review-input-group">
                        <label htmlFor="pdd-review-comment">Your Comment</label>
                        <textarea
                          id="pdd-review-comment"
                          value={comment}
                          onChange={event => {
                            setComment(event.target.value)
                            setReviewError('')
                            setReviewMessage('')
                          }}
                          placeholder="Write about your experience with this doctor..."
                          rows={4}
                          required
                        />
                      </div>

                      {reviewError && (
                        <div className="pdd-review-feedback error">{reviewError}</div>
                      )}

                      {reviewMessage && (
                        <div className="pdd-review-feedback success">{reviewMessage}</div>
                      )}

                      <button
                        type="submit"
                        className="pdd-submit-review-btn"
                        disabled={submittingReview}
                      >
                        <Send size={16} />
                        {submittingReview ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
                      </button>
                    </form>
                  )}

                  {myReview && (
                    <div className="pdd-my-review-notice">
                      <MessageSquare size={18} />
                      You have already reviewed this doctor. You can edit or delete your review below.
                    </div>
                  )}

                  {actionMessage && (
                    <div className="pdd-review-feedback success pdd-action-feedback">
                      {actionMessage}
                    </div>
                  )}

                  {actionError && (
                    <div className="pdd-review-feedback error pdd-action-feedback">
                      {actionError}
                    </div>
                  )}

                  {/* Existing Reviews */}
                  {reviews.length === 0 ? (
                    <div className="pdd-no-reviews">
                      <MessageSquare size={38} />
                      <h3>No Reviews Yet</h3>
                      <p>This doctor has not received any reviews yet.</p>
                    </div>
                  ) : (
                    <div className="pdd-reviews-grid">
                      {reviews.map((review, index) => (
                        <article
                          className={`pdd-review-card ${review.isCurrentPatient ? 'pdd-my-review' : ''}`}
                          key={`${review.patientName}-${review.createdAt}-${index}`}
                        >
                          <div className="pdd-review-top">
                            <div className="pdd-review-patient">
                              {review.patientImageUrl ? (
                                <img
                                  src={getImageUrl(review.patientImageUrl)}
                                  alt={review.patientName}
                                />
                              ) : (
                                <div className="pdd-review-avatar">
                                  <UserRound size={20} />
                                </div>
                              )}

                              <div>
                                <h3>{review.patientName}</h3>
                                <span>{formatDate(review.createdAt)}</span>
                                {review.isCurrentPatient && (
                                  <span className="pdd-you-badge">YOUR REVIEW</span>
                                )}
                              </div>
                            </div>

                            <div className="pdd-review-rating">
                              {renderStars(review.rating, 14)}
                            </div>
                          </div>

                          {editingReview && review.isCurrentPatient ? (
                            <form className="pdd-edit-review-form" onSubmit={handleEditReview}>
                              <label>Your Rating</label>
                              <div className="pdd-rating-stars">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <button
                                    key={star}
                                    type="button"
                                    className={star <= editRating ? 'selected' : ''}
                                    onClick={() => setEditRating(star)}
                                    aria-label={`Rate ${star} out of 5`}
                                  >
                                    <Star
                                      size={27}
                                      fill={star <= editRating ? '#b99a3e' : 'none'}
                                      color={star <= editRating ? '#b99a3e' : '#cbd5d9'}
                                    />
                                  </button>
                                ))}
                              </div>

                              <label htmlFor="pdd-edit-comment">Your Comment</label>
                              <textarea
                                id="pdd-edit-comment"
                                value={editComment}
                                onChange={event => setEditComment(event.target.value)}
                                rows={4}
                                required
                              />

                              <div className="pdd-review-actions">
                                <button
                                  type="submit"
                                  className="pdd-save-review-btn"
                                  disabled={updatingReview}
                                >
                                  <Save size={16} />
                                  {updatingReview ? 'SAVING...' : 'SAVE CHANGES'}
                                </button>

                                <button
                                  type="button"
                                  className="pdd-cancel-edit-btn"
                                  onClick={cancelEditingReview}
                                  disabled={updatingReview}
                                >
                                  <X size={16} /> CANCEL
                                </button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <p className="pdd-review-comment">
                                {review.comment || 'No written comment.'}
                              </p>

                              {review.isCurrentPatient && (
                                <div className="pdd-review-actions">
                                  <button
                                    type="button"
                                    className="pdd-edit-review-btn"
                                    onClick={() => startEditingReview(review)}
                                    disabled={deletingReview}
                                  >
                                    <Edit3 size={15} /> EDIT
                                  </button>

                                  <button
                                    type="button"
                                    className="pdd-delete-review-btn"
                                    onClick={handleDeleteReview}
                                    disabled={deletingReview}
                                  >
                                    <Trash2 size={15} />
                                    {deletingReview ? 'DELETING...' : 'DELETE'}
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="patient-footer">
          <div className="patient-footer-brand">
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

export default PatientDoctorDetails