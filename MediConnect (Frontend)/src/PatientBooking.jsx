
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  User,
  Stethoscope,
  CreditCard,
  FileText,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  LogOut,
  ArrowLeft,
  LayoutDashboard,
  ClipboardList,
  History,
  Bell,
  UserRound,
  Users,
  Upload,
  HeartPulse,
  ChevronRight,
  ShieldCheck,
  Activity,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react'
import './PatientBooking.css'

const API_BASE = 'http://mediconnect3.runasp.net'

function PatientBooking() {
  const { scheduleId } = useParams()
  const navigate = useNavigate()

  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reasonForVisit, setReasonForVisit] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [bookingType, setBookingType] = useState('Myself')

  const [otherPatient, setOtherPatient] = useState({
    name: '',
    phoneNumber: '',
    address: '',
    gender: 'Male',
    age: '',
    imageFile: null,
  })

  const [submitting, setSubmitting] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [bookingResult, setBookingResult] = useState(null)

  const patientLinks = [
    {
      label: 'Dashboard',
      path: '/patient/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Booking',
      path: '/patient/booking',
      icon: CalendarCheck,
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

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `/api/Patient/BookingApi/AppointmentSummary/${scheduleId}`,
          {
            method: 'GET',
            credentials: 'include',
          }
        )

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? 'Your session has expired. Please login again.'
              : `Failed to load booking summary (${response.status}).`
          )
        }

        const data = await response.json()
        setSummary(data)
      } catch (err) {
        setError(
          err.message ||
            'Something went wrong while loading booking details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSummary()
  }, [scheduleId])

  const formatTime = (time) => {
    if (!time) return 'N/A'

    const parts = time.split(':')
    const hours = Number(parts[0])
    const minutes = Number(parts[1])

    const date = new Date()
    date.setHours(hours, minutes, 0, 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatDate = (dateValue) => {
    if (!dateValue) return 'N/A'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return dateValue

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatGender = (gender) => gender || 'N/A'

  const handleOtherPatientChange = (e) => {
    const { name, value } = e.target

    setOtherPatient((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null

    if (file && !file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      e.target.value = ''
      return
    }

    setOtherPatient((previous) => ({
      ...previous,
      imageFile: file,
    }))

    setError('')
  }

  const handleLogout = async () => {
    try {
      await fetch(`/api/Identity/AccountApi/Logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch (err) {
      console.error('Logout error:', err)
    }

    sessionStorage.removeItem('userRole')
    navigate('/login')
  }

  const readResponse = async (response) => {
    const responseText = await response.text()

    if (!responseText) return null

    try {
      return JSON.parse(responseText)
    } catch {
      return responseText
    }
  }

  const getErrorMessage = (data, status) => {
    if (typeof data === 'string' && data.trim()) return data

    if (data?.message) return data.message
    if (data?.title) return data.title
    if (data?.detail) return data.detail

    if (data?.errors) {
      return Object.values(data.errors).flat().join(' ')
    }

    return `Booking failed (${status}). Please try again.`
  }

  const validateBooking = () => {
    if (!reasonForVisit.trim()) {
      return 'Please enter your reason for visit.'
    }

    if (bookingType === 'Other') {
      if (!otherPatient.name.trim()) {
        return 'Please enter the other patient name.'
      }

      if (!otherPatient.phoneNumber.trim()) {
        return 'Please enter the other patient phone number.'
      }

      if (!otherPatient.address.trim()) {
        return 'Please enter the other patient address.'
      }

      if (!otherPatient.age || Number(otherPatient.age) <= 0) {
        return 'Please enter a valid patient age.'
      }

      if (!Number.isInteger(Number(otherPatient.age))) {
        return 'Patient age must be a whole number.'
      }
    }

    return ''
  }

  const handleBooking = async (e) => {
    e.preventDefault()

    const validationError = validateBooking()

    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setSubmitting(true)

    try {
      let endpoint
      let requestOptions

      if (bookingType === 'Myself') {
        endpoint = `/api/Patient/BookingApi/BookAppointment/${scheduleId}`

        requestOptions = {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            accept: '*/*',
          },
          body: JSON.stringify({
            reasonForVisit: reasonForVisit.trim(),
            paymentMethod,
          }),
        }
      } else {
        endpoint = `/api/Patient/BookingApi/BookForOther/${scheduleId}`

        const formData = new FormData()

        formData.append('PatientName', otherPatient.name.trim())
        formData.append(
          'PatientPhoneNumber',
          otherPatient.phoneNumber.trim()
        )
        formData.append('PatientAddress', otherPatient.address.trim())
        formData.append('PatientGender', otherPatient.gender)
        formData.append('PatientAge', String(Number(otherPatient.age)))
        formData.append('ReasonForVisit', reasonForVisit.trim())
        formData.append('PaymentMethod', paymentMethod)

        if (otherPatient.imageFile) {
          formData.append('ImageFile', otherPatient.imageFile)
        }

        requestOptions = {
          method: 'POST',
          credentials: 'include',
          headers: {
            accept: '*/*',
          },
          body: formData,
        }
      }

      const response = await fetch(endpoint, requestOptions)
      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(getErrorMessage(data, response.status))
      }

      setBookingResult(data)

      const message =
        typeof data === 'string'
          ? data
          : data?.message || 'Your appointment has been booked successfully.'

      setSuccessMessage(message)
      setBookingSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to book the appointment.')
    } finally {
      setSubmitting(false)
    }
  }

  const doctorImage = summary?.doctorDisplayImageUrl
    ? `${API_BASE}${summary.doctorDisplayImageUrl}`
    : null

  const patientImage = summary?.patientDisplayImageUrl
    ? `${API_BASE}${summary.patientDisplayImageUrl}`
    : null

  const successAppointmentDate =
    bookingResult?.appointmentDate || summary?.appointmentDate

  const successAppointmentTime =
    bookingResult?.appointmentTime || summary?.appointmentTime

  const successAppointmentId = bookingResult?.appointmentId
  const successStatus = bookingResult?.status || 'Pending'

  return (
    <div className="patient-booking-page">

      {/* SIDEBAR */}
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
            const isActive = item.path === '/patient/booking'

            return (
              <Link
                to={item.path}
                key={item.path}
                className={`patient-side-link ${
                  isActive ? 'active' : ''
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
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>

        </div>

      </aside>

      {/* MAIN */}
      <main className="patient-main">

        {/* TOPBAR */}
        <div className="patient-topbar">

          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <span>Booking</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>

            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>

        </div>

        {/* CONTENT */}
        <div className="patient-content">

          <div className="patient-booking-page-heading">

            <Link
              to="#"
              className="patient-booking-back"
              onClick={(e) => {
                e.preventDefault()
                navigate(-1)
              }}
            >
              <ArrowLeft size={16} />
              Back to Clinics &amp; Schedules
            </Link>

            <div className="patient-booking-heading">
              <div className="patient-booking-eyebrow">
                <Activity size={14} />
                APPOINTMENT BOOKING
              </div>

              <h1>Confirm Your Appointment</h1>

              <p>
                Review your appointment details and complete your booking
                through your MediConnect workspace.
              </p>
            </div>

          </div>

          {loading && (
            <div className="patient-booking-state">
              <LoaderCircle
                className="patient-booking-spinner"
                size={38}
              />
              <p>Loading appointment details...</p>
            </div>
          )}

          {!loading && error && !summary && (
            <div className="patient-booking-error-state">
              <AlertCircle size={30} />
              <h3>Unable to Load Booking Details</h3>
              <p>{error}</p>
              <button onClick={() => navigate(-1)}>
                <ArrowLeft size={16} />
                Go Back
              </button>
            </div>
          )}

          {!loading && summary && !bookingSuccess && (
            <form onSubmit={handleBooking} className="patient-booking-form">

              {/* DOCTOR */}
              <section className="patient-booking-card">

                <div className="patient-booking-section-title">
                  <div className="patient-booking-section-icon">
                    <Stethoscope size={19} />
                  </div>

                  <div>
                    <span>YOUR HEALTHCARE PROVIDER</span>
                    <h2>Doctor Information</h2>
                  </div>
                </div>

                <div className="patient-booking-doctor">

                  {doctorImage ? (
                    <img
                      src={doctorImage}
                      alt={summary.doctorName}
                      className="patient-booking-doctor-image"
                    />
                  ) : (
                    <div className="patient-booking-doctor-placeholder">
                      <UserRound size={38} />
                    </div>
                  )}

                  <div className="patient-booking-doctor-info">
                    <h3>{summary.doctorName}</h3>
                    <p>{summary.departmentName}</p>

                    <span>
                      <User size={15} />
                      {summary.doctorAge != null
                        ? `${summary.doctorAge} years old`
                        : 'Age not available'}
                    </span>
                  </div>

                  <div className="patient-booking-doctor-badge">
                    <ShieldCheck size={15} />
                    Doctor Details
                  </div>

                </div>

                {summary.doctorAboutMe && (
                  <div className="patient-booking-about">
                    <h4>About Doctor</h4>
                    <p>{summary.doctorAboutMe}</p>
                  </div>
                )}

              </section>

              {/* CLINIC */}
              <section className="patient-booking-card">

                <div className="patient-booking-section-title">
                  <div className="patient-booking-section-icon">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <span>VISIT LOCATION</span>
                    <h2>Clinic Information</h2>
                  </div>
                </div>

                <div className="patient-booking-clinic-details">

                  <div className="patient-booking-info-row">
                    <MapPin size={19} />

                    <div>
                      <strong>{summary.clinicName}</strong>
                      <p>{summary.clinicAddress}</p>
                    </div>
                  </div>

                  <div className="patient-booking-info-row">
                    <Phone size={19} />

                    <div>
                      <strong>Clinic Phone</strong>
                      <p>{summary.clinicPhoneNumber || 'Not available'}</p>
                    </div>
                  </div>

                </div>

              </section>

              {/* SCHEDULE */}
              <section className="patient-booking-card">

                <div className="patient-booking-section-title">
                  <div className="patient-booking-section-icon">
                    <CalendarDays size={19} />
                  </div>

                  <div>
                    <span>APPOINTMENT TIMING</span>
                    <h2>Schedule Details</h2>
                  </div>
                </div>

                <div className="patient-booking-schedule-grid">

                  <div className="patient-booking-schedule-item">
                    <div className="patient-booking-schedule-icon">
                      <CalendarDays size={19} />
                    </div>

                    <div>
                      <label>Day</label>
                      <strong>{summary.scheduleDayOfWeek}</strong>
                    </div>
                  </div>

                  <div className="patient-booking-schedule-item">
                    <div className="patient-booking-schedule-icon">
                      <Clock size={19} />
                    </div>

                    <div>
                      <label>Working Hours</label>
                      <strong>
                        {formatTime(summary.scheduleStartTime)} -{' '}
                        {formatTime(summary.scheduleEndTime)}
                      </strong>
                    </div>
                  </div>

                  <div className="patient-booking-schedule-item">
                    <div className="patient-booking-schedule-icon">
                      <Activity size={19} />
                    </div>

                    <div>
                      <label>Appointment Duration</label>
                      <strong>
                        {summary.appointmentDuration} Minutes
                      </strong>
                    </div>
                  </div>

                </div>

                {summary.scheduleNotes && (
                  <div className="patient-booking-notes">
                    <strong>Schedule Notes</strong>
                    <p>{summary.scheduleNotes}</p>
                  </div>
                )}

              </section>

              {/* PRICE */}
              <section className="patient-booking-price-card">

                <div className="patient-booking-price-content">

                  <div className="patient-booking-price-icon">
                    <CreditCard size={23} />
                  </div>

                  <div>
                    <span>CONSULTATION FEE</span>
                    <h2>Consultation Price</h2>
                    <p>Consultation fee for this appointment</p>
                  </div>

                </div>

                <div className="patient-booking-price">
                  {summary.consultationPrice}
                  <span>EGP</span>
                </div>

              </section>

              {/* BOOKING TYPE */}
              <section className="patient-booking-card">

                <div className="patient-booking-section-title">
                  <div className="patient-booking-section-icon">
                    <Users size={19} />
                  </div>

                  <div>
                    <span>BOOKING PREFERENCE</span>
                    <h2>Who Is This Appointment For?</h2>
                  </div>
                </div>

                <p className="patient-booking-description">
                  Choose whether you are booking for yourself or for another
                  person.
                </p>

                <div className="patient-booking-type-options">

                  <label
                    className={`patient-booking-type-option ${
                      bookingType === 'Myself' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="bookingType"
                      value="Myself"
                      checked={bookingType === 'Myself'}
                      onChange={() => {
                        setBookingType('Myself')
                        setError('')
                      }}
                    />

                    <div className="patient-booking-choice-icon">
                      <User size={23} />
                    </div>

                    <span>
                      <strong>Myself</strong>
                      <small>Book an appointment for my account</small>
                    </span>

                    {bookingType === 'Myself' && (
                      <CheckCircle className="patient-booking-choice-check" size={19} />
                    )}
                  </label>

                  <label
                    className={`patient-booking-type-option ${
                      bookingType === 'Other' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="bookingType"
                      value="Other"
                      checked={bookingType === 'Other'}
                      onChange={() => {
                        setBookingType('Other')
                        setError('')
                      }}
                    />

                    <div className="patient-booking-choice-icon">
                      <Users size={23} />
                    </div>

                    <span>
                      <strong>Someone Else</strong>
                      <small>Book an appointment for another person</small>
                    </span>

                    {bookingType === 'Other' && (
                      <CheckCircle className="patient-booking-choice-check" size={19} />
                    )}
                  </label>

                </div>

              </section>

              {/* CURRENT PATIENT */}
              {bookingType === 'Myself' && (
                <section className="patient-booking-card">

                  <div className="patient-booking-section-title">
                    <div className="patient-booking-section-icon">
                      <User size={19} />
                    </div>

                    <div>
                      <span>YOUR ACCOUNT DETAILS</span>
                      <h2>Your Patient Information</h2>
                    </div>
                  </div>

                  <div className="patient-booking-patient">

                    {patientImage ? (
                      <img
                        src={patientImage}
                        alt={summary.patientName}
                        className="patient-booking-patient-image"
                      />
                    ) : (
                      <div className="patient-booking-patient-placeholder">
                        <UserRound size={30} />
                      </div>
                    )}

                    <div className="patient-booking-patient-details">

                      <h3>{summary.patientName}</h3>

                      <div className="patient-booking-patient-grid">

                        <div>
                          <label>Phone</label>
                          <p>{summary.patientPhoneNumber || 'N/A'}</p>
                        </div>

                        <div>
                          <label>Age</label>
                          <p>
                            {summary.patientAge != null
                              ? `${summary.patientAge} years`
                              : 'N/A'}
                          </p>
                        </div>

                        <div>
                          <label>Gender</label>
                          <p>{formatGender(summary.patientGender)}</p>
                        </div>

                        <div>
                          <label>Address</label>
                          <p>{summary.patientAddress || 'N/A'}</p>
                        </div>

                      </div>

                    </div>

                  </div>

                </section>
              )}

              {/* OTHER PATIENT */}
              {bookingType === 'Other' && (
                <section className="patient-booking-card">

                  <div className="patient-booking-section-title">
                    <div className="patient-booking-section-icon">
                      <Users size={19} />
                    </div>

                    <div>
                      <span>ADDITIONAL PATIENT DETAILS</span>
                      <h2>Other Patient Information</h2>
                    </div>
                  </div>

                  <p className="patient-booking-description">
                    Enter the details of the person who will attend this
                    appointment.
                  </p>

                  <div className="patient-booking-other-grid">

                    <div className="patient-booking-input-group">
                      <label htmlFor="otherPatientName">Full Name *</label>

                      <input
                        id="otherPatientName"
                        name="name"
                        type="text"
                        value={otherPatient.name}
                        onChange={handleOtherPatientChange}
                        placeholder="Enter patient's full name"
                        maxLength={150}
                        required
                      />
                    </div>

                    <div className="patient-booking-input-group">
                      <label htmlFor="otherPatientPhone">Phone Number *</label>

                      <input
                        id="otherPatientPhone"
                        name="phoneNumber"
                        type="tel"
                        value={otherPatient.phoneNumber}
                        onChange={handleOtherPatientChange}
                        placeholder="Enter phone number"
                        maxLength={30}
                        required
                      />
                    </div>

                    <div className="patient-booking-input-group">
                      <label htmlFor="otherPatientAge">Age *</label>

                      <input
                        id="otherPatientAge"
                        name="age"
                        type="number"
                        min="1"
                        max="120"
                        step="1"
                        value={otherPatient.age}
                        onChange={handleOtherPatientChange}
                        placeholder="Enter age"
                        required
                      />
                    </div>

                    <div className="patient-booking-input-group">
                      <label htmlFor="otherPatientGender">Gender *</label>

                      <select
                        id="otherPatientGender"
                        name="gender"
                        value={otherPatient.gender}
                        onChange={handleOtherPatientChange}
                        required
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>

                    <div className="patient-booking-input-group full-width">
                      <label htmlFor="otherPatientAddress">Address *</label>

                      <input
                        id="otherPatientAddress"
                        name="address"
                        type="text"
                        value={otherPatient.address}
                        onChange={handleOtherPatientChange}
                        placeholder="Enter patient's address"
                        maxLength={250}
                        required
                      />
                    </div>

                    <div className="patient-booking-input-group full-width">
                      <label htmlFor="otherPatientImage">
                        Patient Image (Optional)
                      </label>

                      <label
                        htmlFor="otherPatientImage"
                        className="patient-booking-file-label"
                      >
                        <Upload size={19} />
                        <span>
                          {otherPatient.imageFile
                            ? otherPatient.imageFile.name
                            : 'Choose an image'}
                        </span>
                      </label>

                      <input
                        id="otherPatientImage"
                        className="patient-booking-file-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                      />

                      <small className="patient-booking-input-hint">
                        You can leave this field empty if you do not have an
                        image.
                      </small>
                    </div>

                  </div>

                </section>
              )}

              {/* REASON */}
              <section className="patient-booking-card">

                <div className="patient-booking-section-title">
                  <div className="patient-booking-section-icon">
                    <FileText size={19} />
                  </div>

                  <div>
                    <span>MEDICAL INFORMATION</span>
                    <h2>Reason for Visit</h2>
                  </div>
                </div>

                <label
                  className="patient-booking-field-label"
                  htmlFor="reasonForVisit"
                >
                  Describe why you want to visit the doctor
                  <span>*</span>
                </label>

                <textarea
                  id="reasonForVisit"
                  className="patient-booking-reason"
                  value={reasonForVisit}
                  onChange={(e) => {
                    setReasonForVisit(e.target.value)
                    setError('')
                  }}
                  placeholder="Describe your symptoms or reason for consultation..."
                  rows={5}
                  maxLength={1000}
                  required
                />

                <div className="patient-booking-character-count">
                  {reasonForVisit.length}/1000
                </div>

              </section>

              {/* PAYMENT */}
              <section className="patient-booking-card">

                <div className="patient-booking-section-title">
                  <div className="patient-booking-section-icon">
                    <CreditCard size={19} />
                  </div>

                  <div>
                    <span>PAYMENT PREFERENCE</span>
                    <h2>Payment Method</h2>
                  </div>
                </div>

                <p className="patient-booking-description">
                  Choose how you prefer to pay. Payment will be completed
                  later after the doctor confirms your appointment.
                </p>

                <div className="patient-booking-payment-options">

                  <label
                    className={`patient-booking-payment-option ${
                      paymentMethod === 'Cash' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Cash"
                      checked={paymentMethod === 'Cash'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />

                    <div className="patient-booking-payment-icon">
                      <CreditCard size={22} />
                    </div>

                    <div className="patient-booking-payment-text">
                      <strong>Cash</strong>
                      <p>Pay at the clinic</p>
                    </div>

                    {paymentMethod === 'Cash' && (
                      <CheckCircle size={18} className="patient-booking-choice-check" />
                    )}
                  </label>

                  <label
                    className={`patient-booking-payment-option ${
                      paymentMethod === 'Online' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Online"
                      checked={paymentMethod === 'Online'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />

                    <div className="patient-booking-payment-icon">
                      <CreditCard size={22} />
                    </div>

                    <div className="patient-booking-payment-text">
                      <strong>Online</strong>
                      <p>Pay online after doctor confirmation</p>
                    </div>

                    {paymentMethod === 'Online' && (
                      <CheckCircle size={18} className="patient-booking-choice-check" />
                    )}
                  </label>

                </div>

              </section>

              {/* ERROR */}
              {error && (
                <div className="patient-booking-inline-error">
                  <AlertCircle size={19} />
                  <p>{error}</p>
                </div>
              )}

              {/* SUBMIT */}
              <div className="patient-booking-submit-container">

                <button
                  type="submit"
                  className="patient-booking-submit-btn"
                  disabled={submitting || !reasonForVisit.trim()}
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        className="patient-booking-spinner"
                        size={19}
                      />
                      Booking...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={19} />
                      Confirm Booking
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <p className="patient-booking-submit-note">
                  Your appointment will be submitted to the doctor for
                  confirmation.
                </p>

              </div>

            </form>
          )}

          {/* SUCCESS */}
          {!loading && bookingSuccess && (
            <div className="patient-booking-success-card">

              <div className="patient-booking-success-icon">
                <CheckCircle size={58} />
              </div>

              <div className="patient-booking-success-eyebrow">
                BOOKING REQUEST SUBMITTED
              </div>

              <h2>Appointment Booked Successfully!</h2>

              <p className="patient-booking-success-message">
                {successMessage ||
                  'Your appointment request has been submitted successfully.'}
              </p>

              <div className="patient-booking-success-details">

                {successAppointmentId != null && (
                  <div>
                    <strong>Appointment ID</strong>
                    <span>#{successAppointmentId}</span>
                  </div>
                )}

                <div>
                  <strong>Doctor</strong>
                  <span>{summary?.doctorName}</span>
                </div>

                <div>
                  <strong>Clinic</strong>
                  <span>{summary?.clinicName}</span>
                </div>

                <div>
                  <strong>Booked For</strong>
                  <span>
                    {bookingType === 'Myself'
                      ? summary?.patientName
                      : otherPatient.name}
                  </span>
                </div>

                {successAppointmentDate && (
                  <div>
                    <strong>Appointment Date</strong>
                    <span>{formatDate(successAppointmentDate)}</span>
                  </div>
                )}

                {successAppointmentTime && (
                  <div>
                    <strong>Appointment Time</strong>
                    <span>{formatTime(successAppointmentTime)}</span>
                  </div>
                )}

                <div>
                  <strong>Payment Method</strong>
                  <span>{paymentMethod}</span>
                </div>

                <div>
                  <strong>Status</strong>
                  <span className="patient-booking-pending-status">
                    {successStatus === 'Pending'
                      ? 'Waiting for Doctor Confirmation'
                      : successStatus}
                  </span>
                </div>

              </div>

              <div className="patient-booking-success-note">
                <ShieldCheck size={19} />
                <p>
                  Payment will not be processed now. You can complete online
                  payment later after the doctor confirms your appointment.
                </p>
              </div>

              <div className="patient-booking-success-buttons">

                <Link
                  to="/patient/appointments"
                  className="patient-booking-success-primary"
                >
                  My Appointments
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/patient/dashboard"
                  className="patient-booking-success-secondary"
                >
                  Dashboard
                </Link>

              </div>

            </div>
          )}

        </div>

        {/* FOOTER */}
        <footer className="patient-footer">

          <div className="patient-footer-brand">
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

export default PatientBooking
