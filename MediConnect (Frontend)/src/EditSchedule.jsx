
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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
import './EditSchedule.css'

function EditSchedule() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [clinics, setClinics] = useState([])
  const [loading, setLoading] = useState(true)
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

  // FORMAT TIME FOR INPUT
  const formatTimeForInput = (time) => {
    if (!time) return ''

    return time.substring(0, 5)
  }

  // LOAD CLINICS AND SCHEDULE DETAILS
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError('')

        let allClinics = []
        let page = 1
        let totalPages = 1

        // Load all clinic pages
        do {
          const clinicsResponse = await fetch(
            `/api/Doctor/ClinicApi/GetAllClinics?currentPage=${page}`,
            {
              credentials: 'include'
            }
          )

          if (!clinicsResponse.ok) {
            throw new Error('Failed to load clinics.')
          }

          const clinicsResult = await clinicsResponse.json()

          allClinics = [
            ...allClinics,
            ...(clinicsResult.clinics || [])
          ]

          totalPages = clinicsResult.totalPages || 1
          page++
        } while (page <= totalPages)

        setClinics(allClinics)

        // Load selected schedule
        const scheduleResponse = await fetch(
          `/api/Doctor/ScheduleApi/GetSchedule/${id}`,
          {
            credentials: 'include'
          }
        )

        if (!scheduleResponse.ok) {
          throw new Error('Failed to load schedule details.')
        }

        const result = await scheduleResponse.json()
        const schedule = result.schedule || result

        let selectedClinicId = schedule.clinicId || ''

        // Match clinic by name if clinicId is unavailable
        if (!selectedClinicId && schedule.clinicName) {
          const matchedClinic = allClinics.find(
            (clinic) =>
              clinic.name?.trim().toLowerCase() ===
              schedule.clinicName.trim().toLowerCase()
          )

          if (matchedClinic) {
            selectedClinicId = matchedClinic.id
          }
        }

        setFormData({
          clinicId: selectedClinicId ? String(selectedClinicId) : '',
          dayOfWeek: schedule.dayOfWeek || '',
          startTime: formatTimeForInput(schedule.startTime),
          endTime: formatTimeForInput(schedule.endTime),
          appointmentDuration: String(
            schedule.appointmentDuration ?? 30
          ),
          notes: schedule.notes || ''
        })

        if (!selectedClinicId) {
          setError(
            'Could not identify the clinic associated with this schedule. Please select the correct clinic before saving.'
          )
        }

      } catch (err) {
        console.error('Schedule loading error:', err)
        setError(err.message || 'Unable to load schedule information.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))

    setError('')
    setSuccess('')
  }

  // FORMAT TIME FOR API
  const formatTimeForApi = (time) => {
    if (!time) return ''

    return time.length === 5 ? `${time}:00` : time
  }

  // UPDATE SCHEDULE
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
        `/api/Doctor/ScheduleApi/EditSchedule/${id}`,
        {
          method: 'PUT',
          credentials: 'include',
          body: data
        }
      )

      if (!response.ok) {
        let message = 'Failed to update schedule.'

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

      setSuccess('Schedule updated successfully!')

      setTimeout(() => {
        navigate('/doctor/schedules')
      }, 1000)

    } catch (err) {
      console.error('Schedule update error:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLoggingOut(true)

      await fetch(`/api/Identity/AccountApi/Logout`, {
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
    <div className="create-schedule-page edit-schedule-page">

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

        {/* SIDEBAR BOTTOM */}
        <div className="doctor-sidebar-bottom">

          <button
            type="button"
            className="doctor-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>
              {loggingOut ? 'Logging Out...' : 'Logout'}
            </span>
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
            <span>Edit Schedule</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>

            <div className="doctor-topbar-avatar">
              <Stethoscope size={18} />
            </div>
          </div>

        </div>

        {/* PAGE CONTENT */}
        <div className="doctor-content">

          {/* PAGE WELCOME */}
          <section className="create-schedule-welcome">

            <div className="create-schedule-welcome-content">

              <div className="create-schedule-eyebrow">
                <Activity size={13} />
                SCHEDULE MANAGEMENT
              </div>

              <h1>
                Edit Your <span>Schedule</span>
              </h1>

              <p>
                Update your clinic working hours and appointment availability.
                Review your current schedule, make the necessary changes,
                and keep your patient availability up to date.
              </p>

              <div className="create-schedule-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your updated schedule will be saved to your professional availability.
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
                  Edit Schedule
                </div>

              </div>

            </div>

          </section>

          {/* FORM SECTION */}
          <section className="create-schedule-section">

            <div className="create-schedule-section-heading">

              <div>
                <span className="create-schedule-section-eyebrow">
                  UPDATE YOUR AVAILABILITY
                </span>

                <h2>Schedule Information</h2>

                <p>
                  Review your schedule details and make the necessary changes.
                </p>
              </div>

              <div className="create-schedule-record-badge">
                <CalendarDays size={16} />
                <span>SCHEDULE #{id}</span>
              </div>

            </div>

            {loading ? (

              <div className="edit-schedule-loading">
                <div className="edit-schedule-spinner" />
                <h3>Loading Schedule Information</h3>
                <p>
                  Please wait while we retrieve your schedule details.
                </p>
              </div>

            ) : (

              <form
                className="create-schedule-form"
                onSubmit={handleSubmit}
              >

                <div className="create-schedule-form-intro">

                  <div className="create-schedule-form-intro-icon">
                    <Clock size={21} />
                  </div>

                  <div>
                    <h3>Working Schedule Details</h3>
                    <p>
                      Update the required information for your clinic schedule.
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
                        disabled={clinics.length === 0}
                        required
                      >
                        <option value="">
                          {clinics.length === 0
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

                    {clinics.length === 0 && (
                      <small className="schedule-field-hint">
                        No clinics were found for your account.
                        <Link to="/doctor/clinics/create">
                          {' '}Create Clinic
                        </Link>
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

                  {/* WORKING HOURS */}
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

                {/* MESSAGES */}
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

                {/* FORM FOOTER */}
                <div className="create-schedule-form-footer">

                  <div className="create-schedule-form-tip">
                    <ShieldCheck size={17} />
                    <span>
                      Your schedule changes will be saved securely.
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
                      disabled={submitting || clinics.length === 0}
                    >
                      {submitting ? (
                        <>
                          <span className="create-schedule-button-spinner" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={17} />
                          Save Changes
                        </>
                      )}
                    </button>

                  </div>

                </div>

              </form>

            )}

          </section>

          {/* BOTTOM NOTE */}
          <section className="create-schedule-bottom-note">

            <div className="create-schedule-bottom-note-icon">
              <MapPin size={20} />
            </div>

            <div>
              <h3>Keep your availability clear to patients</h3>
              <p>
                Accurate working hours and appointment durations help
                patients find suitable times for their visits.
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

export default EditSchedule
