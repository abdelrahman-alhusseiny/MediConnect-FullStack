
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  HeartPulse,
  LayoutDashboard,
  Users,
  Contact,
  Building2,
  LogOut,
  LifeBuoy,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  UserRound,
  UserPlus,
  FileUser,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  Upload,
  X,
  Camera,
  Info,
  BadgeCheck
} from 'lucide-react'
import './CreatePatient.css'

const API_URL = '/api/Identity/AccountApi/RegisterPatient'

function AddPatient() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [selectedFileName, setSelectedFileName] = useState('')
  const fileInputRef = useRef(null)

  function handleImageChange(e) {
    const file = e.target.files?.[0]

    if (!file) {
      setImagePreview(null)
      setSelectedFileName('')
      return
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.')
      e.target.value = ''
      setImagePreview(null)
      setSelectedFileName('')
      return
    }

    setSelectedFileName(file.name)

    const reader = new FileReader()

    reader.onloadend = () => {
      setImagePreview(reader.result)
    }

    reader.readAsDataURL(file)
  }

  function removeImage() {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setImagePreview(null)
    setSelectedFileName('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const form = e.currentTarget
    const formData = new FormData(form)

    const password = formData.get('Password')
    const confirmPassword = formData.get('ConfirmPassword')

    if (password !== confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    const dateOfBirth = formData.get('DateOfBirth')

    if (!dateOfBirth) {
      alert('Please enter your date of birth.')
      return
    }

    const parsedDate = new Date(`${dateOfBirth}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
      alert('Please enter a valid date of birth.')
      return
    }

    if (parsedDate > new Date()) {
      alert('Date of birth cannot be in the future.')
      return
    }

    formData.set('DateOfBirth', parsedDate.toISOString())

    const imageFile = form.elements.ImageFile.files[0]

    if (!imageFile) {
      formData.delete('ImageFile')
    }

    try {
      setLoading(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        credentials: 'include',
        headers: {
          Accept: '*/*'
        }
      })

      const resultText = await response.text()

      let result

      try {
        result = JSON.parse(resultText)
      } catch {
        result = resultText
      }

      if (!response.ok) {
        const errorMessage = Array.isArray(result)
          ? result.join('\n')
          : typeof result === 'string'
            ? result
            : result?.message || 'Registration failed.'

        throw new Error(errorMessage)
      }

      alert(result?.message || 'Patient registered successfully!')

      form.reset()
      setImagePreview(null)
      setSelectedFileName('')
      setShowPassword(false)
      setShowConfirmPassword(false)
    } catch (error) {
      console.error('Registration Error:', error)
      alert(error.message || 'Something went wrong!')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await fetch('/api/Identity/AccountApi/Logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout Error:', error)
    } finally {
      sessionStorage.removeItem('userRole')
      navigate('/login')
    }
  }

  return (
    <div className="admin-page doctor-admin-page add-patient-page">

      {/* Sidebar - Same as PatientList */}
      <aside className="admin-sidebar">

        <Link to="/admin/dashboard" className="admin-brand">
          <div className="admin-brand-icon">
            <HeartPulse size={25} />
          </div>

          <div className="admin-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="admin-sidebar-label">MAIN MENU</div>

        <nav className="admin-sidebar-nav">
          <Link to="/admin/dashboard" className="admin-side-link">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/admin/patients" className="admin-side-link active">
            <Users size={19} />
            <span>Patients</span>
          </Link>

          <Link to="/admin/doctors" className="admin-side-link">
            <Contact size={19} />
            <span>Doctors</span>
          </Link>

          <Link to="/admin/departments" className="admin-side-link">
            <Building2 size={19} />
            <span>Departments</span>
          </Link>
        </nav>

        <div className="admin-sidebar-help">
          <div className="admin-help-icon">
            <LifeBuoy size={21} />
          </div>

          <div className="admin-help-content">
            <h3>Need Help?</h3>
            <p>
              Have questions about managing your platform?
              We are here to help you.
            </p>

            <a
              href="mailto:support@mediconnect.com"
              className="admin-help-link"
            >
              Contact Support <ArrowRight size={15} />
            </a>
          </div>
        </div>

        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          <div className="admin-sidebar-status">
            <span className="admin-status-dot"></span>
            <span>Secure Connection</span>
          </div>

          <p className="admin-sidebar-copyright">
            © 2026 MediConnect Platform
          </p>
        </div>

      </aside>

      {/* Main Content */}
      <main className="admin-main">

        {/* Topbar - Same as PatientList */}
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <Link to="/admin/patients">Patients</Link>
            <ChevronRight size={15} />
            <strong>Add Patient</strong>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="admin-content doctor-content add-patient-content">

          {/* Page Heading */}
          <section className="rp-page-heading">
            <div>
              <div className="rp-eyebrow">
                <UserPlus size={15} />
                PATIENT MANAGEMENT
              </div>

              <h1>
                Add New <span>Patient</span>
              </h1>

              <p>
                Fill in the patient's information to create a new
                account on MediConnect.
              </p>
            </div>

            <div className="rp-heading-icon">
              <UserRound size={34} />
              <span>Patient</span>
            </div>
          </section>

          {/* Registration Progress */}
          <section className="rp-progress-card">
            <div className="rp-progress-icon">
              <FileUser size={22} />
            </div>

            <div className="rp-progress-content">
              <div className="rp-progress-top">
                <strong>Patient Information</strong>
                <span>Complete all required fields</span>
              </div>

              <div className="rp-progress-track">
                <div className="rp-progress-fill"></div>
              </div>
            </div>

            <div className="rp-progress-step">
              <span>STEP</span>
              <strong>01 / 01</strong>
            </div>
          </section>

          {/* Patient Form */}
          <form className="rp-form" onSubmit={handleSubmit}>

            {/* Personal Information */}
            <section className="rp-form-section">

              <div className="rp-section-heading">
                <div className="rp-section-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>Enter the patient's personal details.</p>
                </div>

                <span className="rp-required-note">
                  * Required fields
                </span>
              </div>

              <div className="rp-fields-grid">

                <div className="rp-field">
                  <label htmlFor="rp-fullname">
                    Full Name <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <UserRound size={18} />
                    <input
                      id="rp-fullname"
                      name="FullName"
                      type="text"
                      placeholder="Enter full name"
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="rp-email">
                    Email Address <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Mail size={18} />
                    <input
                      id="rp-email"
                      name="Email"
                      type="email"
                      placeholder="example@email.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="rp-phone">
                    Phone Number <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Phone size={18} />
                    <input
                      id="rp-phone"
                      name="PhoneNumber"
                      type="tel"
                      placeholder="Enter phone number"
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="rp-gender">
                    Gender <span>*</span>
                  </label>

                  <div className="rp-input-wrap rp-select-wrap">
                    <Users size={18} />
                    <select
                      id="rp-gender"
                      name="Gender"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Select gender
                      </option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="rp-birthdate">
                    Date of Birth <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Calendar size={18} />
                    <input
                      id="rp-birthdate"
                      name="DateOfBirth"
                      type="date"
                      max={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="rp-address">
                    Address <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <MapPin size={18} />
                    <input
                      id="rp-address"
                      name="Address"
                      type="text"
                      placeholder="Enter full address"
                      autoComplete="street-address"
                      required
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* Profile Picture */}
            <section className="rp-form-section">

              <div className="rp-section-heading">
                <div className="rp-section-icon image-section-icon">
                  <Camera size={21} />
                </div>

                <div>
                  <h2>Profile Picture</h2>
                  <p>Add a photo for the patient's profile.</p>
                </div>

                <span className="rp-optional-tag">OPTIONAL</span>
              </div>

              <div className="rp-upload-area">

                <div className="rp-image-preview">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Patient profile preview"
                    />
                  ) : (
                    <div className="rp-empty-avatar">
                      <UserRound size={42} />
                    </div>
                  )}

                  {imagePreview && (
                    <button
                      type="button"
                      className="rp-remove-image"
                      onClick={removeImage}
                      aria-label="Remove selected image"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="rp-upload-content">
                  <h3>
                    {imagePreview
                      ? 'Image selected'
                      : 'Upload patient photo'}
                  </h3>

                  <p>
                    Choose a clear image for the patient's profile.
                    This step is optional.
                  </p>

                  <div className="rp-upload-actions">
                    <label
                      htmlFor="rp-image-file"
                      className="rp-upload-btn"
                    >
                      <Upload size={16} />
                      Choose Image
                    </label>

                    <span>
                      {selectedFileName ||
                        'JPG, PNG or other image formats'}
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    id="rp-image-file"
                    className="rp-file-input"
                    name="ImageFile"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>

              </div>
            </section>

            {/* Account Security */}
            <section className="rp-form-section">

              <div className="rp-section-heading">
                <div className="rp-section-icon security-section-icon">
                  <Lock size={21} />
                </div>

                <div>
                  <h2>Account Security</h2>
                  <p>Create a password for the patient's account.</p>
                </div>
              </div>

              <div className="rp-fields-grid">

                <div className="rp-field">
                  <label htmlFor="rp-password">
                    Password <span>*</span>
                  </label>

                  <div className="rp-input-wrap rp-password-wrap">
                    <Lock size={18} />

                    <input
                      id="rp-password"
                      name="Password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="rp-toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="rp-confirm-password">
                    Confirm Password <span>*</span>
                  </label>

                  <div className="rp-input-wrap rp-password-wrap">
                    <Lock size={18} />

                    <input
                      id="rp-confirm-password"
                      name="ConfirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="rp-toggle-password"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? 'Hide password'
                          : 'Show password'
                      }
                    >
                      {showConfirmPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>
                  </div>
                </div>

              </div>

              <div className="rp-security-note">
                <Info size={17} />
                <p>
                  Use a strong password to help protect the patient's
                  account and personal information.
                </p>
              </div>

            </section>

            {/* Form Actions */}
            <div className="rp-form-actions">

              <div className="rp-privacy-note">
                <ShieldCheck size={19} />
                <span>Patient information is handled securely.</span>
              </div>

              <button
                type="submit"
                className="rp-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="rp-spinner"></span>
                    Creating Patient...
                  </>
                ) : (
                  <>
                    Add Patient
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </div>

          </form>

          {/* Bottom Information */}
          <section className="rp-bottom-info">
            <div className="rp-bottom-info-icon">
              <BadgeCheck size={24} />
            </div>

            <div>
              <h3>Patient account is one step away.</h3>
              <p>
                Once registered, the patient can use MediConnect
                to discover doctors and manage appointments.
              </p>
            </div>
          </section>

        </div>

        {/* Footer - Same as PatientList */}
        <footer className="admin-footer">
          <div className="admin-footer-brand">
            <HeartPulse size={19} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>

      </main>
    </div>
  )
}

export default AddPatient
