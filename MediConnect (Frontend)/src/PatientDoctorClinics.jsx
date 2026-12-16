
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
  Stethoscope,
  MapPin,
  Phone,
  Clock,
  Building2,
  CalendarDays,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Wallet
} from 'lucide-react'
import './PatientDoctorClinics.css'

const API_BASE_URL = 'http://mediconnect3.runasp.net'

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound }
]

function PatientDoctorClinics() {
  const { doctorId } = useParams()
  const navigate = useNavigate()

  const [doctor, setDoctor] = useState(null)
  const [clinics, setClinics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const [expandedClinicId, setExpandedClinicId] = useState(null)
  const [schedulesByClinic, setSchedulesByClinic] = useState({})
  const [scheduleLoading, setScheduleLoading] = useState({})
  const [scheduleErrors, setScheduleErrors] = useState({})

  useEffect(() => {
    loadPageData()
  }, [doctorId])

  async function loadPageData() {
    try {
      setLoading(true)
      setError('')

      const [doctorResponse, clinicsResponse] = await Promise.all([
        fetch(`/api/Patient/BookingApi/GetDoctor/${doctorId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }),

        fetch(
          `/api/Patient/BookingApi/GetDoctorClinics/${doctorId}?currentPage=1`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: '*/*' }
          }
        )
      ])

      if (!doctorResponse.ok) {
        const message = await doctorResponse.text()
        throw new Error(message || 'Failed to load doctor information.')
      }

      if (!clinicsResponse.ok) {
        const message = await clinicsResponse.text()
        throw new Error(message || 'Failed to load doctor clinics.')
      }

      const doctorData = await doctorResponse.json()
      const clinicsData = await clinicsResponse.json()

      setDoctor(doctorData)
      setClinics(
        Array.isArray(clinicsData.clinics)
          ? clinicsData.clinics
          : []
      )
    } catch (err) {
      console.error('Doctor Clinics Error:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function loadSchedules(clinicId) {
    try {
      setScheduleLoading(previous => ({
        ...previous,
        [clinicId]: true
      }))

      setScheduleErrors(previous => ({
        ...previous,
        [clinicId]: ''
      }))

      const response = await fetch(
        `/api/Patient/BookingApi/GetClinicSchedules/${clinicId}?currentPage=1`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to load clinic schedules.')
      }

      const data = await response.json()

      setSchedulesByClinic(previous => ({
        ...previous,
        [clinicId]: Array.isArray(data.schedules) ? data.schedules : []
      }))
    } catch (err) {
      console.error('Clinic Schedules Error:', err)

      setScheduleErrors(previous => ({
        ...previous,
        [clinicId]: err.message || 'Unable to load schedules.'
      }))
    } finally {
      setScheduleLoading(previous => ({
        ...previous,
        [clinicId]: false
      }))
    }
  }

  function toggleClinic(clinicId) {
    if (expandedClinicId === clinicId) {
      setExpandedClinicId(null)
      return
    }

    setExpandedClinicId(clinicId)

    if (!Object.prototype.hasOwnProperty.call(schedulesByClinic, clinicId)) {
      loadSchedules(clinicId)
    }
  }

  function getDoctorImage(imageUrl) {
    if (!imageUrl) return ''

    if (imageUrl.startsWith('http')) {
      return imageUrl
    }

    return `${API_BASE_URL}${imageUrl}`
  }

  function formatTime(time) {
    if (!time) return 'Not specified'

    const [hours, minutes] = time.split(':')
    const date = new Date()
    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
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
      navigate('/login')
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="patient-doctor-clinics-page">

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
                  item.label === 'Booking' ? 'active' : ''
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
            <Link to="/patient/booking">Booking</Link>
            <ChevronRight size={14} />
            <span>Doctor Clinics</span>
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
          <div className="pdc-container">

            <Link
              to={`/patient/booking/doctors/${doctorId}`}
              className="pdc-back-link"
            >
              <ArrowLeft size={17} />
              BACK TO DOCTOR PROFILE
            </Link>

            {/* Loading */}
            {loading && (
              <div className="pdc-message">
                <div className="pdc-spinner"></div>
                <h3>Loading Clinics...</h3>
                <p>Please wait while we load the doctor's clinics.</p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="pdc-message pdc-error">
                <div className="pdc-message-icon">
                  <Building2 size={35} />
                </div>

                <h3>Unable to Load Clinics</h3>
                <p>{error}</p>

                <button type="button" onClick={loadPageData}>
                  <RefreshCw size={16} />
                  TRY AGAIN
                </button>
              </div>
            )}

            {!loading && !error && doctor && (
              <>
                {/* Welcome Section */}
                <section className="pdc-welcome">
                  <div className="pdc-welcome-content">
                    <span className="pdc-eyebrow">
                      MEDICONNECT BOOKING
                    </span>

                    <h1>Choose Your Clinic</h1>

                    <p>
                      Select one of the available clinics to view its working
                      schedules and choose a suitable appointment.
                    </p>

                    <div className="pdc-doctor-mini">
                      {doctor.displayImageUrl ? (
                        <img
                          src={getDoctorImage(doctor.displayImageUrl)}
                          alt={doctor.fullName}
                        />
                      ) : (
                        <div className="pdc-doctor-avatar">
                          <UserRound size={23} />
                        </div>
                      )}

                      <div>
                        <span>DOCTOR</span>
                        <strong>{doctor.fullName}</strong>
                        <small>{doctor.departmentName}</small>
                      </div>
                    </div>
                  </div>

                  <div className="pdc-welcome-icon">
                    <Building2 size={60} />
                  </div>

                  <div className="pdc-welcome-decoration"></div>
                </section>

                {/* Clinics Section */}
                <section className="pdc-clinics-section">
                  <div className="pdc-section-heading">
                    <div>
                      <span>AVAILABLE LOCATIONS</span>
                      <h2>Doctor's Clinics</h2>
                      <p>
                        Choose a clinic to explore its schedules.
                      </p>
                    </div>

                    <div className="pdc-clinics-count">
                      <Building2 size={18} />
                      {clinics.length} Clinics
                    </div>
                  </div>

                  {/* Empty Clinics */}
                  {clinics.length === 0 ? (
                    <div className="pdc-message pdc-empty">
                      <div className="pdc-message-icon">
                        <Building2 size={38} />
                      </div>

                      <h3>No Clinics Available</h3>
                      <p>
                        This doctor does not have any available clinics at the moment.
                      </p>
                    </div>
                  ) : (
                    <div className="pdc-clinics-grid">
                      {clinics.map(clinic => {
                        const isExpanded = expandedClinicId === clinic.clinicId
                        const schedules = schedulesByClinic[clinic.clinicId] || []
                        const isScheduleLoading = scheduleLoading[clinic.clinicId]
                        const scheduleError = scheduleErrors[clinic.clinicId]

                        return (
                          <article
                            className={`pdc-clinic-card ${
                              isExpanded ? 'expanded' : ''
                            }`}
                            key={clinic.clinicId}
                          >
                            {/* Clinic Header */}
                            <div className="pdc-clinic-top">
                              <div className="pdc-clinic-icon">
                                <Building2 size={23} />
                              </div>

                              <span className="pdc-clinic-id">
                                CLINIC #{clinic.clinicId}
                              </span>
                            </div>

                            <h3>{clinic.name}</h3>

                            {/* Clinic Details */}
                            <div className="pdc-clinic-details">
                              <div className="pdc-clinic-detail-item">
                                <div className="pdc-detail-icon">
                                  <MapPin size={17} />
                                </div>
                                <div>
                                  <span>Clinic Address</span>
                                  <strong>
                                    {clinic.address || 'Not available'}
                                  </strong>
                                </div>
                              </div>

                              <div className="pdc-clinic-detail-item">
                                <div className="pdc-detail-icon">
                                  <Phone size={16} />
                                </div>
                                <div>
                                  <span>Phone Number</span>
                                  <strong>
                                    {clinic.phoneNumber || 'Not available'}
                                  </strong>
                                </div>
                              </div>

                              <div className="pdc-clinic-detail-item">
                                <div className="pdc-detail-icon">
                                  <Wallet size={17} />
                                </div>
                                <div>
                                  <span>Consultation Price</span>
                                  <strong>
                                    {Number(clinic.consultationPrice || 0).toLocaleString('en-US')} EGP
                                  </strong>
                                </div>
                              </div>
                            </div>

                            {/* Schedules Toggle */}
                            <button
                              type="button"
                              className={`pdc-schedules-toggle ${
                                isExpanded ? 'active' : ''
                              }`}
                              onClick={() => toggleClinic(clinic.clinicId)}
                            >
                              <CalendarDays size={17} />

                              <span>
                                {isExpanded ? 'HIDE SCHEDULES' : 'VIEW SCHEDULES'}
                              </span>

                              {isExpanded
                                ? <ChevronUp size={18} />
                                : <ChevronDown size={18} />
                              }
                            </button>

                            {/* Expanded Schedules */}
                            {isExpanded && (
                              <div className="pdc-schedules-area">
                                <div className="pdc-schedules-title">
                                  <div className="pdc-schedules-title-icon">
                                    <Clock size={17} />
                                  </div>

                                  <div>
                                    <h4>Working Schedules</h4>
                                    <span>
                                      Available appointment times
                                    </span>
                                  </div>
                                </div>

                                {/* Schedule Loading */}
                                {isScheduleLoading && (
                                  <div className="pdc-schedule-loading">
                                    <div className="pdc-small-spinner"></div>
                                    <span>Loading schedules...</span>
                                  </div>
                                )}

                                {/* Schedule Error */}
                                {!isScheduleLoading && scheduleError && (
                                  <div className="pdc-schedule-error">
                                    <p>{scheduleError}</p>

                                    <button
                                      type="button"
                                      onClick={() => loadSchedules(clinic.clinicId)}
                                    >
                                      <RefreshCw size={14} />
                                      TRY AGAIN
                                    </button>
                                  </div>
                                )}

                                {/* No Schedules */}
                                {!isScheduleLoading &&
                                  !scheduleError &&
                                  schedules.length === 0 && (
                                    <div className="pdc-no-schedules">
                                      <CalendarDays size={24} />
                                      <p>
                                        No schedules available for this clinic.
                                      </p>
                                    </div>
                                  )}

                                {/* Schedules List */}
                                {!isScheduleLoading &&
                                  !scheduleError &&
                                  schedules.length > 0 && (
                                    <div className="pdc-schedules-list">
                                      {schedules.map(schedule => (
                                        <div
                                          className="pdc-schedule-card"
                                          key={schedule.scheduleId}
                                        >
                                          <div className="pdc-schedule-header">
                                            <div className="pdc-schedule-day">
                                              <CalendarDays size={16} />
                                              <strong>{schedule.dayOfWeek}</strong>
                                            </div>

                                            <span className="pdc-schedule-available">
                                              Available
                                            </span>
                                          </div>

                                          <div className="pdc-schedule-time">
                                            <Clock size={16} />

                                            <span>
                                              {formatTime(schedule.startTime)}
                                              {' - '}
                                              {formatTime(schedule.endTime)}
                                            </span>
                                          </div>

                                          <div className="pdc-schedule-duration">
                                            <span>APPOINTMENT DURATION</span>
                                            <strong>
                                              {schedule.appointmentDuration} Minutes
                                            </strong>
                                          </div>

                                          {schedule.notes && (
                                            <p className="pdc-schedule-notes">
                                              {schedule.notes}
                                            </p>
                                          )}

                                          <button
                                            type="button"
                                            className="pdc-book-btn"
                                            onClick={() => navigate(
                                              `/patient/booking/confirm/${schedule.scheduleId}`
                                            )}
                                          >
                                            BOOK THIS SCHEDULE
                                            <ArrowRight size={16} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                              </div>
                            )}
                          </article>
                        )
                      })}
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

export default PatientDoctorClinics
