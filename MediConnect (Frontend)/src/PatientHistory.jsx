import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  History,
  Bell,
  UserRound,
  LogOut,
  CalendarDays,
  Clock,
  Stethoscope,
  Eye,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Search,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
  MapPin,
  CreditCard,
  FileText,
  Filter,
  ArrowUpDown,
  Phone,
  User,
  Activity,
  ClipboardCheck,
  CalendarClock,
  Venus,
  Mars,
  Hourglass,
  DollarSign
} from 'lucide-react'
import './PatientHistory.css'

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound }
]

const API_BASE = `/api/Patient/HistoryApi`

function PatientHistory() {
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const [searchInput, setSearchInput] = useState('')
  const [searchString, setSearchString] = useState('')
  const [dayOfWeek, setDayOfWeek] = useState('')
  const [currentSort, setCurrentSort] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)

  // FETCH HISTORY
  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams()
      params.append('currentPage', currentPage)

      if (searchString.trim()) {
        params.append('searchString', searchString.trim())
      }

      if (dayOfWeek) {
        params.append('dayOfWeek', dayOfWeek)
      }

      if (currentSort) {
        params.append('currentSort', currentSort)
      }

      const response = await fetch(
        `${API_BASE}/GetAllAppointments?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success === false) {
        throw new Error(
          data?.message || 'Failed to load appointment history.'
        )
      }

      setAppointments(data?.appointments || [])
      setTotalPages(data?.totalPages || 1)
      setTotalItems(data?.totalItems || 0)
    } catch (err) {
      console.error('History Error:', err)
      setError(err.message || 'Something went wrong.')
      setAppointments([])
      setTotalPages(1)
      setTotalItems(0)
    } finally {
      setLoading(false)
    }
  }, [currentPage, searchString, dayOfWeek, currentSort])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  // LIVE SEARCH
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1)
      setSearchString(searchInput)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  // RESET PAGE WHEN FILTERS CHANGE
  useEffect(() => {
    setCurrentPage(1)
  }, [dayOfWeek, currentSort])

  // LOGOUT
  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(
        `/api/Identity/AccountApi/Logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Logout failed.')
      }

      sessionStorage.removeItem('userRole')
      alert('Logged out successfully!')
      navigate('/login')
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong.')
    } finally {
      setLoggingOut(false)
    }
  }

  // VIEW APPOINTMENT DETAILS
  async function handleViewDetails(appointmentId) {
    try {
      setDetailsOpen(true)
      setDetailsLoading(true)
      setDetailsError('')
      setSelectedAppointment(null)

      const response = await fetch(
        `${API_BASE}/GetAppointment/${appointmentId}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success === false) {
        throw new Error(
          data?.message || 'Failed to load appointment details.'
        )
      }

      setSelectedAppointment(data?.appointment || null)

      if (!data?.appointment) {
        throw new Error('Appointment details are not available.')
      }
    } catch (err) {
      console.error('History Details Error:', err)
      setDetailsError(
        err.message || 'Unable to load appointment details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  // CLOSE DETAILS
  function closeDetails() {
    setDetailsOpen(false)
    setSelectedAppointment(null)
    setDetailsError('')
  }

  // FORMAT DATE
  function formatDate(date) {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // FORMAT TIME
  function formatTime(time) {
    if (!time) return 'Not available'

    const [hours, minutes] = String(time).split(':')
    const date = new Date()

    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // STATUS CLASS
  function getStatusClass(status) {
    const value = (status || '').toLowerCase()

    if (value === 'completed') {
      return 'history-status-completed'
    }

    return 'history-status-cancelled'
  }

  // STATUS ICON
  function getStatusIcon(status) {
    const value = (status || '').toLowerCase()

    if (value === 'completed') {
      return <CheckCircle size={15} />
    }

    return <XCircle size={15} />
  }

  // IMAGE URL
  function getDoctorImage(image) {
    if (!image) return ''

    if (image.startsWith('http')) {
      return image
    }

    return `http://mediconnect3.runasp.net${image.startsWith('/') ? '' : '/'}${image}`
  }

  // RESET FILTERS
  function handleResetFilters() {
    setSearchInput('')
    setSearchString('')
    setDayOfWeek('')
    setCurrentSort('')
    setCurrentPage(1)
  }

  // STATISTICS
  const completedCount = appointments.filter(appointment => {
    return (appointment.status || '').toLowerCase() === 'completed'
  }).length

  const cancelledCount = appointments.filter(appointment => {
    const status = (appointment.status || '').toLowerCase()

    return status === 'cancelled' || status === 'canceled'
  }).length

  const appointment = selectedAppointment

  const doctorImage = getDoctorImage(
    appointment?.doctorImage ||
    appointment?.doctorImageUrl ||
    appointment?.imageUrl
  )

  const doctorName = appointment?.doctorName || 'Doctor'
  const departmentName = appointment?.departmentName || 'Department'
  const appointmentStatus = appointment?.status || 'Not available'

  return (
    <div className="patient-page patient-history-page">

      {/* SIDEBAR */}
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
          {patientLinks.map(item => {
            const Icon = item.icon

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`patient-side-link ${
                  item.label === 'History' ? 'active' : ''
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
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot"></span>
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="patient-main">

        {/* TOPBAR */}
        <header className="patient-topbar">
          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <span>History</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>

            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="patient-content">
          <div className="history-container">

            {/* WELCOME */}
            <section className="history-welcome">
              <div className="history-welcome-top">

                <div className="history-welcome-content">
                  <div className="history-title-icon">
                    <History size={25} />
                  </div>

                  <div>
                    <span className="history-label">
                      MEDICONNECT PORTAL
                    </span>

                    <h1>Appointment History</h1>
                  </div>
                </div>

                <div className="history-total">
                  <CalendarDays size={18} />
                  <span>{totalItems} Total Records</span>
                </div>
              </div>

              <p>
                Review your previous medical appointments, check completed
                visits, and keep track of your cancelled appointments.
              </p>
            </section>

            {/* STATISTICS */}
            <section className="history-stats">

              <article className="history-stat-card">
                <div className="history-stat-icon total-history-icon">
                  <CalendarDays size={21} />
                </div>

                <div className="history-stat-info">
                  <span>Total Records</span>
                  <strong>{totalItems}</strong>
                  <small>Across all pages</small>
                </div>
              </article>

              <article className="history-stat-card history-stat-featured">
                <div className="history-stat-icon completed-history-icon">
                  <CheckCircle size={21} />
                </div>

                <div className="history-stat-info">
                  <span>Completed Visits</span>
                  <strong>{completedCount}</strong>
                  <small>On the current page</small>
                </div>
              </article>

              <article className="history-stat-card">
                <div className="history-stat-icon cancelled-history-icon">
                  <XCircle size={21} />
                </div>

                <div className="history-stat-info">
                  <span>Cancelled Visits</span>
                  <strong>{cancelledCount}</strong>
                  <small>On the current page</small>
                </div>
              </article>

            </section>

            {/* SEARCH AND FILTERS */}
            <section className="history-controls">

              <div className="history-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search by doctor or clinic..."
                  value={searchInput}
                  onChange={event => setSearchInput(event.target.value)}
                />

                {searchInput && (
                  <button
                    type="button"
                    className="history-clear-search"
                    onClick={() => setSearchInput('')}
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="history-filters">

                <div className="history-filter">
                  <label htmlFor="history-day">
                    <Filter size={13} />
                    Day of Week
                  </label>

                  <select
                    id="history-day"
                    value={dayOfWeek}
                    onChange={event => setDayOfWeek(event.target.value)}
                  >
                    <option value="">All Days</option>
                    <option value="Sunday">Sunday</option>
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                  </select>
                </div>

                <div className="history-filter">
                  <label htmlFor="history-sort">
                    <ArrowUpDown size={13} />
                    Sort By
                  </label>

                  <select
                    id="history-sort"
                    value={currentSort}
                    onChange={event => setCurrentSort(event.target.value)}
                  >
                    <option value="">Default</option>
                    <option value="date">Oldest First</option>
                    <option value="date_desc">Newest First</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="history-refresh"
                  onClick={fetchHistory}
                  disabled={loading}
                  title="Refresh current results"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>

                <button
                  type="button"
                  className="history-refresh history-reset-btn"
                  onClick={handleResetFilters}
                  disabled={loading}
                >
                  <X size={16} />
                  Reset Filters
                </button>

              </div>
            </section>

            {/* RESULTS */}
            <section className="history-results">

              <div className="history-results-heading">
                <div>
                  <span>YOUR MEDICAL RECORDS</span>
                  <h2>Previous Appointments</h2>
                </div>

                <span className="history-results-count">
                  {totalItems} Results
                </span>
              </div>

              {loading ? (
                <div className="history-state">
                  <div className="history-spinner"></div>
                  <h3>Loading Appointment History...</h3>
                  <p>
                    Please wait while we retrieve your medical records.
                  </p>
                </div>
              ) : error ? (
                <div className="history-state history-error-state">
                  <AlertCircle size={42} />

                  <h3>Unable to Load History</h3>
                  <p>{error}</p>

                  <button
                    type="button"
                    onClick={fetchHistory}
                  >
                    <RefreshCw size={15} />
                    Try Again
                  </button>
                </div>
              ) : appointments.length === 0 ? (
                <div className="history-state">
                  <History size={48} />

                  <h3>No Appointment History Found</h3>

                  <p>
                    There are no previous appointments matching your current
                    search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={handleResetFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="history-list">

                  {appointments.map(item => (
                    <article
                      className="history-card"
                      key={item.id}
                    >

                      <div className="history-card-top">

                        <div className="history-doctor-icon">
                          <Stethoscope size={24} />
                        </div>

                        <div className="history-main-info">
                          <span className="history-department">
                            {item.departmentName || 'Department'}
                          </span>

                          <h3>
                            {item.clinicName || 'Clinic'}
                          </h3>

                          <div className="history-appointment-id">
                            Appointment #{item.id}
                          </div>
                        </div>

                        <div
                          className={`history-status ${getStatusClass(
                            item.status
                          )}`}
                        >
                          {getStatusIcon(item.status)}
                          {item.status || 'Unknown'}
                        </div>

                      </div>

                      <div className="history-details-grid">

                        <div className="history-detail">
                          <div className="history-detail-icon">
                            <CalendarDays size={17} />
                          </div>

                          <div>
                            <span>Date</span>
                            <strong>
                              {formatDate(item.appointmentDate)}
                            </strong>
                          </div>
                        </div>

                        <div className="history-detail">
                          <div className="history-detail-icon">
                            <Clock size={17} />
                          </div>

                          <div>
                            <span>Time</span>
                            <strong>
                              {formatTime(item.appointmentTime)}
                            </strong>
                          </div>
                        </div>

                        <div className="history-detail">
                          <div className="history-detail-icon">
                            <CalendarCheck size={17} />
                          </div>

                          <div>
                            <span>Schedule Day</span>
                            <strong>
                              {item.scheduleDayOfWeek || 'Not available'}
                            </strong>
                          </div>
                        </div>

                      </div>

                      <div className="history-card-bottom">

                        <div className="history-record-info">
                          <FileText size={16} />
                          <span>Medical Appointment Record</span>
                        </div>

                        <div className="history-actions">
                          <button
                            type="button"
                            className="history-action-btn history-view-btn"
                            onClick={() => handleViewDetails(item.id)}
                          >
                            <Eye size={15} />
                            View Appointment Details
                          </button>
                        </div>

                      </div>
                    </article>
                  ))}

                </div>
              )}

              {/* PAGINATION */}
              {!loading && !error && totalPages > 1 && (
                <div className="history-pagination">

                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage(page => page - 1)}
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span>
                    Page <strong>{currentPage}</strong> of{' '}
                    <strong>{totalPages}</strong>
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(page => page + 1)}
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>

                </div>
              )}

            </section>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="patient-footer">
          <div className="patient-footer-brand">
            <HeartPulse size={18} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>

      </main>

      {/* APPOINTMENT DETAILS MODAL */}
      {detailsOpen && (
        <div
          className="history-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="history-modal"
            onClick={event => event.stopPropagation()}
          >

            <div className="history-modal-header">
              <div className="history-modal-heading">
                <div className="history-modal-heading-icon">
                  <FileText size={21} />
                </div>

                <div>
                  <span>MEDICAL RECORD</span>
                  <h2>Appointment Details</h2>
                </div>
              </div>

              <button
                type="button"
                className="history-modal-close"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="history-modal-body">

              {detailsLoading ? (
                <div className="history-modal-state">
                  <div className="history-spinner"></div>
                  <h3>Loading Details...</h3>
                  <p>Please wait while we retrieve the appointment information.</p>
                </div>
              ) : detailsError ? (
                <div className="history-modal-state history-modal-error">
                  <AlertCircle size={40} />
                  <h3>Unable to Load Details</h3>
                  <p>{detailsError}</p>

                  <button
                    type="button"
                    onClick={closeDetails}
                  >
                    Close
                  </button>
                </div>
              ) : appointment ? (
                <>

                  {/* DOCTOR INFORMATION */}
                  <section className="history-modal-doctor">

                    <div className="history-modal-doctor-image">
                      {doctorImage ? (
                        <img
                          src={doctorImage}
                          alt={doctorName}
                          onError={event => {
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : (
                        <Stethoscope size={30} />
                      )}
                    </div>

                    <div className="history-modal-doctor-info">
                      <span>ATTENDING DOCTOR</span>
                      <h3>{doctorName}</h3>
                      <p>{departmentName}</p>

                      {appointment.doctorAge != null && (
                        <small>
                          Age: {appointment.doctorAge}
                        </small>
                      )}
                    </div>

                    <div
                      className={`history-status ${getStatusClass(
                        appointmentStatus
                      )}`}
                    >
                      {getStatusIcon(appointmentStatus)}
                      {appointmentStatus}
                    </div>

                  </section>

                  {/* APPOINTMENT INFORMATION */}
                  <section className="history-modal-section">
                    <div className="history-section-heading">
                      <CalendarClock size={17} />
                      <h3>Appointment Information</h3>
                    </div>

                    <div className="history-info-grid">

                      <div className="history-info-item">
                        <span>Appointment ID</span>
                        <strong>#{appointment.id}</strong>
                      </div>

                      <div className="history-info-item">
                        <span>Date</span>
                        <strong>
                          {formatDate(appointment.appointmentDate)}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Time</span>
                        <strong>
                          {formatTime(appointment.appointmentTime)}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Day</span>
                        <strong>
                          {appointment.scheduleDayOfWeek || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Duration</span>
                        <strong>
                          {appointment.duration != null
                            ? `${appointment.duration} minutes`
                            : 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Status</span>
                        <strong className="history-info-status">
                          {appointmentStatus}
                        </strong>
                      </div>

                    </div>
                  </section>

                  {/* CLINIC INFORMATION */}
                  <section className="history-modal-section">
                    <div className="history-section-heading">
                      <MapPin size={17} />
                      <h3>Clinic Information</h3>
                    </div>

                    <div className="history-info-grid">

                      <div className="history-info-item history-info-wide">
                        <span>Clinic Name</span>
                        <strong>
                          {appointment.clinicName || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item history-info-wide">
                        <span>Address</span>
                        <strong>
                          {appointment.clinicAddress || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Phone</span>
                        <strong>
                          {appointment.clinicPhone || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Consultation Price</span>
                        <strong>
                          {appointment.consultationPrice != null
                            ? `${appointment.consultationPrice} EGP`
                            : 'Not available'}
                        </strong>
                      </div>

                    </div>
                  </section>

                  {/* VISIT INFORMATION */}
                  <section className="history-modal-section">
                    <div className="history-section-heading">
                      <Activity size={17} />
                      <h3>Visit Information</h3>
                    </div>

                    <div className="history-visit-box">
                      <span>Reason for Visit</span>
                      <p>
                        {appointment.reasonForVisit || 'Not provided'}
                      </p>

                      <div className="history-visit-divider"></div>

                      <span>Schedule Notes</span>
                      <p>
                        {appointment.scheduleNotes || 'No additional notes'}
                      </p>
                    </div>
                  </section>

                  {/* PAYMENT INFORMATION */}
                  <section className="history-modal-section">
                    <div className="history-section-heading">
                      <CreditCard size={17} />
                      <h3>Payment Information</h3>
                    </div>

                    <div className="history-info-grid">

                      <div className="history-info-item">
                        <span>Payment Method</span>
                        <strong>
                          {appointment.paymentMethod || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Payment Status</span>
                        <strong>
                          {appointment.paymentStatus || 'Not available'}
                        </strong>
                      </div>

                    </div>
                  </section>

                  {/* PATIENT INFORMATION */}
                  <section className="history-modal-section">
                    <div className="history-section-heading">
                      <User size={17} />
                      <h3>Patient Information</h3>
                    </div>

                    <div className="history-info-grid">

                      <div className="history-info-item">
                        <span>Patient Name</span>
                        <strong>
                          {appointment.patientName || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Phone</span>
                        <strong>
                          {appointment.patientPhone || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Gender</span>
                        <strong>
                          {appointment.patientGender || 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item">
                        <span>Age</span>
                        <strong>
                          {appointment.patientAge != null
                            ? appointment.patientAge
                            : 'Not available'}
                        </strong>
                      </div>

                      <div className="history-info-item history-info-wide">
                        <span>Address</span>
                        <strong>
                          {appointment.patientAddress || 'Not available'}
                        </strong>
                      </div>

                    </div>
                  </section>

                </>
              ) : null}

            </div>

            <div className="history-modal-footer">
              <button
                type="button"
                onClick={closeDetails}
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default PatientHistory