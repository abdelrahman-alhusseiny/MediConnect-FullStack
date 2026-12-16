
import { useState } from 'react'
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
  Phone,
  DollarSign,
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react'
import './CreateClinic.css'

function CreateClinic() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    Name: '',
    Address: '',
    PhoneNumber: '',
    ConsultationPrice: '',
  })

  const [loading, setLoading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))

    if (error) setError('')
    if (success) setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (
      !formData.Name.trim() ||
      !formData.Address.trim() ||
      !formData.PhoneNumber.trim() ||
      !formData.ConsultationPrice
    ) {
      setError('Please fill in all fields.')
      return
    }

    if (Number(formData.ConsultationPrice) < 0) {
      setError('Consultation price cannot be negative.')
      return
    }

    const data = new FormData()
    data.append('Name', formData.Name.trim())
    data.append('Address', formData.Address.trim())
    data.append('PhoneNumber', formData.PhoneNumber.trim())
    data.append('ConsultationPrice', formData.ConsultationPrice)

    try {
      setLoading(true)

      const response = await fetch('/api/Doctor/ClinicApi/CreateClinic', {
        method: 'POST',
        credentials: 'include',
        body: data,
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || 'Failed to create clinic.')
      }

      setSuccess(result.message || 'Clinic created successfully.')

      setTimeout(() => {
        navigate('/doctor/clinics')
      }, 1000)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      setLoggingOut(true)

      await fetch('/api/Identity/AccountApi/Logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      sessionStorage.removeItem('userRole')
      navigate('/login')
    }
  }

  return (
    <div className="create-clinic-page">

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
            const isActive = item.path === '/doctor/clinics'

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
            <Link to="/doctor/clinics">Clinics</Link>
            <ChevronRight size={13} />
            <span>Create Clinic</span>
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
          <section className="create-clinic-welcome">
            <div className="create-clinic-welcome-content">
              <div className="create-clinic-eyebrow">
                <Activity size={13} />
                CLINIC MANAGEMENT
              </div>

              <h1>
                Create Your <span>Clinic</span>
              </h1>

              <p>
                Add a new clinic to your professional profile.
                Enter your clinic name, address, contact number,
                and consultation price to make your clinic available
                to patients.
              </p>

              <div className="create-clinic-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your clinic information will be saved to your profile.
                </span>
              </div>
            </div>

            <div className="create-clinic-welcome-visual">
              <div className="create-clinic-visual-circle circle-one" />
              <div className="create-clinic-visual-circle circle-two" />

              <div className="create-clinic-visual-card">
                <div className="create-clinic-visual-icon">
                  <Building2 size={42} strokeWidth={1.7} />
                </div>

                <div className="create-clinic-visual-line line-one" />
                <div className="create-clinic-visual-line line-two" />

                <div className="create-clinic-visual-badge">
                  <CheckCircle2 size={15} />
                  New Clinic
                </div>
              </div>
            </div>
          </section>

          {/* FORM SECTION */}
          <section className="create-clinic-section">

            <div className="create-clinic-section-heading">
              <div>
                <span className="create-clinic-section-eyebrow">
                  ADD YOUR INFORMATION
                </span>

                <h2>Clinic Information</h2>

                <p>
                  Enter the details of your new clinic accurately.
                </p>
              </div>

              <div className="create-clinic-record-badge">
                <Building2 size={16} />
                <span>NEW CLINIC</span>
              </div>
            </div>

            <form className="create-clinic-form" onSubmit={handleSubmit}>

              <div className="create-clinic-form-intro">
                <div className="create-clinic-form-intro-icon">
                  <Building2 size={21} />
                </div>

                <div>
                  <h3>Basic Clinic Details</h3>
                  <p>
                    All fields are required. Make sure the information is correct.
                  </p>
                </div>
              </div>

              <div className="create-clinic-fields">

                {/* Clinic Name */}
                <div className="clinic-field">
                  <label htmlFor="clinic-name">
                    Clinic Name <span>*</span>
                  </label>

                  <div className="clinic-input-wrapper">
                    <Building2 size={17} />

                    <input
                      id="clinic-name"
                      type="text"
                      name="Name"
                      value={formData.Name}
                      onChange={handleChange}
                      placeholder="Enter clinic name"
                      required
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="clinic-field">
                  <label htmlFor="clinic-phone">
                    Phone Number <span>*</span>
                  </label>

                  <div className="clinic-input-wrapper">
                    <Phone size={17} />

                    <input
                      id="clinic-phone"
                      type="tel"
                      name="PhoneNumber"
                      value={formData.PhoneNumber}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="clinic-field full-width">
                  <label htmlFor="clinic-address">
                    Clinic Address <span>*</span>
                  </label>

                  <div className="clinic-input-wrapper">
                    <MapPin size={17} />

                    <input
                      id="clinic-address"
                      type="text"
                      name="Address"
                      value={formData.Address}
                      onChange={handleChange}
                      placeholder="Enter complete clinic address"
                      required
                    />
                  </div>
                </div>

                {/* Consultation Price */}
                <div className="clinic-field">
                  <label htmlFor="clinic-price">
                    Consultation Price <span>*</span>
                  </label>

                  <div className="clinic-input-wrapper price-input-wrapper">
                    <DollarSign size={17} />

                    <input
                      id="clinic-price"
                      type="number"
                      name="ConsultationPrice"
                      value={formData.ConsultationPrice}
                      onChange={handleChange}
                      placeholder="Enter consultation price"
                      min="0"
                      step="0.01"
                      required
                    />

                    <span className="clinic-input-suffix">EGP</span>
                  </div>

                  <small className="clinic-field-hint">
                    Enter the consultation fee in Egyptian Pounds.
                  </small>
                </div>

              </div>

              {/* Messages */}
              {error && (
                <div className="clinic-message error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="clinic-message success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              {/* Form Footer */}
              <div className="create-clinic-form-footer">
                <div className="create-clinic-form-tip">
                  <ShieldCheck size={17} />
                  <span>
                    Your clinic information is securely managed.
                  </span>
                </div>

                <div className="create-clinic-actions">
                  <Link
                    to="/doctor/clinics"
                    className="cancel-clinic-button"
                  >
                    <ArrowLeft size={16} />
                    Cancel
                  </Link>

                  <button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="create-clinic-button-spinner" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Create Clinic
                      </>
                    )}
                  </button>
                </div>
              </div>

            </form>
          </section>

          {/* BOTTOM NOTE */}
          <section className="create-clinic-bottom-note">
            <div className="create-clinic-bottom-note-icon">
              <Clock size={20} />
            </div>

            <div>
              <h3>Make your clinic available to patients</h3>
              <p>
                Keep your clinic details accurate so patients can
                find the right location and consultation information.
              </p>
            </div>

            <Link to="/doctor/clinics">
              Back to Clinics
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

export default CreateClinic
