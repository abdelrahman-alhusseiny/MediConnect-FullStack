import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  History,
  Bell,
  UserRound,
  HeartPulse,
  ChevronRight,
  LogOut,
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Clock,
  User,
  Phone,
  MapPin,
  Camera,
  Trash2,
  FileText,
  CreditCard,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
} from 'lucide-react'

import './PatientEditAppointment.css'

const API_BASE = 'http://mediconnect3.runasp.net'

const patientLinks = [
  {
    label: 'Dashboard',
    path: '/patient/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Booking',
    path: '/patient/booking',
    icon: Search,
  },
  {
    label: 'Appointments',
    path: '/patient/appointments',
    icon: ClipboardList,
  },
  {
    label: 'History',
    path: '/patient/history',
    icon: History,
  },
  {
    label: 'Notifications',
    path: '/patient/notifications',
    icon: Bell,
  },
  {
    label: 'My Profile',
    path: '/patient/profile',
    icon: UserRound,
  },
]

function PatientEditAppointment() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingImage, setDeletingImage] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    PatientName: '',
    PatientPhoneNumber: '',
    PatientAddress: '',
    PatientGender: '',
    PatientAge: '',
    ReasonForVisit: '',
    PaymentMethod: '',
  })

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [hasCurrentImage, setHasCurrentImage] = useState(false)

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return ''

    if (
      imageUrl.startsWith('http://') ||
      imageUrl.startsWith('https://')
    ) {
      return imageUrl
    }

    return `${API_BASE}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
  }

  const fetchAppointment = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `/api/Patient/AppointmentApi/GetAppointment/${id}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
          cache: 'no-store',
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Failed to load appointment.'
        )
      }

      setAppointment(data)

      setFormData({
        PatientName: data.patientName || '',
        PatientPhoneNumber: data.patientPhoneNumber || '',
        PatientAddress: data.patientAddress || '',
        PatientGender: data.patientGender || '',
        PatientAge: data.patientAge ?? '',
        ReasonForVisit: data.reasonForVisit || '',
        PaymentMethod: data.paymentMethod || '',
      })

      const currentImage = getImageUrl(data.patientDisplayImageUrl)

      setImagePreview(currentImage)
      setHasCurrentImage(Boolean(currentImage))
      setImageFile(null)

    } catch (err) {
      console.error('Load Appointment Error:', err)
      setError(err.message || 'Something went wrong.')

    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchAppointment()
  }, [fetchAppointment])

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  function formatDate(date) {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  function formatTime(time) {
    if (!time) return 'Not available'

    const [hours, minutes] = time.split(':')
    const date = new Date()

    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setError('')
    setSuccess('')
    setImageFile(file)
    setHasCurrentImage(false)
    setImagePreview(URL.createObjectURL(file))
  }

  async function handleDeleteImage() {
    if (
      !appointment ||
      !hasCurrentImage ||
      !appointment.patientDisplayImageUrl
    ) {
      setImageFile(null)
      setImagePreview('')
      setHasCurrentImage(false)
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete the current patient image?'
    )

    if (!confirmed) return

    try {
      setDeletingImage(true)
      setError('')
      setSuccess('')

      const response = await fetch(
        `/api/Patient/AppointmentApi/DeletePatientImage/${id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Failed to delete patient image.'
        )
      }

      setImageFile(null)
      setImagePreview('')
      setHasCurrentImage(false)

      setAppointment((previous) => ({
        ...previous,
        patientDisplayImageUrl: null,
      }))

      setSuccess(
        data?.message || 'Patient image deleted successfully.'
      )

    } catch (err) {
      console.error('Delete Patient Image Error:', err)
      setError(err.message || 'Something went wrong.')

    } finally {
      setDeletingImage(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!appointment?.isPending) {
      setError('Only pending appointments can be edited.')
      return
    }

    if (
      !formData.PatientName.trim() ||
      !formData.PatientPhoneNumber.trim() ||
      !formData.PatientAddress.trim() ||
      !formData.PatientGender ||
      formData.PatientAge === '' ||
      !formData.ReasonForVisit.trim() ||
      !formData.PaymentMethod
    ) {
      setError('Please complete all required fields.')
      return
    }

    const age = Number(formData.PatientAge)

    if (!Number.isInteger(age) || age < 1 || age > 120) {
      setError('Please enter a valid patient age.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const body = new FormData()

      body.append('PatientName', formData.PatientName.trim())
      body.append(
        'PatientPhoneNumber',
        formData.PatientPhoneNumber.trim()
      )
      body.append('PatientAddress', formData.PatientAddress.trim())
      body.append('PatientGender', formData.PatientGender)
      body.append('PatientAge', String(age))
      body.append('ReasonForVisit', formData.ReasonForVisit.trim())
      body.append('PaymentMethod', formData.PaymentMethod)

      if (imageFile) {
        body.append('ImageFile', imageFile)
      }

      const response = await fetch(
        `/api/Patient/AppointmentApi/EditAppointment/${id}`,
        {
          method: 'PUT',
          credentials: 'include',
          body,
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Failed to update appointment.'
        )
      }

      setSuccess(
        data?.message || 'Appointment updated successfully.'
      )

      window.setTimeout(() => {
        navigate(`/patient/appointments/${id}`)
      }, 1000)

    } catch (err) {
      console.error('Edit Appointment Error:', err)
      setError(err.message || 'Something went wrong.')

    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(
        `/api/Identity/AccountApi/Logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Logout failed.')
      }

      sessionStorage.removeItem('userRole')
      navigate('/login')

    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong.')

    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="patient-page patient-edit-appointment-page">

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

          {patientLinks.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`patient-side-link ${
                  item.label === 'Appointments' ? 'active' : ''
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
            {loggingOut ? 'LOGGING OUT...' : 'LOGOUT'}
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>

        </div>

      </aside>

      {/* Main Workspace */}
      <main className="patient-main">

        {/* Topbar */}
        <header className="patient-topbar">

          <div className="patient-breadcrumb">

            <Link to="/patient/dashboard">
              Workspace
            </Link>

            <ChevronRight size={14} />

            <Link to="/patient/appointments">
              Appointments
            </Link>

            <ChevronRight size={14} />

            <span>Edit Appointment</span>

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

          <div className="edit-appointment-container">

            {/* Page Heading */}
            <section className="edit-page-heading">

              <div className="edit-heading-copy">

                <span className="edit-heading-eyebrow">
                  APPOINTMENT MANAGEMENT
                </span>

                <h1>Edit Appointment</h1>

                <p>
                  Update your patient information and appointment
                  preferences.
                </p>

              </div>

              <Link
                to={`/patient/appointments/${id}`}
                className="edit-heading-back"
              >
                <ArrowLeft size={17} />
                Back to Details
              </Link>

            </section>

            {/* Loading State */}
            {loading && (

              <div className="edit-appointment-state">

                <div className="edit-state-icon">
                  <LoaderCircle
                    className="edit-spinner"
                    size={34}
                  />
                </div>

                <h3>Loading Appointment</h3>

                <p>
                  Please wait while we retrieve your appointment
                  information.
                </p>

              </div>

            )}

            {/* Load Error */}
            {!loading && error && !appointment && (

              <div className="edit-appointment-state edit-error-state">

                <div className="edit-state-icon edit-error-icon">
                  <AlertCircle size={30} />
                </div>

                <h3>Unable to Load Appointment</h3>

                <p>{error}</p>

                <button
                  type="button"
                  onClick={fetchAppointment}
                  className="edit-retry-button"
                >
                  Try Again
                </button>

              </div>

            )}

            {/* Appointment Not Editable */}
            {!loading &&
              appointment &&
              appointment.isPending !== true && (

                <div className="edit-appointment-state edit-error-state">

                  <div className="edit-state-icon edit-error-icon">
                    <AlertCircle size={30} />
                  </div>

                  <h3>Appointment Cannot Be Edited</h3>

                  <p>
                    Only pending appointments can be edited.
                  </p>

                  <Link
                    to={`/patient/appointments/${id}`}
                    className="edit-retry-button"
                  >
                    <ArrowLeft size={16} />
                    Back to Appointment Details
                  </Link>

                </div>

              )}

            {/* Edit Form */}
            {!loading &&
              appointment &&
              appointment.isPending === true && (

                <form
                  className="edit-appointment-form"
                  onSubmit={handleSubmit}
                >

                  {/* Appointment Summary */}
                  <section className="edit-appointment-overview">

                    <div className="edit-overview-main">

                      <div className="edit-overview-icon">
                        <CalendarCheck size={25} />
                      </div>

                      <div className="edit-overview-copy">

                        <span>APPOINTMENT REFERENCE</span>

                        <h2>
                          Appointment #{appointment.id}
                        </h2>

                        <p>
                          Review the booking details before making
                          your changes.
                        </p>

                      </div>

                    </div>

                    <div className="edit-overview-status">
                      <span>STATUS</span>
                      <strong>
                        <span className="edit-status-dot" />
                        Pending
                      </strong>
                    </div>

                    <div className="edit-overview-details">

                      <div>
                        <span>Doctor</span>
                        <strong>
                          {appointment.doctorName || 'Not available'}
                        </strong>
                      </div>

                      <div>
                        <span>Clinic</span>
                        <strong>
                          {appointment.clinicName || 'Not available'}
                        </strong>
                      </div>

                      <div>
                        <span>Appointment Date</span>
                        <strong>
                          {formatDate(appointment.appointmentDate)}
                        </strong>
                      </div>

                      <div>
                        <span>Appointment Time</span>
                        <strong>
                          {formatTime(appointment.appointmentTime)}
                        </strong>
                      </div>

                    </div>

                  </section>

                  {/* Form Messages */}
                  {error && (
                    <div className="edit-form-message edit-form-error">
                      <AlertCircle size={18} />
                      <span>{error}</span>
                    </div>
                  )}

                  {success && (
                    <div className="edit-form-message edit-form-success">
                      <CheckCircle size={18} />
                      <span>{success}</span>
                    </div>
                  )}

                  {/* Patient Image */}
                  <section className="edit-form-section">

                    <div className="edit-section-heading">

                      <div className="edit-section-icon">
                        <Camera size={20} />
                      </div>

                      <div>
                        <span>PROFILE PHOTO</span>
                        <h2>Patient Image</h2>
                        <p>
                          Upload or update the image associated with
                          this appointment.
                        </p>
                      </div>

                    </div>

                    <div className="edit-image-content">

                      <div className="edit-image-preview">

                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Patient preview"
                          />
                        ) : (
                          <User size={38} />
                        )}

                      </div>

                      <div className="edit-image-actions">

                        <label
                          htmlFor="appointment-patient-image"
                          className="edit-image-upload"
                        >
                          <Camera size={17} />
                          Choose Image
                        </label>

                        <input
                          id="appointment-patient-image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          hidden
                        />

                        {imagePreview && (
                          <button
                            type="button"
                            className="edit-image-delete"
                            onClick={handleDeleteImage}
                            disabled={deletingImage}
                          >
                            {deletingImage ? (
                              <LoaderCircle
                                className="edit-spinner"
                                size={16}
                              />
                            ) : (
                              <Trash2 size={16} />
                            )}

                            {deletingImage
                              ? 'Deleting...'
                              : 'Delete Image'}
                          </button>
                        )}

                        <p>
                          JPG, PNG or other image formats. Maximum
                          size: 5 MB.
                        </p>

                      </div>

                    </div>

                  </section>

                  {/* Patient Information */}
                  <section className="edit-form-section">

                    <div className="edit-section-heading">

                      <div className="edit-section-icon">
                        <User size={20} />
                      </div>

                      <div>
                        <span>PERSONAL DETAILS</span>
                        <h2>Patient Information</h2>
                        <p>
                          Update the personal details for this
                          appointment.
                        </p>
                      </div>

                    </div>

                    <div className="edit-form-grid">

                      <div className="edit-form-group">

                        <label htmlFor="PatientName">
                          Patient Name <span>*</span>
                        </label>

                        <div className="edit-input-wrapper">
                          <User size={17} />

                          <input
                            id="PatientName"
                            name="PatientName"
                            type="text"
                            placeholder="Enter patient name"
                            value={formData.PatientName}
                            onChange={handleChange}
                            required
                          />
                        </div>

                      </div>

                      <div className="edit-form-group">

                        <label htmlFor="PatientPhoneNumber">
                          Phone Number <span>*</span>
                        </label>

                        <div className="edit-input-wrapper">
                          <Phone size={17} />

                          <input
                            id="PatientPhoneNumber"
                            name="PatientPhoneNumber"
                            type="tel"
                            placeholder="Enter phone number"
                            value={formData.PatientPhoneNumber}
                            onChange={handleChange}
                            required
                          />
                        </div>

                      </div>

                      <div className="edit-form-group">

                        <label htmlFor="PatientAddress">
                          Address <span>*</span>
                        </label>

                        <div className="edit-input-wrapper">
                          <MapPin size={17} />

                          <input
                            id="PatientAddress"
                            name="PatientAddress"
                            type="text"
                            placeholder="Enter patient address"
                            value={formData.PatientAddress}
                            onChange={handleChange}
                            required
                          />
                        </div>

                      </div>

                      <div className="edit-form-group">

                        <label htmlFor="PatientGender">
                          Gender <span>*</span>
                        </label>

                        <select
                          id="PatientGender"
                          name="PatientGender"
                          value={formData.PatientGender}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>

                      </div>

                      <div className="edit-form-group">

                        <label htmlFor="PatientAge">
                          Age <span>*</span>
                        </label>

                        <div className="edit-input-wrapper">
                          <CalendarDays size={17} />

                          <input
                            id="PatientAge"
                            name="PatientAge"
                            type="number"
                            min="1"
                            max="120"
                            placeholder="Enter patient age"
                            value={formData.PatientAge}
                            onChange={handleChange}
                            required
                          />
                        </div>

                      </div>

                    </div>

                  </section>

                  {/* Visit Information */}
                  <section className="edit-form-section">

                    <div className="edit-section-heading">

                      <div className="edit-section-icon">
                        <FileText size={20} />
                      </div>

                      <div>
                        <span>MEDICAL INFORMATION</span>
                        <h2>Visit Information</h2>
                        <p>
                          Provide the reason for this medical visit.
                        </p>
                      </div>

                    </div>

                    <div className="edit-form-group">

                      <label htmlFor="ReasonForVisit">
                        Reason for Visit <span>*</span>
                      </label>

                      <textarea
                        id="ReasonForVisit"
                        name="ReasonForVisit"
                        rows="4"
                        placeholder="Describe the reason for your appointment..."
                        value={formData.ReasonForVisit}
                        onChange={handleChange}
                        required
                      />

                    </div>

                  </section>

                  {/* Payment Method */}
                  <section className="edit-form-section">

                    <div className="edit-section-heading">

                      <div className="edit-section-icon">
                        <CreditCard size={20} />
                      </div>

                      <div>
                        <span>PAYMENT PREFERENCE</span>
                        <h2>Payment Method</h2>
                        <p>
                          Choose how you would like to pay for your
                          consultation.
                        </p>
                      </div>

                    </div>

                    <div className="edit-payment-options">

                      <label
                        className={`edit-payment-option ${
                          formData.PaymentMethod === 'Cash'
                            ? 'selected'
                            : ''
                        }`}
                      >

                        <input
                          type="radio"
                          name="PaymentMethod"
                          value="Cash"
                          checked={formData.PaymentMethod === 'Cash'}
                          onChange={handleChange}
                        />

                        <span className="edit-payment-option-icon">
                          <CreditCard size={19} />
                        </span>

                        <span className="edit-payment-option-copy">
                          <strong>Cash</strong>
                          <small>Pay at the clinic</small>
                        </span>

                        <span className="edit-payment-check">
                          <CheckCircle size={18} />
                        </span>

                      </label>

                      <label
                        className={`edit-payment-option ${
                          formData.PaymentMethod === 'Online'
                            ? 'selected'
                            : ''
                        }`}
                      >

                        <input
                          type="radio"
                          name="PaymentMethod"
                          value="Online"
                          checked={formData.PaymentMethod === 'Online'}
                          onChange={handleChange}
                        />

                        <span className="edit-payment-option-icon">
                          <CreditCard size={19} />
                        </span>

                        <span className="edit-payment-option-copy">
                          <strong>Online</strong>
                          <small>Pay electronically</small>
                        </span>

                        <span className="edit-payment-check">
                          <CheckCircle size={18} />
                        </span>

                      </label>

                    </div>

                  </section>

                  {/* Form Actions */}
                  <section className="edit-form-actions">

                    <div className="edit-actions-note">
                      <ShieldCheck size={18} />
                      <span>
                        Your appointment information will be updated
                        securely.
                      </span>
                    </div>

                    <div className="edit-appointment-actions">

                      <Link
                        to={`/patient/appointments/${id}`}
                        className="edit-cancel-button"
                      >
                        Cancel
                      </Link>

                      <button
                        type="submit"
                        className="edit-save-button"
                        disabled={saving || deletingImage}
                      >
                        {saving ? (
                          <LoaderCircle
                            className="edit-spinner"
                            size={18}
                          />
                        ) : (
                          <Save size={18} />
                        )}

                        {saving ? 'Saving Changes...' : 'Save Changes'}
                      </button>

                    </div>

                  </section>

                </form>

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

export default PatientEditAppointment