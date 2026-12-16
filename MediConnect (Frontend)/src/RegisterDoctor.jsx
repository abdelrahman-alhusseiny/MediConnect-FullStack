
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './RegisterDoctor.css'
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
  Eye,
  EyeOff,
  Upload,
  X,
  ChevronRight,
  FileUser,
  BadgeCheck,
  Camera,
  Info,
  Briefcase,
  FileText
} from 'lucide-react'

const REGISTER_API = `/api/Identity/AccountApi/RegisterDoctor`
const DEPARTMENTS_API = `/api/Admin/DepartmentApi/GetAllDepartments`

function RegisterDoctor() {
  const [loading, setLoading] = useState(false)
  const [departments, setDepartments] = useState([])
  const [loadingDepartments, setLoadingDepartments] = useState(true)
  const [departmentError, setDepartmentError] = useState('')

  const [imagePreview, setImagePreview] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [selectedFileName, setSelectedFileName] = useState('')

  const fileInputRef = useRef(null)

  // Load all departments from all API pages
  useEffect(() => {
    async function loadDepartments() {
      try {
        setLoadingDepartments(true)
        setDepartmentError('')

        const firstParams = new URLSearchParams({
          searchString: '',
          currentSort: '',
          currentPage: '1'
        })

        const firstResponse = await fetch(
          `${DEPARTMENTS_API}?${firstParams}`,
          { credentials: 'include' }
        )

        if (!firstResponse.ok) {
          throw new Error('Failed to load departments.')
        }

        const firstData = await firstResponse.json()

        const firstDepartments = firstData.departments || []
        const totalPages = Math.max(
          1,
          Number(firstData.totalPages) || 1
        )

        let allDepartments = [...firstDepartments]

        if (totalPages > 1) {
          const pageRequests = []

          for (let page = 2; page <= totalPages; page++) {
            const params = new URLSearchParams({
              searchString: '',
              currentSort: '',
              currentPage: String(page)
            })

            pageRequests.push(
              fetch(`${DEPARTMENTS_API}?${params}`, {
                credentials: 'include'
              }).then(async response => {
                if (!response.ok) {
                  throw new Error(`Failed to load departments page ${page}.`)
                }

                return response.json()
              })
            )
          }

          const otherPages = await Promise.all(pageRequests)

          otherPages.forEach(pageData => {
            allDepartments = [
              ...allDepartments,
              ...(pageData.departments || [])
            ]
          })
        }

        setDepartments(allDepartments)
      } catch (error) {
        console.error('Departments Error:', error)
        setDepartmentError(
          error.message || 'Could not load medical departments.'
        )
      } finally {
        setLoadingDepartments(false)
      }
    }

    loadDepartments()
  }, [])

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

      const response = await fetch(REGISTER_API, {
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
        result?.message || 'Doctor account registered successfully!'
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

          <h3>Your expertise matters</h3>

          <p>
            Create your doctor account and connect with patients
            through a smarter healthcare experience.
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
            <span>Doctor Registration</span>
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
              <Stethoscope size={15} />
              DOCTOR ACCOUNT REGISTRATION
            </div>

            <h1>
              Create your <span>Doctor Account</span>
            </h1>

            <p>
              Complete your professional and personal information
              to join MediConnect as a healthcare provider.
            </p>
          </div>

          <div className="rp-heading-icon">
            <Stethoscope size={34} />
            <span>Doctor</span>
          </div>

        </section>

        {/* Registration Progress */}
        <section className="rp-progress-card">

          <div className="rp-progress-icon">
            <FileUser size={22} />
          </div>

          <div className="rp-progress-content">
            <div className="rp-progress-top">
              <strong>Doctor Registration Information</strong>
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
                <p>Tell us about yourself.</p>
              </div>

              <span className="rp-required-note">
                * Required fields
              </span>

            </div>

            <div className="rp-fields-grid">

              <div className="rp-field">
                <label htmlFor="rd-fullname">
                  Full Name <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <UserRound size={18} />

                  <input
                    id="rd-fullname"
                    name="FullName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="rd-email">
                  Email Address <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <Mail size={18} />

                  <input
                    id="rd-email"
                    name="Email"
                    type="email"
                    placeholder="example@email.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="rd-phone">
                  Phone Number <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <Phone size={18} />

                  <input
                    id="rd-phone"
                    name="PhoneNumber"
                    type="tel"
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="rd-gender">
                  Gender <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <Users size={18} />

                  <select
                    id="rd-gender"
                    name="Gender"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select your gender
                    </option>

                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="rd-birthdate">
                  Date of Birth <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <Calendar size={18} />

                  <input
                    id="rd-birthdate"
                    name="DateOfBirth"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="rd-address">
                  Address <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <MapPin size={18} />

                  <input
                    id="rd-address"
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

          {/* Professional Information */}
          <section className="rp-form-section">

            <div className="rp-section-heading">

              <div className="rp-section-icon professional-section-icon">
                <Briefcase size={21} />
              </div>

              <div>
                <h2>Professional Information</h2>
                <p>Tell patients about your medical specialization and expertise.</p>
              </div>

              <span className="rp-required-note">
                * Required fields
              </span>

            </div>

            <div className="rp-fields-grid">

              <div className="rp-field rp-full-width">
                <label htmlFor="rd-department">
                  Medical Department <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <Stethoscope size={18} />

                  <select
                    id="rd-department"
                    name="DepartmentId"
                    defaultValue=""
                    required
                    disabled={loadingDepartments || departments.length === 0}
                  >
                    <option value="" disabled>
                      {loadingDepartments
                        ? 'Loading departments...'
                        : departments.length === 0
                          ? 'No departments available'
                          : 'Select your medical department'}
                    </option>

                    {departments.map(department => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                {departmentError && (
                  <p className="rd-department-error">
                    {departmentError}
                  </p>
                )}
              </div>

              <div className="rp-field rp-full-width">
                <label htmlFor="rd-about">
                  About Me <span>*</span>
                </label>

                <div className="rp-textarea-wrap">
                  <FileText size={18} />

                  <textarea
                    id="rd-about"
                    name="AboutMe"
                    placeholder="Introduce yourself, describe your medical experience, expertise and the services you provide..."
                    rows={5}
                    required
                  />
                </div>

                <span className="rp-field-hint">
                  Write a short professional introduction that patients can read.
                </span>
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
                <p>Add a professional photo to personalize your account.</p>
              </div>

              <span className="rp-optional-tag">OPTIONAL</span>

            </div>

            <div className="rp-upload-area">

              <div className="rp-image-preview">

                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Doctor profile preview"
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
                    : 'Upload your professional photo'}
                </h3>

                <p>
                  Choose a clear professional image to help patients
                  recognize you. You can skip this step if you prefer.
                </p>

                <div className="rp-upload-actions">

                  <label htmlFor="rd-image-file" className="rp-upload-btn">
                    <Upload size={16} />
                    Choose Image
                  </label>

                  <span>
                    {selectedFileName || 'JPG, PNG or other image formats'}
                  </span>

                </div>

                <input
                  ref={fileInputRef}
                  id="rd-image-file"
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
                <label htmlFor="rd-password">
                  Password <span>*</span>
                </label>

                <div className="rp-input-wrap rp-password-wrap">
                  <Lock size={18} />

                  <input
                    id="rd-password"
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
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="rd-confirm-password">
                  Confirm Password <span>*</span>
                </label>

                <div className="rp-input-wrap rp-password-wrap">
                  <Lock size={18} />

                  <input
                    id="rd-confirm-password"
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
              disabled={loading || loadingDepartments || departments.length === 0}
            >
              {loading ? (
                <>
                  <span className="rp-spinner"></span>
                  Creating Account...
                </>
              ) : (
                <>
                  Create Doctor Account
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
            <h3>Connect your expertise with the people who need it.</h3>

            <p>
              Join MediConnect to manage your clinics, appointments
              and connect with patients through one platform.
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

export default RegisterDoctor
