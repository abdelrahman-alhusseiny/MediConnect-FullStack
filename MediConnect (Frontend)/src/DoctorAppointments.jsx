import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  CalendarCheck,
  History,
  MessageSquare,
  Bell,
  UserRound,
  LogOut,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Eye,
  CheckCircle,
  XCircle,
  ClipboardCheck,
  FileText,
  Calendar,
  Stethoscope,
  HeartPulse,
  Activity,
  Users,
  X,
  Timer,
  ShieldCheck
} from 'lucide-react'
import './DoctorAppointments.css'

const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
]

function getAppointmentDateTime(appointment) {
  if (!appointment.appointmentDate) return null

  const datePart = String(appointment.appointmentDate).split('T')[0]
  const timePart = appointment.appointmentTime || '00:00:00'
  const timestamp = new Date(`${datePart}T${timePart}`).getTime()

  if (!Number.isNaN(timestamp)) return timestamp

  const fallbackTimestamp = new Date(appointment.appointmentDate).getTime()
  return Number.isNaN(fallbackTimestamp) ? null : fallbackTimestamp
}
function sortAppointments(appointments, sortValue) {
  const sorted = [...appointments]

  const getClinicName = (appointment) =>
    String(
      appointment?.clinicName ??
      appointment?.clinic?.name ??
      ''
    ).trim()

  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base'
  })

  switch (sortValue) {
    case 'name':
      return sorted.sort((a, b) =>
        collator.compare(
          getClinicName(a),
          getClinicName(b)
        )
      )

    case 'name_desc':
      return sorted.sort((a, b) =>
        collator.compare(
          getClinicName(b),
          getClinicName(a)
        )
      )

    case 'date_asc':
      return sorted.sort((a, b) => {
        const dateA = getAppointmentDateTime(a)
        const dateB = getAppointmentDateTime(b)

        if (dateA === null && dateB === null) return 0
        if (dateA === null) return 1
        if (dateB === null) return -1

        return dateA - dateB
      })

    case 'date_desc':
      return sorted.sort((a, b) => {
        const dateA = getAppointmentDateTime(a)
        const dateB = getAppointmentDateTime(b)

        if (dateA === null && dateB === null) return 0
        if (dateA === null) return 1
        if (dateB === null) return -1

        return dateB - dateA
      })

    default:
      return sorted
  }
}

function DoctorAppointments() {
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const appointmentsRequestId = useRef(0)
  const [clinics, setClinics] = useState([])
  const [appointmentSort, setAppointmentSort] = useState('')

  const [loading, setLoading] = useState(true)
  const [clinicsLoading, setClinicsLoading] = useState(true)
  const [error, setError] = useState('')
  const [clinicsError, setClinicsError] = useState('')

  const [clinicId, setClinicId] = useState('')
  const [dayOfWeek, setDayOfWeek] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const doctorLinks = [
    { label: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    { label: 'Clinics', path: '/doctor/clinics', icon: Building2 },
    { label: 'Schedules', path: '/doctor/schedules', icon: CalendarDays },
    { label: 'Appointments', path: '/doctor/appointments', icon: CalendarCheck },
    { label: 'History', path: '/doctor/history', icon: History },
    { label: 'Reviews', path: '/doctor/reviews', icon: MessageSquare },
    { label: 'Notifications', path: '/doctor/notifications', icon: Bell },
    { label: 'My Profile', path: '/doctor/profile', icon: UserRound }
  ]

  async function fetchClinics() {
    try {
      setClinicsLoading(true)
      setClinicsError('')

      const allClinics = []
      let page = 1
      let pages = 1

      do {
        const params = new URLSearchParams({
          currentPage: String(page)
        })

        const response = await fetch(
          `/api/Doctor/ClinicApi/GetAllClinics?${params}`,
          {
            credentials: 'include',
            headers: { Accept: '*/*' }
          }
        )

        if (!response.ok) {
          throw new Error(
            await response.text() ||
            `Failed to load clinics page ${page}.`
          )
        }

        const data = await response.json()

        if (data.success === false) {
          throw new Error(data.message || 'Failed to load clinics.')
        }

        allClinics.push(...(data.clinics || []))
        pages = Number(data.totalPages) || 1
        page += 1
      } while (page <= pages)

      setClinics(allClinics)
    } catch (err) {
      console.error('Clinics Error:', err)
      setClinicsError(err.message || 'Failed to load clinics.')
      setClinics([])
    } finally {
      setClinicsLoading(false)
    }
  }

  async function fetchAppointments(
    page = 1,
    selectedClinic = clinicId,
    selectedDay = dayOfWeek,
    selectedSort = appointmentSort
  ) {
    const requestId = ++appointmentsRequestId.current

    try {
      setLoading(true)
      setError('')

      const allAppointments = []
      let requestedPage = 1
      let apiTotalPages = 1
      let pageSize = 0
      let apiTotalItems = 0

      // Load every matching page first, then sort the complete result set.
      // This makes sorting work across pages, not only on the visible page.
      do {
        const params = new URLSearchParams()
        params.append('currentPage', String(requestedPage))

        if (selectedClinic) {
          params.append('clinicId', String(selectedClinic))
        }

        if (selectedDay) {
          params.append('dayOfWeek', selectedDay)
        }

        const response = await fetch(
          `/api/Doctor/AppointmentApi/GetAllAppointments?${params.toString()}`,
          {
            credentials: 'include',
            headers: { Accept: '*/*' }
          }
        )

        if (!response.ok) {
          throw new Error(
            await response.text() ||
            `Failed to load appointments page ${requestedPage}.`
          )
        }

        const data = await response.json()

        if (data.success === false) {
          throw new Error(data.message || 'Failed to load appointments.')
        }

        const pageAppointments = Array.isArray(data.appointments)
          ? data.appointments
          : []

        allAppointments.push(...pageAppointments)

        if (requestedPage === 1) {
          pageSize = pageAppointments.length
          apiTotalPages = Math.max(1, Number(data.totalPages) || 1)
          apiTotalItems = Number(data.totalItems ?? allAppointments.length) || 0
        }

        requestedPage += 1
      } while (requestedPage <= apiTotalPages)

      // Ignore the response if the user has already selected another filter.
      if (requestId !== appointmentsRequestId.current) return

      const totalCount = apiTotalItems > 0
        ? apiTotalItems
        : allAppointments.length

      const calculatedTotalPages = pageSize > 0
        ? Math.ceil(totalCount / pageSize)
        : 1

      const pagesCount = Math.max(1, apiTotalPages || calculatedTotalPages)
      const safePage = Math.min(
        Math.max(Number(page) || 1, 1),
        pagesCount
      )

      // Sort every matching appointment before slicing the requested page.
      const sortedAppointments = sortAppointments(
        allAppointments,
        selectedSort
      )
      

console.log('Applied Sort:', selectedSort)
console.log(
  'Sorted Result:',
  sortedAppointments.map(item => item.clinicName)
)

      const startIndex = (safePage - 1) * (pageSize || sortedAppointments.length)
      const endIndex = pageSize
        ? startIndex + pageSize
        : sortedAppointments.length

      setAppointments(sortedAppointments.slice(startIndex, endIndex))
      setCurrentPage(safePage)
      setTotalPages(pagesCount)
      setTotalItems(totalCount)
    } catch (err) {
      // A previous request may have been replaced by a newer filter selection.
      if (requestId !== appointmentsRequestId.current) return

      console.error('Appointments Error:', err)
      setError(
        err.message ||
        'Something went wrong while loading appointments.'
      )
      setAppointments([])
      setTotalItems(0)
      setTotalPages(1)
    } finally {
      if (requestId === appointmentsRequestId.current) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchClinics()
    fetchAppointments(1, '', '')
  }, [])

  function handleClinicChange(value) {
    setClinicId(value)
    setCurrentPage(1)
    fetchAppointments(1, value, dayOfWeek, appointmentSort)
  }
function handleAppointmentSortChange(value) {
  console.log('Selected Sort:', value)

  console.log(
    'Clinic Names:',
    appointments.map(item => item.clinicName)
  )

  setAppointmentSort(value)
  setCurrentPage(1)
  fetchAppointments(1, clinicId, dayOfWeek, value)
}

  function handleDayChange(value) {
    setDayOfWeek(value)
    setCurrentPage(1)
    fetchAppointments(1, clinicId, value, appointmentSort)
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages || loading) return

    setCurrentPage(page)
    fetchAppointments(page, clinicId, dayOfWeek, appointmentSort)
  }

  async function handleViewDetails(appointment) {
    try {
      setDetailsLoading(true)
      setSelectedAppointment(null)

      const response = await fetch(
        `/api/Doctor/AppointmentApi/GetAppointment/${appointment.id}`,
        {
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        throw new Error(
          await response.text() ||
          'Failed to load appointment details.'
        )
      }

      const data = await response.json()
      setSelectedAppointment(data.appointment || data)
    } catch (err) {
      console.error('Appointment Details Error:', err)
      alert(err.message || 'Failed to load appointment details.')
    } finally {
      setDetailsLoading(false)
    }
  }

  async function handleAppointmentAction(appointment, action) {
    const actionLabels = {
      Confirm: 'confirm',
      Cancel: 'cancel',
      Complete: 'complete'
    }

    const successMessages = {
      Confirm: 'Appointment confirmed successfully!',
      Cancel: 'Appointment cancelled successfully!',
      Complete: 'Appointment completed successfully!'
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabels[action]} this appointment?`
    )

    if (!confirmed) return

    try {
      setActionLoading(`${action}-${appointment.id}`)

      const response = await fetch(
        `/api/Doctor/AppointmentApi/${action}Appointment/${appointment.id}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        throw new Error(
          await response.text() ||
          `Failed to ${actionLabels[action]} appointment.`
        )
      }

      alert(successMessages[action])
      setSelectedAppointment(null)
      await fetchAppointments(currentPage, clinicId, dayOfWeek, appointmentSort)
    } catch (err) {
      console.error(`${action} Appointment Error:`, err)
      alert(err.message || 'Something went wrong.')
    } finally {
      setActionLoading('')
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
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        throw new Error(
          await response.text() || 'Logout failed.'
        )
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

  function formatDate(date) {
    if (!date) return 'Not available'

    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return 'Not available'

    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  function formatTime(time) {
    if (!time) return 'Not available'

    const parts = String(time).split(':')
    if (parts.length < 2) return time

    const date = new Date()
    date.setHours(Number(parts[0]), Number(parts[1]), 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  function getStatusClass(status) {
    if (!status) return 'status-unknown'
    return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
  }

  const pendingCount = appointments.filter(
    appointment => appointment.isPending
  ).length

  const confirmedCount = appointments.filter(
    appointment => appointment.status === 'Confirmed'
  ).length

  const confirmationRate = appointments.length
    ? ((confirmedCount / appointments.length) * 100).toFixed(2)
    : '0.00'

  const pendingRate = appointments.length
    ? ((pendingCount / appointments.length) * 100).toFixed(2)
    : '0.00'

  const uniquePatients = new Set(
    appointments.map(item => item.patientName).filter(Boolean)
  ).size

  const detail = selectedAppointment || {}

  return (
    <div className="doctor-appointments-page">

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

        <div className="doctor-sidebar-label">
          DOCTOR WORKSPACE
        </div>

        <nav className="doctor-sidebar-nav">
          {doctorLinks.map((item) => {
            const Icon = item.icon
            const isActive = item.path === '/doctor/appointments'

            return (
              <Link
                to={item.path}
                key={item.path}
                className={`doctor-side-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="doctor-sidebar-bottom">
          <button
            type="button"
            className="doctor-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>{loggingOut ? 'Logging Out...' : 'Logout'}</span>
          </button>

          <div className="doctor-sidebar-status">
            <span className="doctor-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="doctor-main">

        {/* TOPBAR */}
        <div className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <span>Appointments</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>
            <div className="doctor-topbar-avatar">
              <Stethoscope size={18} />
            </div>
          </div>
        </div>

        <div className="doctor-content">

          {/* WELCOME SECTION */}
          <section className="schedules-welcome">
            <div className="schedules-welcome-content">
              <div className="schedules-eyebrow">
                <Activity size={13} />
                APPOINTMENT MANAGEMENT
              </div>

              <h1>
                Manage Your <span>Appointments</span>
              </h1>

              <p>
                Keep track of your patients, manage bookings, and stay
                updated with your appointment schedule across clinics.
              </p>

              <div className="schedules-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your patient appointments in one organized workspace.
                </span>
              </div>
            </div>

            <div className="schedules-welcome-visual">
              <div className="schedules-visual-circle circle-one" />
              <div className="schedules-visual-circle circle-two" />

              <div className="schedules-visual-card">
                <div className="schedules-visual-icon">
                  <CalendarCheck size={43} strokeWidth={1.7} />
                </div>

                <div className="schedules-visual-line line-one" />
                <div className="schedules-visual-line line-two" />

                <div className="schedules-visual-badge">
                  <Clock size={15} />
                  Patient Appointments
                </div>
              </div>
            </div>
          </section>

          {/* SIX STATISTICS */}
          <section className="schedules-stats">

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon">
                <CalendarCheck size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>TOTAL APPOINTMENTS</span>
                <h3>{loading ? '...' : totalItems}</h3>
                <small>All matching appointments</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon secondary">
                <Clock size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>PENDING APPOINTMENTS</span>
                <h3>{loading ? '...' : pendingCount}</h3>
                <small>Waiting for confirmation on this page</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon third">
                <CheckCircle size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>CONFIRMED</span>
                <h3>{loading ? '...' : confirmedCount}</h3>
                <small>Confirmed appointments on this page</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon fourth">
                <Activity size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>CONFIRMATION RATE</span>
                <h3>{loading ? '...' : `${confirmationRate}%`}</h3>
                <small>Confirmed appointments on this page</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon fifth">
                <Timer size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>PENDING RATE</span>
                <h3>{loading ? '...' : `${pendingRate}%`}</h3>
                <small>Pending appointments on this page</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon sixth">
                <Users size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>UNIQUE PATIENTS</span>
                <h3>{loading ? '...' : uniquePatients}</h3>
                <small>Patients represented on this page</small>
              </div>
            </div>

          </section>

          {/* APPOINTMENTS MANAGEMENT */}
          <section className="schedules-content">

            <div className="schedules-section-heading">
              <div>
                <span className="schedules-section-eyebrow">
                  PATIENT BOOKINGS
                </span>

                <h2>My Appointments</h2>

                <p>
                  View, filter, and manage your patient appointments.
                </p>
              </div>

              <div className="schedules-heading-actions">
                <button
                  type="button"
                  className="refresh-schedules-btn"
                  onClick={() => {
                    fetchAppointments(currentPage, clinicId, dayOfWeek, appointmentSort)
                    fetchClinics()
                  }}
                  disabled={loading || clinicsLoading}
                >
                  <RefreshCw
                    size={16}
                    className={loading ? 'refresh-spinning' : ''}
                  />
                  REFRESH
                </button>
              </div>
            </div>

            {/* FILTERS */}
            <div className="schedules-toolbar">

              <div className="schedule-filter">
                <Building2 size={17} />

                <select
                  value={clinicId}
                  onChange={event => handleClinicChange(event.target.value)}
                  disabled={clinicsLoading}
                >
                  <option value="">
                    {clinicsLoading ? 'Loading clinics...' : 'All Clinics'}
                  </option>

                  {clinics.map(clinic => (
                    <option key={clinic.id} value={clinic.id}>
                      {clinic.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="schedule-filter">
                <RefreshCw size={17} />

                <select
                  value={appointmentSort}
                  onChange={event => handleAppointmentSortChange(event.target.value)}
                  disabled={loading}
                >
                  <option value="">Default Appointment Order</option>
                  <option value="name">Clinic Name (A-Z)</option>
                  <option value="name_desc">Clinic Name (Z-A)</option>
                  <option value="date_asc">Appointment Date (Oldest First)</option>
                  <option value="date_desc">Appointment Date (Newest First)</option>
                </select>
              </div>

              <div className="schedule-sort">
                <CalendarDays size={17} />

                <select
                  value={dayOfWeek}
                  onChange={event => handleDayChange(event.target.value)}
                >
                  <option value="">All Days</option>

                  {DAYS.map(day => (
                    <option value={day} key={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {clinicsError && (
              <div className="appointments-clinics-error">
                {clinicsError}
              </div>
            )}

            {/* ERROR */}
            {error && (
              <div className="schedules-error">
                <div>
                  <strong>Unable to load appointments</strong>
                  <p>{error}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    fetchAppointments(currentPage, clinicId, dayOfWeek, appointmentSort)
                  }
                >
                  Try Again
                </button>
              </div>
            )}

            {/* LOADING / EMPTY / RESULTS */}
            {loading ? (
              <div className="schedules-loading">
                <div className="schedules-spinner" />
                <h3>Loading your appointments</h3>
                <p>
                  Please wait while we retrieve your patient bookings.
                </p>
              </div>
            ) : !error && appointments.length === 0 ? (
              <div className="schedules-empty">
                <div className="schedules-empty-icon">
                  <CalendarCheck size={40} />
                </div>

                <span className="schedules-empty-eyebrow">
                  NO APPOINTMENT RECORDS
                </span>

                <h3>No Appointments Found</h3>

                <p>
                  There are no appointments matching your selected filters.
                  Try changing your clinic or day selection.
                </p>

                {clinicId || dayOfWeek || appointmentSort ? (
                  <button
                    type="button"
                    className="add-schedule-btn"
                    onClick={() => {
                      setClinicId('')
                      setDayOfWeek('')
                      setAppointmentSort('')
                      setCurrentPage(1)
                      fetchAppointments(1, '', '', '')
                    }}
                  >
                    <RefreshCw size={17} />
                    CLEAR FILTERS
                  </button>
                ) : null}
              </div>
            ) : !error && (
              <>
                {/* RESULTS HEADING */}
                <div className="schedules-results-heading">
                  <div>
                    <span>APPOINTMENT DIRECTORY</span>

                    <strong>
                      {totalItems}{' '}
                      {totalItems === 1 ? 'Appointment' : 'Appointments'}
                    </strong>
                  </div>

                  <span className="schedules-page-indicator">
                    PAGE {currentPage} OF {totalPages}
                  </span>
                </div>

                {/* APPOINTMENT CARDS */}
                <div className="schedules-grid">
                  {appointments.map(appointment => (
                    <article
                      className="schedule-card appointment-card"
                      key={appointment.id}
                    >

                      <div className="schedule-card-header">
                        <div className="schedule-card-icon">
                          <CalendarCheck size={24} />
                        </div>

                        <span className="schedule-id">
                          APPOINTMENT #{appointment.id}
                        </span>

                        <span
                          className={`appointment-status ${getStatusClass(appointment.status)}`}
                        >
                          {appointment.status || 'Unknown'}
                        </span>
                      </div>

                      <div className="appointment-card-main">

                        <span className="schedule-card-subtitle">
                          PATIENT INFORMATION
                        </span>

                        <h3>
                          {appointment.patientName || 'Unknown Patient'}
                        </h3>

                        <div className="schedule-info-row">
                          <Building2 size={16} />
                          <span>
                            {appointment.clinicName || 'Clinic not available'}
                          </span>
                        </div>

                        <div className="schedule-info-row">
                          <CalendarDays size={16} />
                          <span>
                            {formatDate(appointment.appointmentDate)}
                          </span>
                        </div>

                        <div className="schedule-info-row">
                          <Clock size={16} />
                          <span>
                            {formatTime(appointment.appointmentTime)}
                          </span>
                        </div>

                        <div className="schedule-info-row">
                          <Calendar size={16} />
                          <span>
                            {appointment.scheduleDayOfWeek || 'Day not available'}
                          </span>
                        </div>

                      </div>

                      <div className="appointment-details-strip">
                        <div>
                          <span>APPOINTMENT STATUS</span>

                          <strong>
                            {appointment.status || 'Unknown'}
                          </strong>
                        </div>

                        <div className="appointment-details-strip-icon">
                          <CalendarCheck size={19} />
                        </div>
                      </div>

                      {/* CARD ACTIONS */}
                      <div className="schedule-card-actions appointment-card-actions">

                        <button
                          type="button"
                          className="schedule-view-btn"
                          onClick={() => handleViewDetails(appointment)}
                          disabled={detailsLoading}
                        >
                          <Eye size={15} />
                          DETAILS
                        </button>

                        {appointment.isPending && (
                          <>
                            <button
                              type="button"
                              className="appointment-confirm-btn"
                              onClick={() =>
                                handleAppointmentAction(appointment, 'Confirm')
                              }
                              disabled={actionLoading !== ''}
                            >
                              <CheckCircle size={15} />
                              {actionLoading === `Confirm-${appointment.id}`
                                ? 'CONFIRMING...'
                                : 'CONFIRM'}
                            </button>

                            <button
                              type="button"
                              className="schedule-delete-btn"
                              onClick={() =>
                                handleAppointmentAction(appointment, 'Cancel')
                              }
                              disabled={actionLoading !== ''}
                            >
                              <XCircle size={15} />
                              {actionLoading === `Cancel-${appointment.id}`
                                ? 'CANCELLING...'
                                : 'CANCEL'}
                            </button>
                          </>
                        )}

                        {appointment.canBeCompleted && (
                          <button
                            type="button"
                            className="appointment-complete-btn"
                            onClick={() =>
                              handleAppointmentAction(appointment, 'Complete')
                            }
                            disabled={actionLoading !== ''}
                          >
                            <ClipboardCheck size={15} />
                            {actionLoading === `Complete-${appointment.id}`
                              ? 'COMPLETING...'
                              : 'COMPLETE'}
                          </button>
                        )}

                      </div>
                    </article>
                  ))}
                </div>

                {/* PAGINATION */}
                {totalPages > 1 && (
                  <div className="schedules-pagination">

                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1 || loading}
                    >
                      <ChevronLeft size={18} />
                      PREVIOUS
                    </button>

                    <div className="schedule-page-number">
                      <span>Page</span>
                      <strong>{currentPage}</strong>
                      <span>of</span>
                      <strong>{totalPages}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages || loading}
                    >
                      NEXT
                      <ChevronRight size={18} />
                    </button>

                  </div>
                )}
              </>
            )}

          </section>

          {/* BOTTOM NOTE */}
          <section className="schedules-bottom-note">
            <div className="schedules-bottom-note-icon">
              <HeartPulse size={21} />
            </div>

            <div>
              <h3>Keep your appointments up to date</h3>
              <p>
                Manage patient bookings and appointment statuses to keep
                your clinic schedule organized.
              </p>
            </div>

            <Link
              to="/doctor/schedules"
              className="schedules-bottom-note-link"
            >
              View Schedules
              <ChevronRight size={16} />
            </Link>
          </section>

        </div>

        {/* FOOTER */}
        <footer className="doctor-footer">
          <div className="doctor-footer-brand">
            <HeartPulse size={17} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>
          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>

      </main>

      {/* DETAILS LOADING */}
      {detailsLoading && (
        <div className="appointment-modal-overlay">
          <div className="appointment-modal-loading">
            <div className="schedules-spinner" />
            <p>Loading appointment details...</p>
          </div>
        </div>
      )}

      {/* APPOINTMENT DETAILS MODAL */}
      {selectedAppointment && (
        <div
          className="appointment-modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="appointment-details-modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="appointment-modal-close"
              onClick={() => setSelectedAppointment(null)}
              aria-label="Close details"
            >
              <X size={20} />
            </button>

            <div className="appointment-modal-heading">
              <div className="appointment-modal-icon">
                <CalendarCheck size={27} />
              </div>

              <span className="appointment-modal-eyebrow">
                APPOINTMENT DETAILS
              </span>

              <h2>Appointment #{detail.id}</h2>

              <span
                className={`appointment-status ${getStatusClass(detail.status)}`}
              >
                {detail.status || 'Unknown'}
              </span>
            </div>

            {/* PATIENT INFORMATION */}
            <div className="appointment-modal-section">
              <h3>
                <User size={18} />
                Patient Information
              </h3>

              <div className="appointment-modal-grid">
                <div className="appointment-modal-item">
                  <span>Patient Name</span>
                  <strong>{detail.patientName || 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Phone Number</span>
                  <strong>
                    {detail.patientPhoneNumber || 'Not available'}
                  </strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Gender</span>
                  <strong>{detail.patientGender || 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Age</span>
                  <strong>{detail.patientAge ?? 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Address</span>
                  <strong>{detail.patientAddress || 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Reason For Visit</span>
                  <strong>{detail.reasonForVisit || 'Not available'}</strong>
                </div>
              </div>
            </div>

            {/* CLINIC INFORMATION */}
            <div className="appointment-modal-section">
              <h3>
                <Building2 size={18} />
                Clinic Information
              </h3>

              <div className="appointment-modal-grid">
                <div className="appointment-modal-item">
                  <span>Clinic Name</span>
                  <strong>{detail.clinicName || 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Clinic Address</span>
                  <strong>{detail.clinicAddress || 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Clinic Phone</span>
                  <strong>
                    {detail.clinicPhoneNumber || 'Not available'}
                  </strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Consultation Price</span>
                  <strong>
                    {detail.consultationPrice ?? 'Not available'} EGP
                  </strong>
                </div>
              </div>
            </div>

            {/* APPOINTMENT INFORMATION */}
            <div className="appointment-modal-section">
              <h3>
                <CalendarDays size={18} />
                Appointment Information
              </h3>

              <div className="appointment-modal-grid">
                <div className="appointment-modal-item">
                  <span>Date</span>
                  <strong>{formatDate(detail.appointmentDate)}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Time</span>
                  <strong>{formatTime(detail.appointmentTime)}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Day</span>
                  <strong>
                    {detail.scheduleDayOfWeek || 'Not available'}
                  </strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Duration</span>
                  <strong>
                    {detail.appointmentDuration ?? 'Not available'} minutes
                  </strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Payment Method</span>
                  <strong>{detail.paymentMethod || 'Not available'}</strong>
                </div>

                <div className="appointment-modal-item">
                  <span>Payment Status</span>
                  <strong>{detail.paymentStatus || 'Not available'}</strong>
                </div>
              </div>
            </div>

            {detail.scheduleNotes && (
              <div className="appointment-modal-notes">
                <h3>
                  <FileText size={18} />
                  Schedule Notes
                </h3>

                <p>{detail.scheduleNotes}</p>
              </div>
            )}

            {/* MODAL ACTIONS */}
            <div className="appointment-modal-actions">

              {detail.isPending && (
                <>
                  <button
                    type="button"
                    className="appointment-confirm-btn"
                    onClick={() =>
                      handleAppointmentAction(detail, 'Confirm')
                    }
                    disabled={actionLoading !== ''}
                  >
                    <CheckCircle size={16} />
                    CONFIRM APPOINTMENT
                  </button>

                  <button
                    type="button"
                    className="schedule-delete-btn"
                    onClick={() =>
                      handleAppointmentAction(detail, 'Cancel')
                    }
                    disabled={actionLoading !== ''}
                  >
                    <XCircle size={16} />
                    CANCEL APPOINTMENT
                  </button>
                </>
              )}

              {detail.canBeCompleted && (
                <button
                  type="button"
                  className="appointment-complete-btn"
                  onClick={() =>
                    handleAppointmentAction(detail, 'Complete')
                  }
                  disabled={actionLoading !== ''}
                >
                  <ClipboardCheck size={16} />
                  COMPLETE APPOINTMENT
                </button>
              )}

              <button
                type="button"
                className="appointment-modal-close-btn"
                onClick={() => setSelectedAppointment(null)}
              >
                CLOSE
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default DoctorAppointments