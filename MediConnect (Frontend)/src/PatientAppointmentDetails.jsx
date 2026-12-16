import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  CalendarCheck,
  ClipboardList,
  History,
  Bell,
  UserRound,
  HeartPulse,
  ChevronRight,
  LogOut,
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  User,
  Stethoscope,
  Building2,
  CreditCard,
  FileText,
  CheckCircle,
  AlertCircle,
  Hourglass,
  XCircle,
  Edit,
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react'

import './PatientAppointmentDetails.css'

const API_BASE = 'http://mediconnect3.runasp.net'

const patientLinks = [
  {
    label: 'Dashboard',
    path: '/patient/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Booking',
    path: '/patient/booking',
    icon: Search,
  },
  {
    label: 'Appointments',
    path: '/patient/appointments',
    icon: ClipboardList,
  },
  {
    label: 'History',
    path: '/patient/history',
    icon: History,
  },
  {
    label: 'Notifications',
    path: '/patient/notifications',
    icon: Bell,
  },
  {
    label: 'My Profile',
    path: '/patient/profile',
    icon: UserRound,
  },
]

function PatientAppointmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const fetchAppointment = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `/api/Patient/AppointmentApi/GetAppointment/${id}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
          cache: 'no-store',
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Failed to load appointment details.'
        )
      }

      setAppointment(data)
    } catch (err) {
      console.error('Appointment Details Error:', err)
      setError(err.message || 'Something went wrong.')
      setAppointment(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchAppointment()
  }, [fetchAppointment])

  function getImageUrl(imageUrl) {
    if (!imageUrl) return ''

    if (
      imageUrl.startsWith('http://') ||
      imageUrl.startsWith('https://')
    ) {
      return imageUrl
    }

    return `${API_BASE}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
  }

  function formatDate(date) {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  function formatTime(time) {
    if (!time) return 'Not available'

    const [hours, minutes] = time.split(':')
    const date = new Date()

    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function formatPrice(price) {
    if (price === null || price === undefined) {
      return 'Not available'
    }

    return `${Number(price).toLocaleString('en-US')} EGP`
  }

  function getStatusClass(status) {
    const value = (status || '').toLowerCase()

    if (value === 'confirmed') return 'confirmed'

    if (value === 'pending') return 'pending'

    if (value === 'cancelled' || value === 'canceled') {
      return 'cancelled'
    }

    if (value === 'completed') return 'completed'

    return 'default'
  }

  function getStatusIcon(status) {
    const value = (status || '').toLowerCase()

    if (value === 'confirmed') {
      return <CheckCircle size={17} />
    }

    if (value === 'pending') {
      return <Hourglass size={17} />
    }

    if (value === 'cancelled' || value === 'canceled') {
      return <XCircle size={17} />
    }

    if (value === 'completed') {
      return <CheckCircle size={17} />
    }

    return <AlertCircle size={17} />
  }

  async function handleCancel() {
    if (!appointment?.isPending) return

    const confirmed = window.confirm(
      `Are you sure you want to cancel appointment #${appointment.id}?`
    )

    if (!confirmed) return

    try {
      setActionLoading(true)

      const response = await fetch(
        `/api/Patient/AppointmentApi/CancelAppointment/${id}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Failed to cancel appointment.'
        )
      }

      alert(data?.message || 'Appointment cancelled successfully.')

      await fetchAppointment()
    } catch (err) {
      console.error('Cancel Appointment Error:', err)
      alert(err.message || 'Something went wrong.')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(
        `/api/Identity/AccountApi/Logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Logout failed.')
      }

      sessionStorage.removeItem('userRole')
      navigate('/login')
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong.')
    } finally {
      setLoggingOut(false)
    }
  }

  const doctorImage = getImageUrl(
    appointment?.doctorDisplayImageUrl
  )

  const patientImage = getImageUrl(
    appointment?.patientDisplayImageUrl
  )

  return (
    <div className="patient-page patient-appointment-details-page">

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

        <div className="patient-sidebar-label">
          PATIENT WORKSPACE
        </div>

        <nav className="patient-sidebar-nav">
          {patientLinks.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`patient-side-link ${
                  item.label === 'Appointments' ? 'active' : ''
                }`}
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
            {loggingOut ? 'LOGGING OUT...' : 'LOGOUT'}
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>

      </aside>

      {/* Main Workspace */}
      <main className="patient-main">

        {/* Topbar */}
        <header className="patient-topbar">

          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={14} />

            <Link to="/patient/appointments">
              Appointments
            </Link>

            <ChevronRight size={14} />

            <span>Appointment Details</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>

            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>

        </header>

        {/* Page Content */}
        <div className="patient-content">

          <div className="appointment-details-container">

            {/* Page Heading */}
            <section className="details-page-heading">

              <div className="details-heading-copy">
                <span className="details-eyebrow">
                  YOUR HEALTHCARE
                </span>

                <h1>Appointment Details</h1>

                <p>
                  Review your appointment information, doctor,
                  schedule and payment details.
                </p>
              </div>

              <Link
                to="/patient/appointments"
                className="details-back-link"
              >
                <ArrowLeft size={17} />
                Back to Appointments
              </Link>

            </section>

            {/* Loading */}
            {loading && (
              <div className="appointment-details-state">

                <div className="details-loading-icon">
                  <LoaderCircle
                    className="details-spinner"
                    size={35}
                  />
                </div>

                <h3>Loading Appointment Details</h3>

                <p>
                  Please wait while we retrieve your appointment
                  information.
                </p>

              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="appointment-details-state details-error">

                <div className="details-state-icon error-icon">
                  <AlertCircle size={30} />
                </div>

                <h3>Unable to Load Appointment</h3>

                <p>{error}</p>

                <button
                  type="button"
                  className="details-retry-btn"
                  onClick={fetchAppointment}
                >
                  <LoaderCircle size={16} />
                  Try Again
                </button>

              </div>
            )}

            {/* Appointment Content */}
            {!loading && !error && appointment && (
              <div className="appointment-details-content">

                {/* Appointment Overview */}
                <section className="details-overview-card">

                  <div className="details-overview-main">

                    <div className="details-overview-icon">
                      <CalendarCheck size={28} />
                    </div>

                    <div className="details-overview-copy">

                      <span className="details-overview-label">
                        APPOINTMENT OVERVIEW
                      </span>

                      <h2>
                        Appointment #{appointment.id}
                      </h2>

                      <p>
                        Created on {formatDate(appointment.createdAt)}
                      </p>

                    </div>

                  </div>

                  <div className="details-overview-status">

                    <span className="details-status-caption">
                      CURRENT STATUS
                    </span>

                    <div
                      className={`details-status-badge ${getStatusClass(
                        appointment.status
                      )}`}
                    >
                      {getStatusIcon(appointment.status)}
                      {appointment.status || 'Unknown'}
                    </div>

                  </div>

                </section>

                {/* Quick Summary */}
                <section className="details-quick-grid">

                  <article className="details-quick-card">

                    <div className="details-quick-icon date-icon">
                      <CalendarDays size={20} />
                    </div>

                    <div>
                      <span>APPOINTMENT DATE</span>
                      <strong>
                        {formatDate(appointment.appointmentDate)}
                      </strong>
                    </div>

                  </article>

                  <article className="details-quick-card">

                    <div className="details-quick-icon time-icon">
                      <Clock size={20} />
                    </div>

                    <div>
                      <span>APPOINTMENT TIME</span>
                      <strong>
                        {formatTime(appointment.appointmentTime)}
                      </strong>
                    </div>

                  </article>

                  <article className="details-quick-card">

                    <div className="details-quick-icon price-icon">
                      <CreditCard size={20} />
                    </div>

                    <div>
                      <span>CONSULTATION FEE</span>
                      <strong>
                        {formatPrice(appointment.consultationPrice)}
                      </strong>
                    </div>

                  </article>

                </section>

                {/* Doctor Information */}
                <section className="details-section-card">

                  <div className="details-section-heading">

                    <div className="details-section-icon">
                      <Stethoscope size={20} />
                    </div>

                    <div>
                      <span>MEDICAL PROFESSIONAL</span>
                      <h2>Doctor Information</h2>
                    </div>

                  </div>

                  <div className="details-person-panel">

                    <div className="details-person-image doctor-image">
                      {doctorImage ? (
                        <img
                          src={doctorImage}
                          alt={appointment.doctorName || 'Doctor'}
                        />
                      ) : (
                        <Stethoscope size={34} />
                      )}
                    </div>

                    <div className="details-person-info">

                      <h3>
                        {appointment.doctorName || 'Not available'}
                      </h3>

                      <span className="details-person-role">
                        {appointment.departmentName || 'Medical Specialist'}
                      </span>

                      {appointment.doctorAge !== null &&
                        appointment.doctorAge !== undefined && (
                          <p>
                            <User size={14} />
                            {appointment.doctorAge} years old
                          </p>
                        )}

                    </div>

                  </div>

                  {appointment.doctorAboutMe && (
                    <div className="details-description-box">
                      <span>ABOUT THE DOCTOR</span>
                      <p>{appointment.doctorAboutMe}</p>
                    </div>
                  )}

                </section>

                {/* Clinic + Schedule */}
                <div className="details-two-column-grid">

                  {/* Clinic Information */}
                  <section className="details-section-card">

                    <div className="details-section-heading">

                      <div className="details-section-icon">
                        <Building2 size={20} />
                      </div>

                      <div>
                        <span>LOCATION DETAILS</span>
                        <h2>Clinic Information</h2>
                      </div>

                    </div>

                    <div className="details-data-list">

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <Building2 size={16} />
                        </div>

                        <div>
                          <span>Clinic Name</span>
                          <strong>
                            {appointment.clinicName || 'Not available'}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <MapPin size={16} />
                        </div>

                        <div>
                          <span>Clinic Address</span>
                          <strong>
                            {appointment.clinicAddress || 'Not available'}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <Phone size={16} />
                        </div>

                        <div>
                          <span>Clinic Phone</span>
                          <strong>
                            {appointment.clinicPhoneNumber || 'Not available'}
                          </strong>
                        </div>
                      </div>

                    </div>

                  </section>

                  {/* Schedule Information */}
                  <section className="details-section-card">

                    <div className="details-section-heading">

                      <div className="details-section-icon">
                        <CalendarDays size={20} />
                      </div>

                      <div>
                        <span>BOOKING SCHEDULE</span>
                        <h2>Schedule Information</h2>
                      </div>

                    </div>

                    <div className="details-data-list">

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <CalendarDays size={16} />
                        </div>

                        <div>
                          <span>Appointment Date</span>
                          <strong>
                            {formatDate(appointment.appointmentDate)}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <Clock size={16} />
                        </div>

                        <div>
                          <span>Appointment Time</span>
                          <strong>
                            {formatTime(appointment.appointmentTime)}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <CalendarCheck size={16} />
                        </div>

                        <div>
                          <span>Schedule Day</span>
                          <strong>
                            {appointment.scheduleDayOfWeek || 'Not available'}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <Clock size={16} />
                        </div>

                        <div>
                          <span>Duration</span>
                          <strong>
                            {appointment.appointmentDuration != null
                              ? `${appointment.appointmentDuration} Minutes`
                              : 'Not available'}
                          </strong>
                        </div>
                      </div>

                    </div>

                    {appointment.scheduleNotes && (
                      <div className="details-description-box">
                        <span>SCHEDULE NOTES</span>
                        <p>{appointment.scheduleNotes}</p>
                      </div>
                    )}

                  </section>

                </div>

                {/* Patient Information */}
                <section className="details-section-card">

                  <div className="details-section-heading">

                    <div className="details-section-icon">
                      <User size={20} />
                    </div>

                    <div>
                      <span>PERSONAL DETAILS</span>
                      <h2>Patient Information</h2>
                    </div>

                  </div>

                  <div className="details-person-panel">

                    <div className="details-person-image patient-image">
                      {patientImage ? (
                        <img
                          src={patientImage}
                          alt={appointment.patientName || 'Patient'}
                        />
                      ) : (
                        <User size={34} />
                      )}
                    </div>

                    <div className="details-person-info">

                      <h3>
                        {appointment.patientName || 'Not available'}
                      </h3>

                      <span className="details-person-role">
                        Registered Patient
                      </span>

                    </div>

                  </div>

                  <div className="details-data-grid">

                    <div className="details-data-item">
                      <div className="details-data-icon">
                        <Phone size={16} />
                      </div>

                      <div>
                        <span>Phone Number</span>
                        <strong>
                          {appointment.patientPhoneNumber || 'Not available'}
                        </strong>
                      </div>
                    </div>

                    <div className="details-data-item">
                      <div className="details-data-icon">
                        <MapPin size={16} />
                      </div>

                      <div>
                        <span>Address</span>
                        <strong>
                          {appointment.patientAddress || 'Not available'}
                        </strong>
                      </div>
                    </div>

                    <div className="details-data-item">
                      <div className="details-data-icon">
                        <User size={16} />
                      </div>

                      <div>
                        <span>Gender</span>
                        <strong>
                          {appointment.patientGender || 'Not available'}
                        </strong>
                      </div>
                    </div>

                    <div className="details-data-item">
                      <div className="details-data-icon">
                        <CalendarDays size={16} />
                      </div>

                      <div>
                        <span>Age</span>
                        <strong>
                          {appointment.patientAge ?? 'Not available'}
                        </strong>
                      </div>
                    </div>

                  </div>

                </section>

                {/* Visit + Payment */}
                <div className="details-two-column-grid">

                  {/* Visit Information */}
                  <section className="details-section-card">

                    <div className="details-section-heading">

                      <div className="details-section-icon">
                        <FileText size={20} />
                      </div>

                      <div>
                        <span>MEDICAL NOTES</span>
                        <h2>Visit Information</h2>
                      </div>

                    </div>

                    <div className="details-description-box visit-description">
                      <span>REASON FOR VISIT</span>
                      <p>
                        {appointment.reasonForVisit || 'No reason provided.'}
                      </p>
                    </div>

                  </section>

                  {/* Payment Information */}
                  <section className="details-section-card">

                    <div className="details-section-heading">

                      <div className="details-section-icon">
                        <CreditCard size={20} />
                      </div>

                      <div>
                        <span>PAYMENT DETAILS</span>
                        <h2>Payment Information</h2>
                      </div>

                    </div>

                    <div className="details-data-list">

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <CreditCard size={16} />
                        </div>

                        <div>
                          <span>Payment Method</span>
                          <strong>
                            {appointment.paymentMethod || 'Not available'}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <ShieldCheck size={16} />
                        </div>

                        <div>
                          <span>Payment Status</span>

                          <strong
                            className={
                              appointment.paymentStatus?.toLowerCase() === 'paid'
                                ? 'details-payment-paid'
                                : 'details-payment-unpaid'
                            }
                          >
                            {appointment.paymentStatus || 'Not available'}
                          </strong>
                        </div>
                      </div>

                      <div className="details-data-item">
                        <div className="details-data-icon">
                          <CreditCard size={16} />
                        </div>

                        <div>
                          <span>Consultation Price</span>
                          <strong className="details-price">
                            {formatPrice(appointment.consultationPrice)}
                          </strong>
                        </div>
                      </div>

                    </div>

                  </section>

                </div>

                {/* Appointment Actions */}
                <section className="details-actions-card">

                  <div className="details-actions-copy">
                    <span>MANAGE YOUR BOOKING</span>
                    <h2>Appointment Actions</h2>
                    <p>
                      Manage your appointment using the available actions.
                    </p>
                  </div>

                  <div className="details-actions-buttons">

                    <Link
                      to="/patient/appointments"
                      className="details-action-btn details-back-action"
                    >
                      <ArrowLeft size={17} />
                      Back to Appointments
                    </Link>

                    {appointment.isPending === true && (
                      <>
                        <Link
                          to={`/patient/appointments/${appointment.id}/edit`}
                          className="details-action-btn details-edit-action"
                        >
                          <Edit size={17} />
                          Edit Appointment
                        </Link>

                        <button
                          type="button"
                          className="details-action-btn details-cancel-action"
                          onClick={handleCancel}
                          disabled={actionLoading}
                        >
                          {actionLoading ? (
                            <LoaderCircle
                              className="details-spinner"
                              size={17}
                            />
                          ) : (
                            <XCircle size={17} />
                          )}

                          {actionLoading
                            ? 'Cancelling...'
                            : 'Cancel Appointment'}
                        </button>
                      </>
                    )}

                    {appointment.isPayable === true && (
               <Link
  to={`/patient/appointments/${appointment.id}/payment`}
  className="details-action-btn details-pay-action"
>
  <CreditCard size={15} />
  Pay Now
</Link>
                    )}

                  </div>

                </section>

              </div>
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

export default PatientAppointmentDetails