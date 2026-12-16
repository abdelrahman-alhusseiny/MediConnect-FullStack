
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './RegisterPatient.css'
import {
  HeartPulse,
  Home,
  UserRound,
  Stethoscope,
  LogIn,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Lock,
  Users,
  Image,
  Eye,
  EyeOff,
  Upload,
  X,
  CheckCircle2,
  ChevronRight,
  FileUser,
  BadgeCheck,
  Camera,
  Info
} from 'lucide-react'

const API_URL = `/api/Identity/AccountApi/RegisterPatient`

function RegisterPatient() {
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

      alert(
        result?.message || 'Patient registered successfully!'
      )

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

  return (
    <div className="register-patient-page">

      {/* Sidebar */}
      <aside className="rp-sidebar">

        <Link to="/" className="rp-brand">
          <div className="rp-brand-icon">
            <HeartPulse size={25} />
          </div>

          <div>
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="rp-sidebar-label">MAIN MENU</div>

        <nav className="rp-sidebar-nav">
          <Link to="/" className="rp-side-link">
            <Home size={19} />
            <span>Home</span>
          </Link>

          <Link to="/choose-role" className="rp-side-link active">
            <UserPlus size={19} />
            <span>Choose Role</span>
          </Link>

          <Link to="/login" className="rp-side-link">
            <LogIn size={19} />
            <span>Login</span>
          </Link>
        </nav>

        <div className="rp-sidebar-help">
          <div className="rp-help-icon">
            <HeartPulse size={21} />
          </div>

          <h3>Your health matters</h3>
          <p>
            Create your account and take the first step towards
            a more connected healthcare experience.
          </p>

          <Link to="/choose-role" className="rp-help-link">
            Back to role selection <ArrowRight size={15} />
          </Link>
        </div>

        <div className="rp-sidebar-bottom">
          <div className="rp-sidebar-status">
            <span className="rp-status-dot"></span>
            Your health, connected.
          </div>
          <p>© 2026 MediConnect</p>
        </div>

      </aside>

      {/* Main Content */}
      <main className="rp-main">

        {/* Topbar */}
        <header className="rp-topbar">
          <div className="rp-breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={15} />
            <Link to="/choose-role">Choose Role</Link>
            <ChevronRight size={15} />
            <span>Patient Registration</span>
          </div>

          <div className="rp-topbar-actions">
            <span>Already registered?</span>
            <Link to="/login" className="rp-login-btn">
              <LogIn size={16} />
              Login
            </Link>
          </div>
        </header>

        {/* Page Heading */}
        <section className="rp-page-heading">
          <div>
            <div className="rp-eyebrow">
              <UserPlus size={15} />
              PATIENT ACCOUNT REGISTRATION
            </div>

            <h1>Create your <span>Patient Account</span></h1>

            <p>
              Fill in your details to join MediConnect and start
              managing your healthcare journey.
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
              <strong>Account Information</strong>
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

        {/* Registration Form */}
        <form className="rp-form" onSubmit={handleSubmit}>

          {/* Personal Information */}
          <section className="rp-form-section">

            <div className="rp-section-heading">
              <div className="rp-section-icon">
                <UserRound size={21} />
              </div>

              <div>
                <h2>Personal Information</h2>
                <p>Tell us a little about yourself.</p>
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
                    placeholder="Enter your full name"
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
                    placeholder="Enter your phone number"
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
                    <option value="" disabled>Select your gender</option>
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
                    placeholder="Enter your full address"
                    autoComplete="street-address"
                    required
                  />
                </div>
              </div>

            </div>
          </section>

          {/* Profile Image */}
          <section className="rp-form-section">

            <div className="rp-section-heading">
              <div className="rp-section-icon image-section-icon">
                <Camera size={21} />
              </div>

              <div>
                <h2>Profile Picture</h2>
                <p>Add a photo to personalize your account.</p>
              </div>

              <span className="rp-optional-tag">OPTIONAL</span>
            </div>

            <div className="rp-upload-area">

              <div className="rp-image-preview">
                {imagePreview ? (
                  <img src={imagePreview} alt="Patient profile preview" />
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
                <h3>{imagePreview ? 'Image selected' : 'Upload your profile photo'}</h3>

                <p>
                  Choose a clear image to help personalize your profile.
                  You can skip this step if you prefer.
                </p>

                <div className="rp-upload-actions">
                  <label htmlFor="rp-image-file" className="rp-upload-btn">
                    <Upload size={16} />
                    Choose Image
                  </label>

                  <span>
                    {selectedFileName || 'JPG, PNG or other image formats'}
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
                <p>Create a strong password to protect your account.</p>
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
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="rp-toggle-password"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

            </div>

            <div className="rp-security-note">
              <Info size={17} />
              <p>
                Use a password that is difficult to guess and avoid
                sharing your login details with anyone.
              </p>
            </div>

          </section>

          {/* Form Actions */}
          <div className="rp-form-actions">

            <div className="rp-privacy-note">
              <ShieldCheck size={19} />
              <span>Your personal information is handled securely.</span>
            </div>

            <button
              type="submit"
              className="rp-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="rp-spinner"></span>
                  Creating Account...
                </>
              ) : (
                <>
                  Create Patient Account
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
            <h3>You're one step closer to better healthcare.</h3>
            <p>
              Join MediConnect to discover doctors, manage appointments
              and stay connected with your healthcare journey.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="rp-footer">
          <div className="rp-footer-brand">
            <HeartPulse size={19} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting patients and doctors for better healthcare.</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>

      </main>
    </div>
  )
}

export default RegisterPatient
