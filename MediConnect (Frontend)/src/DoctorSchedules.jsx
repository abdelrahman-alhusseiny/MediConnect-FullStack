import { useEffect, useMemo, useState } from 'react'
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
  Plus,
  Eye,
  Trash2,
  Edit,
  ChevronLeft,
  ChevronRight,
  ChevronRight as BreadcrumbArrow,
  RefreshCw,
  HeartPulse,
  Stethoscope,
  Activity,
  ShieldCheck,
  ArrowRight,
  Clock,
  Users,
  Timer,
  CalendarCheck2,
  CalendarPlus,
  X,
  Filter,
  ClipboardList
} from 'lucide-react'
import './DoctorSchedules.css'

function DoctorSchedules() {
  const navigate = useNavigate()

  const [schedules, setSchedules] = useState([])
  const [clinics, setClinics] = useState([])
  const [loading, setLoading] = useState(true)
  const [clinicsLoading, setClinicsLoading] = useState(true)
  const [error, setError] = useState('')
  const [clinicId, setClinicId] = useState('')
  const [dayOfWeek, setDayOfWeek] = useState('')
  const [currentSort, setCurrentSort] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [deletingId, setDeletingId] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)
  const [selectedSchedule, setSelectedSchedule] = useState(null)

  const days = [
    'Saturday',
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday'
  ]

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

  // Convert API values into valid numbers.
  function getNumericValue(value) {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      typeof value === 'boolean'
    ) {
      return null
    }

    const number = Number(value)

    return Number.isFinite(number) ? number : null
  }

  // Load the complete details of one schedule.
  async function fetchScheduleDetails(scheduleId) {
    const response = await fetch(
      `/api/Doctor/ScheduleApi/GetSchedule/${scheduleId}`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: '*/*' }
      }
    )

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || 'Failed to load schedule details.')
    }

    const result = await response.json()

    // Support both direct API objects and wrapped responses.
    return result.schedule || result.data || result
  }

  async function fetchClinics() {
    try {
      setClinicsLoading(true)

      let page = 1
      let allClinics = []
      let pages = 1

      do {
        const response = await fetch(
          `/api/Doctor/ClinicApi/GetAllClinics?currentPage=${page}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: '*/*' }
          }
        )

        if (!response.ok) {
          const message = await response.text()
          throw new Error(message || 'Failed to load clinics.')
        }

        const result = await response.json()

        allClinics = [...allClinics, ...(result.clinics || [])]
        pages = Number(result.totalPages) || 1
        page += 1
      } while (page <= pages)

      setClinics(allClinics)
    } catch (err) {
      console.error('Clinics Error:', err)
    } finally {
      setClinicsLoading(false)
    }
  }

  async function fetchSchedules(
    page = currentPage,
    selectedClinicId = clinicId,
    selectedDay = dayOfWeek,
    sort = currentSort
  ) {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams()
      params.append('currentPage', page)

      if (selectedClinicId) params.append('clinicId', selectedClinicId)
      if (selectedDay) params.append('dayOfWeek', selectedDay)
      if (sort) params.append('currentSort', sort)

      const response = await fetch(
        `/api/Doctor/ScheduleApi/GetAllSchedules?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to load schedules.')
      }

      const result = await response.json()
      const listedSchedules = result.schedules || []

      /*
       * IMPORTANT:
       * GetAllSchedules may not contain all the detailed fields.
       * Fetch GetSchedule/{id} for every schedule on the current page.
       * Merge the detailed response with the original list item.
       */
      const schedulesWithDetails = await Promise.all(
        listedSchedules.map(async (schedule) => {
          try {
            const details = await fetchScheduleDetails(schedule.id)

            return {
              ...schedule,
              ...details
            }
          } catch (detailsError) {
            console.error(
              `Details Error for Schedule ${schedule.id}:`,
              detailsError
            )

            // Keep the original list data if details cannot be loaded.
            return schedule
          }
        })
      )

      setSchedules(schedulesWithDetails)
      setCurrentPage(result.currentPage || page)
      setTotalPages(result.totalPages || 0)
    } catch (err) {
      console.error('Schedules Error:', err)
      setError(err.message || 'Something went wrong while loading schedules.')
      setSchedules([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClinics()
    fetchSchedules(1, '', '', '')
  }, [])

  // Calculate statistics from the detailed schedule records.
  const statistics = useMemo(() => {
    const validSchedules = schedules || []

    const clinicKeys = new Set(
      validSchedules
        .map((schedule) => {
          if (schedule.clinicId !== null && schedule.clinicId !== undefined) {
            return `id-${schedule.clinicId}`
          }

          return schedule.clinicName?.trim().toLowerCase()
        })
        .filter(Boolean)
    )

    const activeDays = new Set(
      validSchedules
        .map((schedule) => schedule.dayOfWeek?.trim().toLowerCase())
        .filter(Boolean)
    )

    const capacities = validSchedules
      .map((schedule) => getNumericValue(schedule.maxPatientsPerDay))
      .filter((value) => value !== null && value >= 0)

    const durations = validSchedules
      .map((schedule) => getNumericValue(schedule.appointmentDuration))
      .filter((value) => value !== null && value > 0)

    const totalCapacity = capacities.reduce(
      (total, value) => total + value,
      0
    )

    const averageDuration = durations.length
      ? durations.reduce((total, value) => total + value, 0) /
        durations.length
      : null

    return {
      total: validSchedules.length,
      clinics: clinicKeys.size,
      days: activeDays.size,
      capacity: capacities.length ? totalCapacity : null,
      averageDuration
    }
  }, [schedules])

  function handleClinicChange(value) {
    setClinicId(value)
    setCurrentPage(1)
    fetchSchedules(1, value, dayOfWeek, currentSort)
  }

  function handleDayChange(value) {
    setDayOfWeek(value)
    setCurrentPage(1)
    fetchSchedules(1, clinicId, value, currentSort)
  }

  function handleSortChange(value) {
    setCurrentSort(value)
    setCurrentPage(1)
    fetchSchedules(1, clinicId, dayOfWeek, value)
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages || loading) return

    setCurrentPage(page)
    fetchSchedules(page, clinicId, dayOfWeek, currentSort)
  }

  async function handleDelete(schedule) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the schedule for "${schedule.clinicName || 'this clinic'}" on ${schedule.dayOfWeek || 'this day'}?`
    )

    if (!confirmed) return

    try {
      setDeletingId(schedule.id)

      const response = await fetch(
        `/api/Doctor/ScheduleApi/DeleteSchedule/${schedule.id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to delete schedule.')
      }

      alert('Schedule deleted successfully!')

      if (selectedSchedule?.id === schedule.id) {
        setSelectedSchedule(null)
      }

      const targetPage =
        schedules.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage

      setCurrentPage(targetPage)
      await fetchSchedules(targetPage, clinicId, dayOfWeek, currentSort)
    } catch (err) {
      console.error('Delete Schedule Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleViewDetails(scheduleId) {
    try {
      const details = await fetchScheduleDetails(scheduleId)

      setSelectedSchedule(details)
    } catch (err) {
      console.error('Schedule Details Error:', err)
      alert(err.message || 'Unable to load schedule details.')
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
        const message = await response.text()
        throw new Error(message || 'Logout failed.')
      }

      sessionStorage.removeItem('userRole')
      alert('Logged out successfully!')
      navigate('/login')
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  function formatTime(time) {
    if (!time) return 'Not available'

    const value = String(time)
    const [hours, minutes] = value.split(':')
    const parsedHours = Number(hours)

    if (!Number.isFinite(parsedHours) || !minutes) return value

    const suffix = parsedHours >= 12 ? 'PM' : 'AM'
    const formattedHours = parsedHours % 12 || 12

    return `${formattedHours}:${minutes.slice(0, 2)} ${suffix}`
  }

  function formatDate(date) {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) return 'Not available'

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  function formatNumber(value) {
    if (value === null || value === undefined || !Number.isFinite(value)) {
      return '—'
    }

    return Number.isInteger(value) ? value : value.toFixed(1)
  }

  function formatDuration(value) {
    const duration = getNumericValue(value)

    return duration !== null && duration > 0
      ? `${formatNumber(duration)} min`
      : 'Not available'
  }

  return (
    <div className="doctor-schedules-page">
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
          {doctorLinks.map((item) => {
            const Icon = item.icon
            const isActive = item.path === '/doctor/schedules'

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
        <div className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Workspace</Link>
            <BreadcrumbArrow size={13} />
            <span>Schedules</span>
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
                SCHEDULE MANAGEMENT
              </div>

              <h1>
                Manage Your <span>Schedules</span>
              </h1>

              <p>
                Organize your weekly availability, manage clinic working
                hours, and keep your appointment slots clear and up to date.
              </p>

              <div className="schedules-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your weekly availability in one organized workspace.
                </span>
              </div>
            </div>

            <div className="schedules-welcome-visual">
              <div className="schedules-visual-circle circle-one" />
              <div className="schedules-visual-circle circle-two" />

              <div className="schedules-visual-card">
                <div className="schedules-visual-icon">
                  <CalendarDays size={43} strokeWidth={1.7} />
                </div>

                <div className="schedules-visual-line line-one" />
                <div className="schedules-visual-line line-two" />

                <div className="schedules-visual-badge">
                  <Clock size={15} />
                  Weekly Schedules
                </div>
              </div>
            </div>
          </section>

          {/* SIX LIVE STATISTICS */}
          <section className="schedules-stats">
            <div className="schedule-stat-card">
              <div className="schedule-stat-icon">
                <CalendarDays size={23} />
              </div>
              <div className="schedule-stat-info">
                <span>TOTAL SCHEDULES</span>
                <h3>{loading ? '...' : statistics.total}</h3>
                <small>Schedules on this page</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon secondary">
                <Building2 size={23} />
              </div>
              <div className="schedule-stat-info">
                <span>CLINICS COVERED</span>
                <h3>{loading ? '...' : statistics.clinics}</h3>
                <small>Clinics represented on this page</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon third">
                <CalendarCheck2 size={23} />
              </div>
              <div className="schedule-stat-info">
                <span>ACTIVE DAYS</span>
                <h3>{loading ? '...' : statistics.days}</h3>
                <small>Different scheduled weekdays</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon fourth">
                <Users size={23} />
              </div>
              <div className="schedule-stat-info">
                <span>DAILY PATIENT CAPACITY</span>
                <h3>
                  {loading
                    ? '...'
                    : statistics.capacity === null
                      ? '—'
                      : formatNumber(statistics.capacity)}
                </h3>
                <small>Combined capacity of listed schedules</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon fifth">
                <Timer size={23} />
              </div>
              <div className="schedule-stat-info">
                <span>AVG. APPOINTMENT</span>
                <h3>
                  {loading
                    ? '...'
                    : statistics.averageDuration === null
                      ? '—'
                      : `${formatNumber(statistics.averageDuration)} min`}
                </h3>
                <small>Average appointment duration</small>
              </div>
            </div>

            <div className="schedule-stat-card">
              <div className="schedule-stat-icon sixth">
                <CalendarPlus size={23} />
              </div>
              <div className="schedule-stat-info">
                <span>CURRENT PAGE</span>
                <h3>
                  {loading ? '...' : `${currentPage} / ${totalPages || 1}`}
                </h3>
                <small>Page position in schedule results</small>
              </div>
            </div>
          </section>

          {/* SCHEDULE MANAGEMENT */}
          <section className="schedules-content">
            <div className="schedules-section-heading">
              <div>
                <span className="schedules-section-eyebrow">
                  WEEKLY AVAILABILITY
                </span>
                <h2>My Schedules</h2>
                <p>
                  View, filter, and manage your working hours across clinics.
                </p>
              </div>

              <div className="schedules-heading-actions">
                <button
                  type="button"
                  className="refresh-schedules-btn"
                  onClick={() =>
                    fetchSchedules(currentPage, clinicId, dayOfWeek, currentSort)
                  }
                  disabled={loading}
                >
                  <RefreshCw
                    size={16}
                    className={loading ? 'refresh-spinning' : ''}
                  />
                  REFRESH
                </button>

                <Link
                  to="/doctor/schedules/create"
                  className="add-schedule-btn"
                >
                  <Plus size={17} />
                  ADD NEW SCHEDULE
                </Link>
              </div>
            </div>

            {/* FILTERS & SORT */}
            <div className="schedules-toolbar">
              <div className="schedule-filter">
                <Building2 size={17} />
                <select
                  value={clinicId}
                  onChange={(e) => handleClinicChange(e.target.value)}
                  disabled={clinicsLoading}
                >
                  <option value="">
                    {clinicsLoading ? 'Loading clinics...' : 'All Clinics'}
                  </option>
                  {clinics.map((clinic) => (
                    <option key={clinic.id} value={clinic.id}>
                      {clinic.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="schedule-filter">
                <CalendarDays size={17} />
                <select
                  value={dayOfWeek}
                  onChange={(e) => handleDayChange(e.target.value)}
                >
                  <option value="">All Days</option>
                  {days.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <div className="schedule-sort">
                <Filter size={17} />
                <select
                  value={currentSort}
                  onChange={(e) => handleSortChange(e.target.value)}
                >
                  <option value="">Default Sorting</option>
                  <option value="day">Day</option>
                  <option value="created">Newest First</option>
                </select>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="schedules-error">
                <div>
                  <strong>Unable to load schedules</strong>
                  <p>{error}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    fetchSchedules(currentPage, clinicId, dayOfWeek, currentSort)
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
                <h3>Loading your schedules</h3>
                <p>Please wait while we retrieve your weekly availability.</p>
              </div>
            ) : !error && schedules.length === 0 ? (
              <div className="schedules-empty">
                <div className="schedules-empty-icon">
                  <CalendarDays size={40} />
                </div>

                <span className="schedules-empty-eyebrow">
                  NO SCHEDULE RECORDS
                </span>

                <h3>No Schedules Found</h3>

                <p>
                  {clinicId || dayOfWeek
                    ? 'No schedules match the selected filters. Try changing your clinic or day selection.'
                    : "You haven't added any schedules yet. Start by creating your first weekly schedule."}
                </p>

                {clinicId || dayOfWeek ? (
                  <button
                    type="button"
                    className="add-schedule-btn"
                    onClick={() => {
                      setClinicId('')
                      setDayOfWeek('')
                      setCurrentSort('')
                      setCurrentPage(1)
                      fetchSchedules(1, '', '', '')
                    }}
                  >
                    <RefreshCw size={17} />
                    CLEAR FILTERS
                  </button>
                ) : (
                  <Link
                    to="/doctor/schedules/create"
                    className="add-schedule-btn"
                  >
                    <Plus size={18} />
                    CREATE YOUR FIRST SCHEDULE
                  </Link>
                )}
              </div>
            ) : !error && (
              <>
                <div className="schedules-results-heading">
                  <div>
                    <span>SCHEDULE DIRECTORY</span>
                    <strong>
                      {schedules.length}{' '}
                      {schedules.length === 1 ? 'Schedule' : 'Schedules'}
                    </strong>
                  </div>

                  <span className="schedules-page-indicator">
                    PAGE {currentPage}{totalPages > 0 ? ` OF ${totalPages}` : ''}
                  </span>
                </div>

                {/* SCHEDULE CARDS */}
                <div className="schedules-grid">
                  {schedules.map((schedule) => (
                    <article className="schedule-card" key={schedule.id}>
                      <div className="schedule-card-header">
                        <div className="schedule-card-icon">
                          <CalendarDays size={24} />
                        </div>
                        <span className="schedule-id">
                          SCHEDULE #{schedule.id}
                        </span>
                      </div>

                      <div className="schedule-card-main">
                        <span className="schedule-card-subtitle">
                          WEEKLY AVAILABILITY
                        </span>

                        <h3>{schedule.clinicName || 'Clinic not available'}</h3>

                        <div className="schedule-info-row">
                          <CalendarCheck2 size={16} />
                          <span>{schedule.dayOfWeek || 'Day not available'}</span>
                        </div>

                        <div className="schedule-info-row">
                          <Clock size={16} />
                          <span>
                            {formatTime(schedule.startTime)} – {formatTime(schedule.endTime)}
                          </span>
                        </div>

                        <div className="schedule-info-row">
                          <Users size={16} />
                          <span>
                            {getNumericValue(schedule.maxPatientsPerDay) ?? '—'} patients per day
                          </span>
                        </div>
                      </div>

                      <div className="schedule-details-strip">
                        <div>
                          <span>APPOINTMENT DURATION</span>
                          <strong>
                            {getNumericValue(schedule.appointmentDuration) !== null &&
                            getNumericValue(schedule.appointmentDuration) > 0
                              ? formatNumber(
                                  getNumericValue(schedule.appointmentDuration)
                                )
                              : '—'}
                            <small> min</small>
                          </strong>
                        </div>

                        <div className="schedule-duration-icon">
                          <Timer size={19} />
                        </div>
                      </div>

                      <div className="schedule-card-actions">
                        <button
                          type="button"
                          className="schedule-view-btn"
                          onClick={() => handleViewDetails(schedule.id)}
                        >
                          <Eye size={15} />
                          DETAILS
                        </button>

                        <button
                          type="button"
                          className="schedule-edit-btn"
                          onClick={() =>
                            navigate(`/doctor/schedules/edit/${schedule.id}`)
                          }
                        >
                          <Edit size={15} />
                          EDIT
                        </button>

                        <button
                          type="button"
                          className="schedule-delete-btn"
                          onClick={() => handleDelete(schedule)}
                          disabled={deletingId === schedule.id}
                        >
                          <Trash2 size={15} />
                          {deletingId === schedule.id ? 'DELETING' : 'DELETE'}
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
              <h3>Keep your weekly availability up to date</h3>
              <p>
                Maintain accurate clinic hours and appointment durations to
                help organize your patient bookings.
              </p>
            </div>

            <Link
              to="/doctor/schedules/create"
              className="schedules-bottom-note-link"
            >
              Add Schedule
              <ArrowRight size={16} />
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

      {/* SCHEDULE DETAILS MODAL */}
      {selectedSchedule && (
        <div
          className="schedule-modal-overlay"
          onClick={() => setSelectedSchedule(null)}
        >
          <div
            className="schedule-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="schedule-modal-close"
              onClick={() => setSelectedSchedule(null)}
              aria-label="Close details"
            >
              <X size={19} />
            </button>

            <div className="schedule-modal-header">
              <div className="schedule-modal-icon">
                <CalendarDays size={28} />
              </div>

              <div>
                <span className="schedule-modal-eyebrow">
                  SCHEDULE INFORMATION
                </span>
                <h2>{selectedSchedule.clinicName || 'Schedule Details'}</h2>
              </div>
            </div>

            <div className="schedule-modal-divider" />

            <div className="schedule-modal-info">
              <div>
                <Building2 size={19} />
                <div>
                  <small>CLINIC</small>
                  <span>
                    {selectedSchedule.clinicName || 'Not available'}
                  </span>
                </div>
              </div>

              <div>
                <CalendarCheck2 size={19} />
                <div>
                  <small>DAY OF WEEK</small>
                  <span>{selectedSchedule.dayOfWeek || 'Not available'}</span>
                </div>
              </div>

              <div>
                <Clock size={19} />
                <div>
                  <small>WORKING HOURS</small>
                  <span>
                    {formatTime(selectedSchedule.startTime)} – {formatTime(selectedSchedule.endTime)}
                  </span>
                </div>
              </div>

              <div>
                <Users size={19} />
                <div>
                  <small>MAXIMUM PATIENTS PER DAY</small>
                  <span>
                    {getNumericValue(selectedSchedule.maxPatientsPerDay) ?? 'Not available'}
                  </span>
                </div>
              </div>

              <div>
                <Timer size={19} />
                <div>
                  <small>APPOINTMENT DURATION</small>
                  <span>
                    {formatDuration(selectedSchedule.appointmentDuration)}
                  </span>
                </div>
              </div>

              <div>
                <ClipboardList size={19} />
                <div>
                  <small>NOTES</small>
                  <span>{selectedSchedule.notes || 'No notes available'}</span>
                </div>
              </div>
            </div>

            <div className="schedule-modal-date">
              <CalendarDays size={15} />
              Created on {formatDate(selectedSchedule.createdAt)}
            </div>

            <div className="schedule-modal-actions">
              <button
                type="button"
                className="schedule-modal-edit"
                onClick={() =>
                  navigate(`/doctor/schedules/edit/${selectedSchedule.id}`)
                }
              >
                <Edit size={16} />
                EDIT SCHEDULE
              </button>

              <button
                type="button"
                className="schedule-modal-close-action"
                onClick={() => setSelectedSchedule(null)}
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

export default DoctorSchedules