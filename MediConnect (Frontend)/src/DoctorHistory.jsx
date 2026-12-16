import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  Calendar,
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
  X,
  HeartPulse,
  Activity,
  ShieldCheck,
  FileClock,
  CheckCircle,
  XCircle,
  Users,
  Timer,
  Stethoscope,
  MapPin,
  Phone,
  DollarSign,
  CreditCard,
  FileText
} from 'lucide-react'
import './DoctorHistory.css'

const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
]

function DoctorHistory() {
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [allHistoryAppointments, setAllHistoryAppointments] = useState([])
  const [clinics, setClinics] = useState([])

  const [loading, setLoading] = useState(true)
  const [clinicsLoading, setClinicsLoading] = useState(true)
  const [error, setError] = useState('')
  const [clinicsError, setClinicsError] = useState('')

  const [selectedClinic, setSelectedClinic] = useState('')
  const [selectedDay, setSelectedDay] = useState('')
  const [currentSort, setCurrentSort] = useState('date_desc')

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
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

      const firstResponse = await fetch(
        `/api/Doctor/ClinicApi/GetAllClinics?currentPage=1`,
        {
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!firstResponse.ok) {
        throw new Error(
          await firstResponse.text() || 'Failed to load clinics.'
        )
      }

      const firstData = await firstResponse.json()
      const allClinics = [...(firstData.clinics || [])]
      const pages = Number(firstData.totalPages) || 1

      for (let page = 2; page <= pages; page += 1) {
        const response = await fetch(
          `/api/Doctor/ClinicApi/GetAllClinics?currentPage=${page}`,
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
        allClinics.push(...(data.clinics || []))
      }

      setClinics(allClinics)
    } catch (err) {
      console.error('Clinics Error:', err)
      setClinicsError(err.message || 'Failed to load clinics.')
      setClinics([])
    } finally {
      setClinicsLoading(false)
    }
  }

  function buildHistoryParams(page, clinicId, day, sort) {
    const params = new URLSearchParams()
    params.append('currentPage', String(page))

    if (clinicId) {
      params.append('clinicId', clinicId)
    }

    if (day) {
      params.append('dayOfWeek', day)
    }

    if (sort) {
      params.append('currentSort', sort)
    }

    return params
  }

  async function requestHistoryPage(page, clinicId, day, sort) {
    const params = buildHistoryParams(page, clinicId, day, sort)

    const response = await fetch(
      `/api/Doctor/HistoryApi/GetAllAppointments?${params}`,
      {
        credentials: 'include',
        headers: { Accept: '*/*' }
      }
    )

    if (!response.ok) {
      throw new Error(
        await response.text() || 'Failed to load appointment history.'
      )
    }

    const data = await response.json()

    if (data.success === false) {
      throw new Error(data.message || 'Failed to load appointment history.')
    }

    return data
  }

  async function fetchHistory(
    page = currentPage,
    clinicId = selectedClinic,
    day = selectedDay,
    sort = currentSort
  ) {
    try {
      setLoading(true)
      setError('')

      // Load the requested page for the history cards.
      const selectedPageData = await requestHistoryPage(
        page,
        clinicId,
        day,
        sort
      )

      const pageAppointments = selectedPageData.appointments || []
      const pages = Math.max(1, Number(selectedPageData.totalPages) || 1)

      setAppointments(pageAppointments)
      setCurrentPage(Number(selectedPageData.currentPage) || page)
      setTotalPages(pages)
      setTotalItems(Number(selectedPageData.totalItems) || 0)

      // Load every matching page to calculate accurate overall statistics.
      const allRecords = []

      for (let pageNumber = 1; pageNumber <= pages; pageNumber += 1) {
        let pageData

        if (pageNumber === page) {
          pageData = selectedPageData
        } else {
          pageData = await requestHistoryPage(
            pageNumber,
            clinicId,
            day,
            sort
          )
        }

        allRecords.push(...(pageData.appointments || []))
      }

      setAllHistoryAppointments(allRecords)
    } catch (err) {
      console.error('History Error:', err)
      setError(
        err.message ||
        'Something went wrong while loading appointment history.'
      )
      setAppointments([])
      setAllHistoryAppointments([])
      setTotalItems(0)
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory(1, '', '', 'date_desc')
    fetchClinics()
  }, [])

  function handleClinicChange(value) {
    setSelectedClinic(value)
    setCurrentPage(1)
    fetchHistory(1, value, selectedDay, currentSort)
  }

  function handleDayChange(value) {
    setSelectedDay(value)
    setCurrentPage(1)
    fetchHistory(1, selectedClinic, value, currentSort)
  }

  function handleSortChange(value) {
    setCurrentSort(value)
    setCurrentPage(1)
    fetchHistory(1, selectedClinic, selectedDay, value)
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages || loading) return

    setCurrentPage(page)
    fetchHistory(page, selectedClinic, selectedDay, currentSort)
  }

  function handleResetFilters() {
    setSelectedClinic('')
    setSelectedDay('')
    setCurrentSort('date_desc')
    setCurrentPage(1)
    fetchHistory(1, '', '', 'date_desc')
  }

  async function handleViewDetails(id) {
    try {
      setDetailsLoading(true)
      setDetailsError('')
      setSelectedAppointment(null)

      const response = await fetch(
        `/api/Doctor/HistoryApi/GetAppointment/${id}`,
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
      console.error('History Details Error:', err)
      setDetailsError(err.message || 'Failed to load appointment details.')
    } finally {
      setDetailsLoading(false)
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

    if (Number.isNaN(parsed.getTime())) {
      return 'Not available'
    }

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

    return `status-${String(status).toLowerCase().replace(/\s+/g, '-')}`
  }

  function getUniquePatientCount(records) {
    const patients = new Set()

    records.forEach(item => {
      const patientKey =
        item.patientId ??
        item.patientName

      if (patientKey !== null && patientKey !== undefined && patientKey !== '') {
        patients.add(String(patientKey).trim().toLowerCase())
      }
    })

    return patients.size
  }

  const completedCount = allHistoryAppointments.filter(
    appointment =>
      String(appointment.status || '').toLowerCase() === 'completed'
  ).length

  const cancelledCount = allHistoryAppointments.filter(
    appointment =>
      String(appointment.status || '').toLowerCase() === 'cancelled'
  ).length

  const historyCount = allHistoryAppointments.length

  const completionRate = historyCount
    ? ((completedCount / historyCount) * 100).toFixed(2)
    : '0.00'

  const cancellationRate = historyCount
    ? ((cancelledCount / historyCount) * 100).toFixed(2)
    : '0.00'

  const uniquePatients = getUniquePatientCount(allHistoryAppointments)

  const detail = selectedAppointment || {}

  return (
    <div className="doctor-history-page">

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
          {doctorLinks.map(item => {
            const Icon = item.icon
            const isActive = item.path === '/doctor/history'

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
            <span>History</span>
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
                APPOINTMENT RECORDS
              </div>

              <h1>
                Your Appointment <span>History</span>
              </h1>

              <p>
                Review your previous patient appointments, track completed
                visits, and keep a clear record of your clinic activity.
              </p>

              <div className="schedules-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  All your appointment history in one organized workspace.
                </span>
              </div>
            </div>

            <div className="schedules-welcome-visual">
              <div className="schedules-visual-circle circle-one" />
              <div className="schedules-visual-circle circle-two" />

              <div className="schedules-visual-card">
                <div className="schedules-visual-icon">
                  <FileClock size={43} strokeWidth={1.7} />
                </div>

                <div className="schedules-visual-line line-one" />
                <div className="schedules-visual-line line-two" />

                <div className="schedules-visual-badge">
                  <History size={15} />
                  Patient Records
                </div>
              </div>
            </div>
          </section>

          {/* SIX STATISTICS */}
          <section className="schedules-stats">

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon">
                <History size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>TOTAL HISTORY RECORDS</span>
                <h3>{loading ? '...' : totalItems}</h3>
                <small>All matching appointment records</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon secondary">
                <CheckCircle size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>COMPLETED APPOINTMENTS</span>
                <h3>{loading ? '...' : completedCount}</h3>
                <small>Completed records across all pages</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon third">
                <XCircle size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>CANCELLED APPOINTMENTS</span>
                <h3>{loading ? '...' : cancelledCount}</h3>
                <small>Cancelled records across all pages</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon fourth">
                <Activity size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>COMPLETION RATE</span>
                <h3>{loading ? '...' : `${completionRate}%`}</h3>
                <small>Completed records / all history records</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon fifth">
                <Timer size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>CANCELLATION RATE</span>
                <h3>{loading ? '...' : `${cancellationRate}%`}</h3>
                <small>Cancelled records / all history records</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon sixth">
                <Users size={23} />
              </div>

              <div className="schedule-stat-info">
                <span>UNIQUE PATIENTS</span>
                <h3>{loading ? '...' : uniquePatients}</h3>
                <small>Distinct patients across all pages</small>
              </div>
            </div>

          </section>

          {/* HISTORY MANAGEMENT */}
          <section className="schedules-content">

            <div className="schedules-section-heading">
              <div>
                <span className="schedules-section-eyebrow">
                  PATIENT RECORDS
                </span>

                <h2>Appointment History</h2>

                <p>
                  Browse, filter, and review your previous appointments.
                </p>
              </div>

              <div className="schedules-heading-actions">
                <button
                  type="button"
                  className="refresh-schedules-btn"
                  onClick={() => {
                    fetchHistory(currentPage, selectedClinic, selectedDay, currentSort)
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
                  value={selectedClinic}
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
                <CalendarDays size={17} />

                <select
                  value={selectedDay}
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

              <div className="schedule-sort">
                <RefreshCw size={17} />

                <select
                  value={currentSort}
                  onChange={event => handleSortChange(event.target.value)}
                >
                  <option value="date_desc">Newest First</option>
                  <option value="date">Oldest First</option>
                  <option value="name">Patient Name (A-Z)</option>
                  <option value="name_desc">Patient Name (Z-A)</option>
                </select>
              </div>

            </div>

            <div className="history-filter-actions">
              <button
                type="button"
                className="history-reset-btn"
                onClick={handleResetFilters}
                disabled={
                  loading ||
                  (!selectedClinic && !selectedDay && currentSort === 'date_desc')
                }
              >
                <X size={15} />
                RESET FILTERS
              </button>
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
                  <strong>Unable to load appointment history</strong>
                  <p>{error}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    fetchHistory(currentPage, selectedClinic, selectedDay, currentSort)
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
                <h3>Loading your appointment history</h3>
                <p>
                  Please wait while we retrieve your patient records.
                </p>
              </div>
            ) : !error && appointments.length === 0 ? (
              <div className="schedules-empty">
                <div className="schedules-empty-icon">
                  <FileClock size={40} />
                </div>

                <span className="schedules-empty-eyebrow">
                  NO HISTORY RECORDS
                </span>

                <h3>No Appointment History Found</h3>

                <p>
                  There are no appointment records matching your selected
                  filters. Try changing your clinic or day selection.
                </p>

                {selectedClinic || selectedDay || currentSort !== 'date_desc' ? (
                  <button
                    type="button"
                    className="add-schedule-btn"
                    onClick={handleResetFilters}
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
                      {appointments.length}{' '}
                      {appointments.length === 1
                        ? 'Record'
                        : 'Records'}
                    </strong>
                  </div>

                  <span className="schedules-page-indicator">
                    PAGE {currentPage} OF {totalPages}
                  </span>
                </div>

                {/* HISTORY CARDS */}
                <div className="schedules-grid">
                  {appointments.map(appointment => (
                    <article
                      className="schedule-card history-card"
                      key={appointment.id}
                    >

                      <div className="schedule-card-header">
                        <div className="schedule-card-icon">
                          <FileClock size={24} />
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
                          <History size={19} />
                        </div>
                      </div>

                      <div className="schedule-card-actions history-card-actions">
                        <button
                          type="button"
                          className="schedule-view-btn"
                          onClick={() => handleViewDetails(appointment.id)}
                          disabled={detailsLoading}
                        >
                          <Eye size={15} />
                          VIEW DETAILS
                        </button>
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
              <h3>Your appointment records are always within reach</h3>
              <p>
                Review previous visits and keep track of your patient
                appointment history across all your clinics.
              </p>
            </div>

            <Link
              to="/doctor/appointments"
              className="schedules-bottom-note-link"
            >
              View Appointments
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

      {/* DETAILS ERROR */}
      {detailsError && !detailsLoading && (
        <div
          className="appointment-modal-overlay"
          onClick={() => setDetailsError('')}
        >
          <div
            className="appointment-details-modal history-details-error-modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="appointment-modal-close"
              onClick={() => setDetailsError('')}
              aria-label="Close error"
            >
              <X size={20} />
            </button>

            <div className="history-details-error-content">
              <XCircle size={38} />
              <h3>Unable to Load Details</h3>
              <p>{detailsError}</p>

              <button
                type="button"
                className="appointment-modal-close-btn"
                onClick={() => setDetailsError('')}
              >
                CLOSE
              </button>
            </div>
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
                <FileClock size={27} />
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
                  <span>Created At</span>
                  <strong>{formatDate(detail.createdAt)}</strong>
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

            <div className="appointment-modal-actions">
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

export default DoctorHistory