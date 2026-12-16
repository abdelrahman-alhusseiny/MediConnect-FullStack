import { useEffect, useState } from 'react'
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
  HeartPulse,
  ChevronRight,
  Stethoscope,
  Activity,
  ShieldCheck,
  MapPin,
  Clock,
  FileText,
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import './CreateSchedule.css'

function CreateSchedule() {
  const navigate = useNavigate()

  const [clinics, setClinics] = useState([])
  const [loadingClinics, setLoadingClinics] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    clinicId: '',
    dayOfWeek: '',
    startTime: '',
    endTime: '',
    appointmentDuration: '30',
    notes: ''
  })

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

  // Load all doctor's clinics
  useEffect(() => {
    const fetchClinics = async () => {
      try {
        let allClinics = []
        let page = 1
        let totalPages = 1

        do {
          const response = await fetch(
            `/api/Doctor/ClinicApi/GetAllClinics?currentPage=${page}`,
            {
              credentials: 'include'
            }
          )

          if (!response.ok) {
            throw new Error('Failed to load clinics.')
          }

          const result = await response.json()

          allClinics = [...allClinics, ...(result.clinics || [])]
          totalPages = result.totalPages || 1
          page++
        } while (page <= totalPages)

        setClinics(allClinics)
      } catch (err) {
        setError(err.message || 'Unable to load your clinics.')
      } finally {
        setLoadingClinics(false)
      }
    }

    fetchClinics()
  }, [])

  // Handle inputs
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))

    if (error) setError('')
    if (success) setSuccess('')
  }

  // Convert time to HH:mm:ss
  const formatTimeForApi = (time) => {
    if (!time) return ''

    return time.length === 5 ? `${time}:00` : time
  }

  // Submit schedule
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (
      !formData.clinicId ||
      !formData.dayOfWeek ||
      !formData.startTime ||
      !formData.endTime ||
      !formData.appointmentDuration
    ) {
      setError('Please fill in all required fields.')
      return
    }

    if (formData.startTime >= formData.endTime) {
      setError('End time must be later than start time.')
      return
    }

    if (Number(formData.appointmentDuration) <= 0) {
      setError('Appointment duration must be greater than zero.')
      return
    }

    try {
      setSubmitting(true)

      const data = new FormData()

      data.append('ClinicId', formData.clinicId)
      data.append('DayOfWeek', formData.dayOfWeek)
      data.append('StartTime', formatTimeForApi(formData.startTime))
      data.append('EndTime', formatTimeForApi(formData.endTime))
      data.append(
        'AppointmentDuration',
        Number(formData.appointmentDuration)
      )
      data.append('Notes', formData.notes)

      const response = await fetch(
        `/api/Doctor/ScheduleApi/CreateSchedule`,
        {
          method: 'POST',
          credentials: 'include',
          body: data
        }
      )

      if (!response.ok) {
        let message = 'Failed to create schedule.'

        try {
          const result = await response.json()

          if (result.errors) {
            message = Object.values(result.errors)
              .flat()
              .join(' ')
          } else if (result.message) {
            message = result.message
          } else if (result.title) {
            message = result.title
          }
        } catch {
          // Keep the default error message
        }

        throw new Error(message)
      }

      setSuccess('Schedule created successfully!')

      setTimeout(() => {
        navigate('/doctor/schedules')
      }, 1000)

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true)

      await fetch('/api/Identity/AccountApi/Logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      sessionStorage.removeItem('userRole')
      navigate('/login')
    }
  }

  return (
    <div className="create-schedule-page">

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

        {/* TOPBAR */}
        <div className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <Link to="/doctor/schedules">Schedules</Link>
            <ChevronRight size={13} />
            <span>Create Schedule</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>
            <div className="doctor-topbar-avatar">
              <Stethoscope size={18} />
            </div>
          </div>
        </div>

        <div className="doctor-content">

          {/* PAGE WELCOME */}
          <section className="create-schedule-welcome">
            <div className="create-schedule-welcome-content">
              <div className="create-schedule-eyebrow">
                <Activity size={13} />
                SCHEDULE MANAGEMENT
              </div>

              <h1>
                Create Your <span>Schedule</span>
              </h1>

              <p>
                Set your clinic working hours and appointment availability.
                Choose the clinic, select your working day, and define the
                time slots available for your patients.
              </p>

              <div className="create-schedule-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your schedule will be added to your professional availability.
                </span>
              </div>
            </div>

            <div className="create-schedule-welcome-visual">
              <div className="create-schedule-visual-circle circle-one" />
              <div className="create-schedule-visual-circle circle-two" />

              <div className="create-schedule-visual-card">
                <div className="create-schedule-visual-icon">
                  <CalendarDays size={42} strokeWidth={1.7} />
                </div>

                <div className="create-schedule-visual-line line-one" />
                <div className="create-schedule-visual-line line-two" />

                <div className="create-schedule-visual-badge">
                  <CheckCircle2 size={15} />
                  New Schedule
                </div>
              </div>
            </div>
          </section>

          {/* FORM SECTION */}
          <section className="create-schedule-section">

            <div className="create-schedule-section-heading">
              <div>
                <span className="create-schedule-section-eyebrow">
                  SET YOUR AVAILABILITY
                </span>

                <h2>Schedule Information</h2>

                <p>
                  Enter the details of your clinic working schedule accurately.
                </p>
              </div>

              <div className="create-schedule-record-badge">
                <CalendarDays size={16} />
                <span>NEW SCHEDULE</span>
              </div>
            </div>

            <form className="create-schedule-form" onSubmit={handleSubmit}>

              <div className="create-schedule-form-intro">
                <div className="create-schedule-form-intro-icon">
                  <Clock size={21} />
                </div>

                <div>
                  <h3>Working Schedule Details</h3>
                  <p>
                    Complete the required fields to create your availability.
                  </p>
                </div>
              </div>

              <div className="create-schedule-fields">

                {/* Clinic */}
                <div className="schedule-field">
                  <label htmlFor="clinicId">
                    Select Clinic <span>*</span>
                  </label>

                  <div className="schedule-input-wrapper">
                    <Building2 size={17} />

                    <select
                      id="clinicId"
                      name="clinicId"
                      value={formData.clinicId}
                      onChange={handleChange}
                      disabled={loadingClinics || clinics.length === 0}
                      required
                    >
                      <option value="">
                        {loadingClinics
                          ? 'Loading clinics...'
                          : clinics.length === 0
                            ? 'No clinics available'
                            : 'Choose a clinic'}
                      </option>

                      {clinics.map((clinic) => (
                        <option key={clinic.id} value={clinic.id}>
                          {clinic.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {!loadingClinics && clinics.length === 0 && (
                    <small className="schedule-field-hint">
                      You need to create a clinic before adding a schedule.
                      <Link to="/doctor/clinics/create"> Create Clinic</Link>
                    </small>
                  )}
                </div>

                {/* Day */}
                <div className="schedule-field">
                  <label htmlFor="dayOfWeek">
                    Day of Week <span>*</span>
                  </label>

                  <div className="schedule-input-wrapper">
                    <CalendarDays size={17} />

                    <select
                      id="dayOfWeek"
                      name="dayOfWeek"
                      value={formData.dayOfWeek}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose a day</option>

                      {days.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Working Hours Heading */}
                <div className="schedule-fields-section-title">
                  <Clock size={18} />
                  <span>Working Hours</span>
                </div>

                {/* Start Time */}
                <div className="schedule-field">
                  <label htmlFor="startTime">
                    Start Time <span>*</span>
                  </label>

                  <div className="schedule-input-wrapper">
                    <Clock size={17} />

                    <input
                      type="time"
                      id="startTime"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* End Time */}
                <div className="schedule-field">
                  <label htmlFor="endTime">
                    End Time <span>*</span>
                  </label>

                  <div className="schedule-input-wrapper">
                    <Clock size={17} />

                    <input
                      type="time"
                      id="endTime"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Appointment Duration */}
                <div className="schedule-field">
                  <label htmlFor="appointmentDuration">
                    Appointment Duration (Minutes) <span>*</span>
                  </label>

                  <div className="schedule-input-wrapper">
                    <Clock size={17} />

                    <input
                      type="number"
                      id="appointmentDuration"
                      name="appointmentDuration"
                      min="1"
                      value={formData.appointmentDuration}
                      onChange={handleChange}
                      placeholder="Example: 30"
                      required
                    />
                  </div>

                  <small className="schedule-field-hint">
                    How many minutes should each appointment take?
                  </small>
                </div>

                {/* Notes */}
                <div className="schedule-field full-width">
                  <label htmlFor="notes">
                    Additional Notes
                  </label>

                  <div className="schedule-input-wrapper schedule-textarea-wrapper">
                    <FileText size={17} />

                    <textarea
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Add any additional information about this schedule..."
                    />
                  </div>
                </div>

              </div>

              {/* Messages */}
              {error && (
                <div className="schedule-message error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="schedule-message success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              {/* Form Footer */}
              <div className="create-schedule-form-footer">
                <div className="create-schedule-form-tip">
                  <ShieldCheck size={17} />
                  <span>
                    Your working hours will be saved to your schedule.
                  </span>
                </div>

                <div className="create-schedule-actions">
                  <Link
                    to="/doctor/schedules"
                    className="cancel-schedule-button"
                  >
                    <ArrowLeft size={16} />
                    Cancel
                  </Link>

                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      loadingClinics ||
                      clinics.length === 0
                    }
                  >
                    {submitting ? (
                      <>
                        <span className="create-schedule-button-spinner" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Create Schedule
                      </>
                    )}
                  </button>
                </div>
              </div>

            </form>
          </section>

          {/* BOTTOM NOTE */}
          <section className="create-schedule-bottom-note">
            <div className="create-schedule-bottom-note-icon">
              <MapPin size={20} />
            </div>

            <div>
              <h3>Make your availability clear to patients</h3>
              <p>
                Choose accurate working hours and appointment durations
                to help organize your clinic bookings.
              </p>
            </div>

            <Link to="/doctor/schedules">
              Back to Schedules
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
    </div>
  )
}

export default CreateSchedule