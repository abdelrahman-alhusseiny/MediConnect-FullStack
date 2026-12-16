
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Contact,
  Building2,
  LogOut,
  HeartPulse,
  LifeBuoy,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Activity,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  VenusAndMars,
  FileText,
  KeyRound,
  Trash2,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Clock3
} from 'lucide-react'
import './PatientDetails.css'

function PatientDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [imageDeleting, setImageDeleting] = useState(false)
  const [imageDeleteError, setImageDeleteError] = useState('')
  const [imageDeleteMessage, setImageDeleteMessage] = useState('')

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')

  const [loggingOut, setLoggingOut] = useState(false)

  const fetchPatient = async () => {
    try {
      const response = await fetch(
        `/api/Admin/PatientApi/GetPatient/${id}`,
        { credentials: 'include' }
      )

      if (!response.ok) {
        throw new Error(`Failed to load patient. Status: ${response.status}`)
      }

      const data = await response.json()
      setPatient(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  useEffect(() => {
    const loadPatient = async () => {
      try {
        setLoading(true)
        setError('')
        await fetchPatient()
      } catch (err) {
        console.error('Get Patient Error:', err)
      } finally {
        setLoading(false)
      }
    }

    loadPatient()
  }, [id])

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const isPatientLocked =
    patient?.appUserLockoutStatus?.toLowerCase() === 'locked'

  const handleDeleteImage = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this patient image?'
    )

    if (!confirmed) return

    try {
      setImageDeleting(true)
      setImageDeleteError('')
      setImageDeleteMessage('')

      const response = await fetch(
        `/api/Admin/PatientApi/DeletePatientImage/${id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      const result = await response.text()

      if (!response.ok) {
        throw new Error(
          result || `Failed to delete image. Status: ${response.status}`
        )
      }

      await fetchPatient()
      setImageDeleteMessage('Patient image deleted successfully!')
    } catch (err) {
      console.error('Delete Patient Image Error:', err)
      setImageDeleteError(err.message)
    } finally {
      setImageDeleting(false)
    }
  }

  const handleResetPassword = async (event) => {
    event.preventDefault()

    setResetMessage('')
    setResetError('')

    if (newPassword.length < 8) {
      setResetError('Password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.')
      return
    }

    try {
      setResetLoading(true)

      const formData = new FormData()
      formData.append('NewPassword', newPassword)
      formData.append('ConfirmPassword', confirmPassword)

      const response = await fetch(
        `/api/Admin/PatientApi/ResetPatientPassword/${id}`,
        {
          method: 'POST',
          credentials: 'include',
          body: formData
        }
      )

      const responseText = await response.text()

      if (!response.ok) {
        throw new Error(
          responseText || `Failed to reset password. Status: ${response.status}`
        )
      }

      setResetMessage('Patient password reset successfully!')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setResetError(err.message)
    } finally {
      setResetLoading(false)
    }
  }

  const handleLogout = async () => {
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
      alert(err.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  const patientImage = patient?.displayImageUrl

  const patientImageUrl = patientImage
    ? patientImage.startsWith('http')
      ? patientImage
      : `http://mediconnect3.runasp.net${patientImage}`
    : ''

  const hasCustomImage =
    patientImage &&
    !patientImage.toLowerCase().includes('default-patient')

  const fullName = patient?.fullName || 'Patient'
  const accountStatus = patient?.appUserLockoutStatus || 'Not available'

  return (
    <div className="admin-page patient-admin-page patient-details-admin-page">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <Link to="/admin/dashboard" className="admin-brand">
          <div className="admin-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div className="admin-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="admin-sidebar-label">MAIN MENU</div>

        <nav className="admin-sidebar-nav">
          <Link to="/admin/dashboard" className="admin-side-link">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>

          <Link to="/admin/patients" className="admin-side-link active">
            <Users size={18} />
            <span>Patients</span>
          </Link>

          <Link to="/admin/doctors" className="admin-side-link">
            <Contact size={18} />
            <span>Doctors</span>
          </Link>

          <Link to="/admin/departments" className="admin-side-link">
            <Building2 size={18} />
            <span>Departments</span>
          </Link>
        </nav>

        <div className="admin-sidebar-help">
          <div className="admin-help-icon">
            <LifeBuoy size={19} />
          </div>

          <h3>Need Help?</h3>

          <p>
            Have questions about managing your platform?
            We are here to help you.
          </p>

          <a href="mailto:support@mediconnect.com" className="admin-help-link">
            Contact Support <ArrowRight size={13} />
          </a>
        </div>

        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>{loggingOut ? 'Logging Out...' : 'Logout'}</span>
          </button>

          <div className="admin-sidebar-status">
            <span className="admin-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOPBAR */}
        <div className="admin-topbar">
          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <Link to="/admin/patients">Patients</Link>
            <ChevronRight size={13} />
            <span>Patient Details</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>
        </div>

        {/* DETAILS CONTENT */}
        <div className="admin-content patient-content patient-details-content">

          {/* PAGE HEADING */}
          <section className="pd-page-heading">
            <div>
              <div className="pd-eyebrow">
                <Activity size={13} />
                PATIENT MANAGEMENT
              </div>

              <h1>Patient Profile</h1>

              <p>
                Review personal information, account activity and security
                settings for this patient.
              </p>
            </div>

            <Link to="/admin/patients" className="pd-back-button">
              <ArrowLeft size={16} />
              Back to Patients
            </Link>
          </section>

          {loading ? (
            <div className="pd-state-card">
              <span className="pd-spinner" />
              <h3>Loading patient profile</h3>
              <p>Please wait while we retrieve the patient information.</p>
            </div>
          ) : error ? (
            <div className="pd-state-card pd-error-state">
              <div className="pd-state-icon">
                <AlertCircle size={25} />
              </div>

              <h3>Unable to load patient</h3>
              <p>{error}</p>

              <button
                type="button"
                className="pd-primary-button"
                onClick={() => {
                  setLoading(true)
                  setError('')
                  fetchPatient()
                    .catch((err) => console.error(err))
                    .finally(() => setLoading(false))
                }}
              >
                Try Again
              </button>
            </div>
          ) : patient ? (
            <div className="pd-layout">

              {/* PATIENT OVERVIEW */}
              <section className="pd-overview-card">
                <div className="pd-overview-top">
                  <div className="pd-overview-label">
                    <span className="pd-live-dot" />
                    PATIENT RECORD
                  </div>

                  <span className="pd-record-id">
                    RECORD #{patient.id}
                  </span>
                </div>

                <div className="pd-overview-body">
                  <div className="pd-avatar-column">
                    <div className="pd-avatar-frame">
                      {patientImageUrl ? (
                        <img
                          src={patientImageUrl}
                          alt={fullName}
                          className="pd-patient-avatar"
                        />
                      ) : (
                        <div className="pd-avatar-placeholder">
                          <UserRound size={43} />
                        </div>
                      )}
                    </div>

                    {hasCustomImage && (
                      <button
                        type="button"
                        className="pd-delete-image-button"
                        onClick={handleDeleteImage}
                        disabled={imageDeleting}
                      >
                        <Trash2 size={14} />
                        {imageDeleting ? 'Deleting...' : 'Remove Photo'}
                      </button>
                    )}
                  </div>

                  <div className="pd-overview-info">
                    <span className="pd-profile-caption">PATIENT PROFILE</span>

                    <h2>{fullName}</h2>

                    <div className="pd-profile-meta">
                      <span>
                        <Mail size={15} />
                        {patient.appUserEmail || 'Email not available'}
                      </span>

                      <span>
                        <Phone size={15} />
                        {patient.phoneNumber || 'Phone not available'}
                      </span>
                    </div>

                    <div className="pd-overview-badges">
                      <span className={`pd-status-badge ${isPatientLocked ? 'locked' : 'active'}`}>
                        <span />
                        {isPatientLocked ? 'Locked Account' : 'Active Account'}
                      </span>

                      <span className="pd-id-badge">
                        <UserRound size={13} />
                        Patient ID: {patient.id}
                      </span>
                    </div>

                    {imageDeleteError && (
                      <p className="pd-inline-message error">
                        <AlertCircle size={15} />
                        {imageDeleteError}
                      </p>
                    )}

                    {imageDeleteMessage && (
                      <p className="pd-inline-message success">
                        <CheckCircle2 size={15} />
                        {imageDeleteMessage}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pd-overview-footer">
                  <div>
                    <span>ACCOUNT STATUS</span>
                    <strong className={isPatientLocked ? 'text-locked' : 'text-active'}>
                      {accountStatus}
                    </strong>
                  </div>

                  <div>
                    <span>REGISTRATION DATE</span>
                    <strong>{formatDate(patient.createdAt)}</strong>
                  </div>

                  <div>
                    <span>DATE OF BIRTH</span>
                    <strong>{formatDate(patient.dateOfBirth)}</strong>
                  </div>
                </div>
              </section>

              {/* PERSONAL INFORMATION */}
              <section className="pd-section-card">
                <div className="pd-section-heading">
                  <div className="pd-section-icon blue">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <span>PERSONAL DETAILS</span>
                    <h2>Personal Information</h2>
                    <p>Patient identity and contact information</p>
                  </div>
                </div>

                <div className="pd-info-grid">
                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <UserRound size={17} />
                    </div>

                    <div>
                      <span>Full Name</span>
                      <strong>{patient.fullName || 'Not available'}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <Mail size={17} />
                    </div>

                    <div>
                      <span>Email Address</span>
                      <strong>{patient.appUserEmail || 'Not available'}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <Phone size={17} />
                    </div>

                    <div>
                      <span>Phone Number</span>
                      <strong>{patient.phoneNumber || 'Not available'}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <MapPin size={17} />
                    </div>

                    <div>
                      <span>Address</span>
                      <strong>{patient.address || 'Not available'}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <CalendarDays size={17} />
                    </div>

                    <div>
                      <span>Date of Birth</span>
                      <strong>{formatDate(patient.dateOfBirth)}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <VenusAndMars size={17} />
                    </div>

                    <div>
                      <span>Gender</span>
                      <strong>{patient.gender || 'Not available'}</strong>
                    </div>
                  </div>
                </div>
              </section>

              {/* ACCOUNT INFORMATION */}
              <section className="pd-section-card">
                <div className="pd-section-heading">
                  <div className="pd-section-icon purple">
                    <FileText size={19} />
                  </div>

                  <div>
                    <span>ACCOUNT OVERVIEW</span>
                    <h2>Account Information</h2>
                    <p>Registration and account status details</p>
                  </div>
                </div>

                <div className="pd-account-grid">
                  <div className="pd-account-item">
                    <div className="pd-account-icon">
                      <ShieldCheck size={19} />
                    </div>

                    <div>
                      <span>Account Status</span>
                      <strong className={isPatientLocked ? 'text-locked' : 'text-active'}>
                        {accountStatus}
                      </strong>
                    </div>
                  </div>

                  <div className="pd-account-item">
                    <div className="pd-account-icon">
                      <Clock3 size={19} />
                    </div>

                    <div>
                      <span>Registration Date</span>
                      <strong>{formatDate(patient.createdAt)}</strong>
                    </div>
                  </div>
                </div>
              </section>

              {/* PASSWORD RESET */}
              <section className="pd-security-card">
                <div className="pd-security-heading">
                  <div className="pd-security-icon">
                    <LockKeyhole size={21} />
                  </div>

                  <div>
                    <span>ACCOUNT SECURITY</span>
                    <h2>Reset Patient Password</h2>
                    <p>
                      Set a new password for this patient's account.
                    </p>
                  </div>
                </div>

                <form className="pd-password-form" onSubmit={handleResetPassword}>
                  <div className="pd-password-fields">
                    <div className="pd-password-field">
                      <label htmlFor="pd-new-password">New Password</label>
                      <input
                        id="pd-new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        required
                        minLength={8}
                      />
                      <small>Minimum 8 characters</small>
                    </div>

                    <div className="pd-password-field">
                      <label htmlFor="pd-confirm-password">Confirm Password</label>
                      <input
                        id="pd-confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        required
                        minLength={8}
                      />
                      <small>Re-enter the new password</small>
                    </div>
                  </div>

                  {resetError && (
                    <div className="pd-form-message error">
                      <AlertCircle size={16} />
                      {resetError}
                    </div>
                  )}

                  {resetMessage && (
                    <div className="pd-form-message success">
                      <CheckCircle2 size={16} />
                      {resetMessage}
                    </div>
                  )}

                  <div className="pd-password-actions">
                    <p>
                      <ShieldCheck size={15} />
                      Password changes apply to this patient account.
                    </p>

                    <button
                      className="pd-reset-button"
                      type="submit"
                      disabled={resetLoading}
                    >
                      <KeyRound size={16} />
                      {resetLoading ? 'Resetting Password...' : 'Reset Password'}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          ) : null}
        </div>

        {/* FOOTER */}
        <footer className="admin-footer">
          <div className="admin-footer-brand">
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

export default PatientDetails
