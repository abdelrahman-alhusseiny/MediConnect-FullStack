
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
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
  Edit,
  XCircle,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Hourglass,
  X,
  Activity
} from 'lucide-react'
import './PatientAppointments.css'

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound }
]

function PatientAppointments() {
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [searchString, setSearchString] = useState('')

  const [dayOfWeek, setDayOfWeek] = useState('')
  const [currentSort, setCurrentSort] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [actionLoading, setActionLoading] = useState(null)

  // FETCH APPOINTMENTS
  const fetchAppointments = useCallback(async () => {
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
        `/api/Patient/AppointmentApi/GetAllAppointments?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' },
          cache: 'no-store'
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to load appointments.')
      }

      setAppointments(data?.appointments || [])
      setTotalPages(data?.totalPages || 1)
      setTotalItems(data?.totalItems || 0)
    } catch (err) {
      console.error('Appointments Error:', err)
      setError(err.message || 'Something went wrong.')
      setAppointments([])
      setTotalPages(1)
      setTotalItems(0)
    } finally {
      setLoading(false)
    }
  }, [currentPage, searchString, dayOfWeek, currentSort])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  // LIVE SEARCH
  function handleSearchChange(value) {
    setSearchInput(value)
    setCurrentPage(1)
    setSearchString(value)
  }

  // RESET FILTERS
  function handleResetFilters() {
    setSearchInput('')
    setSearchString('')
    setDayOfWeek('')
    setCurrentSort('')
    setCurrentPage(1)

    if (
      !searchInput &&
      !searchString &&
      !dayOfWeek &&
      !currentSort &&
      currentPage === 1
    ) {
      fetchAppointments()
    }
  }

  // LOGOUT
  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(
        `/api/Identity/AccountApi/Logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' }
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

  // CANCEL APPOINTMENT
  async function handleCancel(appointment) {
    const confirmed = window.confirm(
      `Are you sure you want to cancel appointment #${appointment.id}?`
    )

    if (!confirmed) return

    try {
      setActionLoading(appointment.id)

      const response = await fetch(
        `/api/Patient/AppointmentApi/CancelAppointment/${appointment.id}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to cancel appointment.')
      }

      alert(data?.message || 'Appointment cancelled successfully.')
      await fetchAppointments()
    } catch (err) {
      console.error('Cancel Appointment Error:', err)
      alert(err.message || 'Something went wrong.')
    } finally {
      setActionLoading(null)
    }
  }

  // STATUS
  function getStatusClass(status) {
    const value = (status || '').toLowerCase()

    if (value === 'confirmed') return 'confirmed'
    if (value === 'pending') return 'pending'
    if (value === 'cancelled' || value === 'canceled') return 'cancelled'
    if (value === 'completed') return 'completed'

    return 'default'
  }

  function getStatusIcon(status) {
    const value = (status || '').toLowerCase()

    if (value === 'confirmed') return <CheckCircle size={15} />
    if (value === 'pending') return <Hourglass size={15} />

    if (value === 'cancelled' || value === 'canceled') {
      return <XCircle size={15} />
    }

    if (value === 'completed') return <CheckCircle size={15} />

    return <AlertCircle size={15} />
  }

  // FORMAT DATE AND TIME
  function formatDate(date) {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  function formatTime(time) {
    if (!time) return 'Not available'

    const [hours, minutes] = time.split(':')
    const date = new Date()
    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // ACTION CONDITIONS
  function canEdit(appointment) {
    return appointment.isPending === true
  }

  function canCancel(appointment) {
    return appointment.isPending === true
  }

  function canPay(appointment) {
    return appointment.isPayable === true
  }

  // STATISTICS
  const pendingAppointmentsCount = appointments.filter(appointment => {
    return (
      appointment.isPending === true ||
      (appointment.status || '').toLowerCase() === 'pending'
    )
  }).length

  const successfulAppointmentsCount = appointments.filter(appointment => {
    const status = (appointment.status || '').toLowerCase()
    return status === 'confirmed' || status === 'completed'
  }).length

  const successRate = appointments.length
    ? (successfulAppointmentsCount / appointments.length) * 100
    : 0

  return (
    <div className="patient-page patient-appointments-page">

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
          {patientLinks.map(item => {
            const Icon = item.icon

            return (
              <Link
                key={item.label}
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
            <span>Appointments</span>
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
          <div className="appointments-container">

            {/* Welcome */}
            <section className="appointments-welcome">
              <div className="appointments-welcome-top">
                <div className="appointments-welcome-content">
                  <div className="appointments-title-icon">
                    <CalendarCheck size={25} />
                  </div>

                  <div>
                    <span className="appointments-label">
                      MEDICONNECT PORTAL
                    </span>
                    <h1>My Appointments</h1>
                  </div>
                </div>

                <div className="appointments-total">
                  <CalendarDays size={18} />
                  <span>{totalItems} Total Appointments</span>
                </div>
              </div>

              <p>
                Manage your medical appointments, check their status,
                and keep track of your upcoming visits.
              </p>
            </section>

            {/* APPOINTMENTS STATISTICS */}
            <section className="appointments-stats">

              <article className="appointment-stat-card">
                <div className="appointment-stat-icon total-stat-icon">
                  <CalendarDays size={21} />
                </div>

                <div className="appointment-stat-info">
                  <span>Total Appointments</span>
                  <strong>{totalItems}</strong>
                  <small>Across all pages</small>
                </div>
              </article>

              <article className="appointment-stat-card appointment-stat-featured">
                <div className="appointment-stat-icon rate-stat-icon">
                  <Activity size={21} />
                </div>

                <div className="appointment-stat-info">
                  <span>Success Rate</span>
                  <strong>{successRate.toFixed(1)}%</strong>
                  <small>Confirmed & completed on this page</small>
                </div>
              </article>

              <article className="appointment-stat-card">
                <div className="appointment-stat-icon pending-stat-icon">
                  <Hourglass size={21} />
                </div>

                <div className="appointment-stat-info">
                  <span>Pending Appointments</span>
                  <strong>{pendingAppointmentsCount}</strong>
                  <small>On the current page</small>
                </div>
              </article>

            </section>

            {/* Search and Filters */}
            <section className="appointments-controls">
              <div className="appointments-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search by doctor or clinic..."
                  value={searchInput}
                  onChange={event => handleSearchChange(event.target.value)}
                />

                {searchInput && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => handleSearchChange('')}
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="appointments-filters">
                <div className="appointment-filter">
                  <label htmlFor="appointment-day">Day of Week</label>

                  <select
                    id="appointment-day"
                    value={dayOfWeek}
                    onChange={event => {
                      setDayOfWeek(event.target.value)
                      setCurrentPage(1)
                    }}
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

                <div className="appointment-filter">
                  <label htmlFor="appointment-sort">Sort By</label>

                  <select
                    id="appointment-sort"
                    value={currentSort}
                    onChange={event => {
                      setCurrentSort(event.target.value)
                      setCurrentPage(1)
                    }}
                  >
                    <option value="">Default</option>
                    <option value="date">Oldest First</option>
                    <option value="date_desc">Newest First</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="appointments-refresh"
                  onClick={fetchAppointments}
                  disabled={loading}
                  title="Refresh current results"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>

                <button
                  type="button"
                  className="appointments-refresh reset-filters-btn"
                  onClick={handleResetFilters}
                  disabled={loading}
                >
                  <X size={16} />
                  Reset Filters
                </button>
              </div>
            </section>

            {/* Results */}
            <section className="appointments-results">
              <div className="appointments-results-heading">
                <div>
                  <span>YOUR SCHEDULE</span>
                  <h2>Appointment List</h2>
                </div>

                <span className="appointments-count">
                  {totalItems} Results
                </span>
              </div>

              {loading ? (
                <div className="appointments-state">
                  <div className="appointments-spinner"></div>
                  <h3>Loading Appointments...</h3>
                  <p>
                    Please wait while we retrieve your appointments.
                  </p>
                </div>
              ) : error ? (
                <div className="appointments-state error-state">
                  <AlertCircle size={42} />
                  <h3>Unable to Load Appointments</h3>
                  <p>{error}</p>

                  <button type="button" onClick={fetchAppointments}>
                    <RefreshCw size={15} />
                    Try Again
                  </button>
                </div>
              ) : appointments.length === 0 ? (
                <div className="appointments-state">
                  <CalendarDays size={48} />
                  <h3>No Appointments Found</h3>
                  <p>
                    There are no appointments matching your current search or filters.
                  </p>

                  <button type="button" onClick={handleResetFilters}>
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="appointments-list">
                  {appointments.map(appointment => (
                    <article
                      className="appointment-card"
                      key={appointment.id}
                    >
                      <div className="appointment-card-top">
                        <div className="appointment-doctor-icon">
                          <Stethoscope size={24} />
                        </div>

                        <div className="appointment-main-info">
                          <span className="appointment-department">
                            {appointment.departmentName || 'Department'}
                          </span>

                          <h3>
                            {appointment.clinicName || 'Clinic'}
                          </h3>

                          <div className="appointment-id">
                            Appointment #{appointment.id}
                          </div>
                        </div>

                        <div
                          className={`appointment-status ${getStatusClass(
                            appointment.status
                          )}`}
                        >
                          {getStatusIcon(appointment.status)}
                          {appointment.status || 'Unknown'}
                        </div>
                      </div>

                      <div className="appointment-details-grid">
                        <div className="appointment-detail">
                          <div className="appointment-detail-icon">
                            <CalendarDays size={17} />
                          </div>

                          <div>
                            <span>Date</span>
                            <strong>
                              {formatDate(appointment.appointmentDate)}
                            </strong>
                          </div>
                        </div>

                        <div className="appointment-detail">
                          <div className="appointment-detail-icon">
                            <Clock size={17} />
                          </div>

                          <div>
                            <span>Time</span>
                            <strong>
                              {formatTime(appointment.appointmentTime)}
                            </strong>
                          </div>
                        </div>

                        <div className="appointment-detail">
                          <div className="appointment-detail-icon">
                            <CalendarCheck size={17} />
                          </div>

                          <div>
                            <span>Schedule Day</span>
                            <strong>
                              {appointment.scheduleDayOfWeek || 'Not available'}
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="appointment-card-bottom">
                        <div className="appointment-payment-info">
                          <CreditCard size={16} />
                          <span>
                            {appointment.isPayable
                              ? 'Payment Available'
                              : 'Payment Not Available'}
                          </span>
                        </div>

                        <div className="appointment-actions">
                          <Link
                            to={`/patient/appointments/${appointment.id}`}
                            className="appointment-action-btn details-btn"
                          >
                            <Eye size={15} />
                            Details
                          </Link>

                          {canEdit(appointment) && (
                            <Link
                              to={`/patient/appointments/${appointment.id}/edit`}
                              className="appointment-action-btn edit-btn"
                            >
                              <Edit size={15} />
                              Edit
                            </Link>
                          )}

                          {canCancel(appointment) && (
                            <button
                              type="button"
                              className="appointment-action-btn cancel-btn"
                              onClick={() => handleCancel(appointment)}
                              disabled={actionLoading === appointment.id}
                            >
                              <XCircle size={15} />
                              {actionLoading === appointment.id
                                ? 'Cancelling...'
                                : 'Cancel'}
                            </button>
                          )}

                          {canPay(appointment) && (
                            <Link
                              to={`/patient/appointments/${appointment.id}/payment`}
                              className="appointment-action-btn pay-btn"
                            >
                              <CreditCard size={15} />
                              Pay Now
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {!loading && !error && totalPages > 1 && (
                <div className="appointments-pagination">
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

export default PatientAppointments
