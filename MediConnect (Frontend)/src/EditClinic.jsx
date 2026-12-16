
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
  Phone,
  DollarSign,
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock
} from 'lucide-react'
import './EditClinic.css'

function EditClinic() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [formData, setFormData] = useState({
    Name: '',
    Address: '',
    PhoneNumber: '',
    ConsultationPrice: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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

  useEffect(() => {
    let isMounted = true

    const fetchClinic = async () => {
      try {
        setLoading(true)
        setError('')
        setSuccess('')

        const response = await fetch(`/api/Doctor/ClinicApi/GetClinic/${id}`, {
          credentials: 'include',
          headers: { Accept: '*/*' }
        })

        const result = await response.json().catch(() => ({}))

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load clinic information.')
        }

        const clinic = result.clinic || result

        if (!isMounted) return

        setFormData({
          Name: clinic.name || '',
          Address: clinic.address || '',
          PhoneNumber: clinic.phoneNumber || '',
          ConsultationPrice: clinic.consultationPrice ?? '',
        })
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Something went wrong while loading clinic information.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchClinic()

    return () => {
      isMounted = false
    }
  }, [id, reloadKey])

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
      formData.ConsultationPrice === ''
    ) {
      setError('Please fill in all fields.')
      return
    }

    if (
      !Number.isFinite(Number(formData.ConsultationPrice)) ||
      Number(formData.ConsultationPrice) < 0
    ) {
      setError('Please enter a valid consultation price.')
      return
    }

    const data = new FormData()
    data.append('Name', formData.Name.trim())
    data.append('Address', formData.Address.trim())
    data.append('PhoneNumber', formData.PhoneNumber.trim())
    data.append('ConsultationPrice', formData.ConsultationPrice)

    try {
      setSaving(true)

      const response = await fetch(`/api/Doctor/ClinicApi/EditClinic/${id}`, {
        method: 'PUT',
        credentials: 'include',
        body: data,
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update clinic.')
      }

      setSuccess(result.message || 'Clinic updated successfully.')

      setTimeout(() => {
        navigate('/doctor/clinics')
      }, 1000)
    } catch (err) {
      setError(err.message || 'Something went wrong while updating the clinic.')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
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

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1)
  }

  return (
    <div className="edit-clinic-page">

      {/* SIDEBAR - SAME STRUCTURE AS DOCTOR CLINICS */}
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

        {/* TOPBAR - SAME STRUCTURE AS DOCTOR CLINICS */}
        <div className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <Link to="/doctor/clinics">Clinics</Link>
            <ChevronRight size={13} />
            <span>Edit Clinic</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>
            <div className="doctor-topbar-avatar">
              <Stethoscope size={18} />
            </div>
          </div>
        </div>

        <div className="doctor-content">

          {/* PAGE HEADER */}
          <section className="edit-clinic-welcome">
            <div className="edit-clinic-welcome-content">
              <div className="edit-clinic-eyebrow">
                <Activity size={13} />
                CLINIC MANAGEMENT
              </div>

              <h1>
                Edit Your <span>Clinic</span>
              </h1>

              <p>
                Keep your clinic information accurate and up to date.
                Update the clinic name, address, contact number, and
                consultation price from one place.
              </p>

              <div className="edit-clinic-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  Your changes will be saved to your clinic profile.
                </span>
              </div>
            </div>

            <div className="edit-clinic-welcome-visual">
              <div className="edit-clinic-visual-circle circle-one" />
              <div className="edit-clinic-visual-circle circle-two" />

              <div className="edit-clinic-visual-card">
                <div className="edit-clinic-visual-icon">
                  <Building2 size={42} strokeWidth={1.7} />
                </div>

                <div className="edit-clinic-visual-line line-one" />
                <div className="edit-clinic-visual-line line-two" />

                <div className="edit-clinic-visual-badge">
                  <CheckCircle2 size={15} />
                  Clinic Details
                </div>
              </div>
            </div>
          </section>

          {/* FORM SECTION */}
          <section className="edit-clinic-section">

            <div className="edit-clinic-section-heading">
              <div>
                <span className="edit-clinic-section-eyebrow">
                  UPDATE YOUR INFORMATION
                </span>
                <h2>Clinic Information</h2>
                <p>
                  Review your clinic details and make the necessary changes.
                </p>
              </div>

              <div className="edit-clinic-record-badge">
                <Building2 size={16} />
                <span>CLINIC #{id}</span>
              </div>
            </div>

            {loading ? (
              <div className="edit-clinic-loading">
                <div className="edit-clinic-spinner" />
                <h3>Loading clinic information</h3>
                <p>Please wait while we retrieve your clinic details.</p>
              </div>
            ) : error && !formData.Name ? (
              <div className="edit-clinic-load-error">
                <div className="edit-clinic-message-icon">
                  <AlertCircle size={21} />
                </div>

                <h3>Unable to load clinic</h3>
                <p>{error}</p>

                <button
                  type="button"
                  className="edit-clinic-retry-btn"
                  onClick={handleRetry}
                >
                  <RefreshCw size={15} />
                  TRY AGAIN
                </button>
              </div>
            ) : (
              <form className="edit-clinic-form" onSubmit={handleSubmit}>

                <div className="edit-clinic-form-intro">
                  <div className="edit-clinic-form-intro-icon">
                    <Building2 size={21} />
                  </div>

                  <div>
                    <h3>Basic Clinic Details</h3>
                    <p>
                      All fields are required. Make sure the information is correct.
                    </p>
                  </div>
                </div>

                <div className="edit-clinic-fields">

                  <div className="clinic-field">
                    <label htmlFor="edit-clinic-name">
                      Clinic Name <span>*</span>
                    </label>

                    <div className="clinic-input-wrapper">
                      <Building2 size={17} />
                      <input
                        id="edit-clinic-name"
                        type="text"
                        name="Name"
                        value={formData.Name}
                        onChange={handleChange}
                        placeholder="Enter clinic name"
                        required
                      />
                    </div>
                  </div>

                  <div className="clinic-field">
                    <label htmlFor="edit-clinic-phone">
                      Phone Number <span>*</span>
                    </label>

                    <div className="clinic-input-wrapper">
                      <Phone size={17} />
                      <input
                        id="edit-clinic-phone"
                        type="tel"
                        name="PhoneNumber"
                        value={formData.PhoneNumber}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>

                  <div className="clinic-field full-width">
                    <label htmlFor="edit-clinic-address">
                      Clinic Address <span>*</span>
                    </label>

                    <div className="clinic-input-wrapper">
                      <MapPin size={17} />
                      <input
                        id="edit-clinic-address"
                        type="text"
                        name="Address"
                        value={formData.Address}
                        onChange={handleChange}
                        placeholder="Enter complete clinic address"
                        required
                      />
                    </div>
                  </div>

                  <div className="clinic-field">
                    <label htmlFor="edit-clinic-price">
                      Consultation Price <span>*</span>
                    </label>

                    <div className="clinic-input-wrapper price-input-wrapper">
                      <DollarSign size={17} />
                      <input
                        id="edit-clinic-price"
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

                <div className="edit-clinic-form-footer">
                  <div className="edit-clinic-form-tip">
                    <ShieldCheck size={17} />
                    <span>Your clinic information is securely managed.</span>
                  </div>

                  <div className="edit-clinic-actions">
                    <Link
                      to="/doctor/clinics"
                      className="cancel-clinic-button"
                    >
                      <ArrowLeft size={16} />
                      Cancel
                    </Link>

                    <button type="submit" disabled={saving}>
                      {saving ? (
                        <>
                          <span className="edit-clinic-button-spinner" />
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
          <section className="edit-clinic-bottom-note">
            <div className="edit-clinic-bottom-note-icon">
              <Clock size={20} />
            </div>

            <div>
              <h3>Keep your clinic details up to date</h3>
              <p>
                Accurate contact information and consultation prices help
                patients find the right clinic information.
              </p>
            </div>

            <Link to="/doctor/clinics">
              Back to Clinics
              <ChevronRight size={16} />
            </Link>
          </section>

        </div>

        {/* FOOTER - SAME STRUCTURE AS DOCTOR CLINICS */}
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

export default EditClinic
