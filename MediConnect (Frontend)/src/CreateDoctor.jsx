import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  UserRound,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock,
  UsersRound,
  Eye,
  EyeOff,
  Upload,
  X,
  Stethoscope,
  FileText,
  Camera,
  Info,
  Briefcase,
  FileUser,
  BadgeCheck,
  Plus
} from 'lucide-react'
import './CreateDoctor.css'

const CREATE_DOCTOR_API = '/api/Admin/DoctorApi/RegisterDoctor'
const DEPARTMENTS_API = '/api/Admin/DepartmentApi/GetAllDepartments'

function CreateDoctor() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [loading, setLoading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const [departments, setDepartments] = useState([])
  const [loadingDepartments, setLoadingDepartments] = useState(true)
  const [departmentError, setDepartmentError] = useState('')

  const [formError, setFormError] = useState('')
  const [imagePreview, setImagePreview] = useState(null)
  const [selectedFileName, setSelectedFileName] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Load all department pages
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
          `${DEPARTMENTS_API}?${firstParams.toString()}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: '*/*' }
          }
        )

        if (!firstResponse.ok) {
          const message = await firstResponse.text()
          throw new Error(message || 'Failed to load departments.')
        }

        const firstData = await firstResponse.json()

        if (firstData.success === false) {
          throw new Error(firstData.message || 'Failed to load departments.')
        }

        let allDepartments = [...(firstData.departments || [])]

        const totalPages = Math.max(
          1,
          Number(firstData.totalPages) || 1
        )

        if (totalPages > 1) {
          const pageRequests = []

          for (let page = 2; page <= totalPages; page++) {
            const params = new URLSearchParams({
              searchString: '',
              currentSort: '',
              currentPage: String(page)
            })

            pageRequests.push(
              fetch(`${DEPARTMENTS_API}?${params.toString()}`, {
                method: 'GET',
                credentials: 'include',
                headers: { Accept: '*/*' }
              }).then(async response => {
                if (!response.ok) {
                  const message = await response.text()
                  throw new Error(
                    message || `Failed to load departments page ${page}.`
                  )
                }

                const pageData = await response.json()

                if (pageData.success === false) {
                  throw new Error(
                    pageData.message ||
                    `Failed to load departments page ${page}.`
                  )
                }

                return pageData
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

  function handleImageChange(event) {
    const file = event.target.files?.[0]

    if (!file) {
      setImagePreview(null)
      setSelectedFileName('')
      return
    }

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file.')
      event.target.value = ''
      setImagePreview(null)
      setSelectedFileName('')
      return
    }

    setFormError('')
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

  function validatePassword(password) {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/

    return passwordRegex.test(password)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const form = event.currentTarget
    const formData = new FormData(form)

    const password = formData.get('Password')?.toString() || ''
    const confirmPassword =
      formData.get('ConfirmPassword')?.toString() || ''

    if (password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    if (!validatePassword(password)) {
      setFormError(
        'Password must be at least 8 characters and include lowercase, uppercase, number, and special character.'
      )
      return
    }

    const dateOfBirth = formData.get('DateOfBirth')

    if (!dateOfBirth) {
      setFormError('Please enter your date of birth.')
      return
    }

    const parsedDate = new Date(`${dateOfBirth}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
      setFormError('Please enter a valid date of birth.')
      return
    }

    if (parsedDate > new Date()) {
      setFormError('Date of birth cannot be in the future.')
      return
    }

    if (!formData.get('DepartmentId')) {
      setFormError('Please select a medical department.')
      return
    }

    formData.set('DateOfBirth', parsedDate.toISOString())

    const imageFile = fileInputRef.current?.files?.[0]

    if (!imageFile) {
      formData.delete('ImageFile')
    }

    try {
      setLoading(true)

      const response = await fetch(CREATE_DOCTOR_API, {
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

      if (!response.ok || result?.success === false) {
        const errorMessage = Array.isArray(result)
          ? result.join('\n')
          : typeof result === 'string'
            ? result
            : result?.message ||
              result?.title ||
              'Failed to create doctor account.'

        throw new Error(errorMessage)
      }

      alert(
        result?.message || 'Doctor account created successfully!'
      )

      navigate('/admin/doctors')
    } catch (error) {
      console.error('Create Doctor Error:', error)
      setFormError(error.message || 'Something went wrong!')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch('/api/Identity/AccountApi/Logout', {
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
    } catch (error) {
      console.error('Logout Error:', error)
      alert(error.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="admin-page doctor-admin-page create-doctor-page">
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

          <Link to="/admin/patients" className="admin-side-link">
            <Users size={18} />
            <span>Patients</span>
          </Link>

          <Link to="/admin/doctors" className="admin-side-link active">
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

          <a
            href="mailto:support@mediconnect.com"
            className="admin-help-link"
          >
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

      {/* MAIN */}
      <main className="admin-main">
        {/* TOPBAR */}
        <div className="admin-topbar">
          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <Link to="/admin/doctors">Doctors</Link>
            <ChevronRight size={13} />
            <span>Add New Doctor</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="admin-content create-doctor-content">
          <div className="create-doctor-back-row">
            <Link to="/admin/doctors" className="create-doctor-back">
              <ChevronRight size={16} />
              Back to Doctors
            </Link>
          </div>

          {/* PAGE HEADING */}
          <section className="create-doctor-heading">
            <div>
              <div className="create-doctor-eyebrow">
                <Plus size={14} />
                DOCTOR MANAGEMENT
              </div>

              <h1>Create New Doctor</h1>

              <p>
                Add a healthcare professional to your MediConnect
                platform and complete their account information.
              </p>
            </div>

            <div className="create-doctor-heading-icon">
              <Stethoscope size={30} />
            </div>
          </section>

          {/* PROGRESS CARD */}
          <section className="create-doctor-progress">
            <div className="create-doctor-progress-icon">
              <FileUser size={21} />
            </div>

            <div className="create-doctor-progress-content">
              <div className="create-doctor-progress-top">
                <strong>Doctor Information</strong>
                <span>Complete all required fields</span>
              </div>

              <div className="create-doctor-progress-track">
                <div />
              </div>
            </div>

            <div className="create-doctor-progress-step">
              <span>STEP</span>
              <strong>01 / 01</strong>
            </div>
          </section>

          {/* FORM */}
          <form className="rp-form create-doctor-form" onSubmit={handleSubmit}>
            {/* PERSONAL INFORMATION */}
            <section className="rp-form-section">
              <div className="rp-section-heading">
                <div className="rp-section-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>Enter the doctor's personal details.</p>
                </div>

                <span className="rp-required-note">
                  * Required fields
                </span>
              </div>

              <div className="rp-fields-grid">
                <div className="rp-field">
                  <label htmlFor="cd-fullname">
                    Full Name <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <UserRound size={18} />

                    <input
                      id="cd-fullname"
                      name="FullName"
                      type="text"
                      placeholder="Enter doctor's full name"
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="cd-email">
                    Email Address <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Mail size={18} />

                    <input
                      id="cd-email"
                      name="Email"
                      type="email"
                      placeholder="example@email.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="cd-phone">
                    Phone Number <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Phone size={18} />

                    <input
                      id="cd-phone"
                      name="PhoneNumber"
                      type="tel"
                      placeholder="Enter phone number"
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="cd-gender">
                    Gender <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <UsersRound size={18} />

                    <select
                      id="cd-gender"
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
                  <label htmlFor="cd-birthdate">
                    Date of Birth <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Calendar size={18} />

                    <input
                      id="cd-birthdate"
                      name="DateOfBirth"
                      type="date"
                      max={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label htmlFor="cd-address">
                    Address <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <MapPin size={18} />

                    <input
                      id="cd-address"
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

            {/* PROFESSIONAL INFORMATION */}
            <section className="rp-form-section">
              <div className="rp-section-heading">
                <div className="rp-section-icon professional-section-icon">
                  <Briefcase size={21} />
                </div>

                <div>
                  <h2>Professional Information</h2>
                  <p>
                    Specify the doctor's medical department and expertise.
                  </p>
                </div>

                <span className="rp-required-note">
                  * Required fields
                </span>
              </div>

              <div className="rp-fields-grid">
                <div className="rp-field rp-full-width">
                  <label htmlFor="cd-department">
                    Medical Department <span>*</span>
                  </label>

                  <div className="rp-input-wrap">
                    <Stethoscope size={18} />

                    <select
                      id="cd-department"
                      name="DepartmentId"
                      defaultValue=""
                      required
                      disabled={
                        loadingDepartments || departments.length === 0
                      }
                    >
                      <option value="" disabled>
                        {loadingDepartments
                          ? 'Loading departments...'
                          : departments.length === 0
                            ? 'No departments available'
                            : 'Select medical department'}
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
                  <label htmlFor="cd-about">
                    About Me <span>*</span>
                  </label>

                  <div className="rp-textarea-wrap">
                    <FileText size={18} />

                    <textarea
                      id="cd-about"
                      name="AboutMe"
                      placeholder="Introduce the doctor, describe their medical experience, expertise and services..."
                      rows={5}
                      required
                    />
                  </div>

                  <span className="rp-field-hint">
                    This introduction will help patients learn more about the doctor.
                  </span>
                </div>
              </div>
            </section>

            {/* PROFILE PICTURE */}
            <section className="rp-form-section">
              <div className="rp-section-heading">
                <div className="rp-section-icon image-section-icon">
                  <Camera size={21} />
                </div>

                <div>
                  <h2>Profile Picture</h2>
                  <p>Upload a professional photo for the doctor's profile.</p>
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
                      : 'Upload doctor photo'}
                  </h3>

                  <p>
                    Choose a clear professional image. You can skip
                    this step if no photo is available.
                  </p>

                  <div className="rp-upload-actions">
                    <label
                      htmlFor="cd-image-file"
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
                    id="cd-image-file"
                    className="rp-file-input"
                    name="ImageFile"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>
              </div>
            </section>

            {/* ACCOUNT SECURITY */}
            <section className="rp-form-section">
              <div className="rp-section-heading">
                <div className="rp-section-icon security-section-icon">
                  <Lock size={21} />
                </div>

                <div>
                  <h2>Account Security</h2>
                  <p>Create login credentials for the doctor.</p>
                </div>
              </div>

              <div className="rp-fields-grid">
                <div className="rp-field">
                  <label htmlFor="cd-password">
                    Password <span>*</span>
                  </label>

                  <div className="rp-input-wrap rp-password-wrap">
                    <Lock size={18} />

                    <input
                      id="cd-password"
                      name="Password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="rp-toggle-password"
                      onClick={() => setShowPassword(value => !value)}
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
                  <label htmlFor="cd-confirm-password">
                    Confirm Password <span>*</span>
                  </label>

                  <div className="rp-input-wrap rp-password-wrap">
                    <Lock size={18} />

                    <input
                      id="cd-confirm-password"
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
                        setShowConfirmPassword(value => !value)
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
                  Password must contain at least 8 characters, including
                  uppercase and lowercase letters, a number, and a special character.
                </p>
              </div>
            </section>

            {/* ERRORS */}
            {formError && (
              <div className="create-doctor-error" role="alert">
                {formError}
              </div>
            )}

            {/* FORM ACTIONS */}
            <div className="create-doctor-actions">
              <div className="create-doctor-privacy-note">
                <ShieldCheck size={18} />
                <span>Doctor information is handled securely.</span>
              </div>

              <div className="create-doctor-action-buttons">
                <Link
                  to="/admin/doctors"
                  className="create-doctor-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  className="create-doctor-submit"
                  disabled={
                    loading ||
                    loadingDepartments ||
                    departments.length === 0
                  }
                >
                  {loading ? (
                    <>
                      <span className="create-doctor-spinner" />
                      Creating Doctor...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Doctor
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* BOTTOM INFO */}
          <section className="create-doctor-bottom-info">
            <div className="create-doctor-bottom-icon">
              <BadgeCheck size={22} />
            </div>

            <div>
              <strong>Expand your healthcare network</strong>
              <p>
                Add qualified doctors to help patients access better
                healthcare services through MediConnect.
              </p>
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="admin-footer">
          <div className="admin-footer-brand">
            <HeartPulse size={17} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Doctors With Better Healthcare</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>
      </main>
    </div>
  )
}

export default CreateDoctor