
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  History,
  Bell,
  UserRound,
  LogOut,
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  CreditCard,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  HeartPulse,
  ChevronRight,
  Stethoscope,
  Wallet,
  LockKeyhole,
} from 'lucide-react'

import './PatientPayment.css'

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound },
]

function PatientPayment() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState(null)

  const confirmationStarted = useRef(false)

  // Remember an unfinished Stripe checkout for this appointment.
  const paymentReturnKey = `mediconnect-payment-pending-${id}`

  // ==========================================
  // FETCH APPOINTMENT
  // ==========================================

  const fetchAppointment = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)

      setError('')

      const response = await fetch(
        `/api/Patient/AppointmentApi/GetAppointment/${id}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' },
          cache: 'no-store',
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success === false) {
        throw new Error(
          data?.message || 'Failed to load appointment details.'
        )
      }

      setAppointment(data?.appointment ?? data)

    } catch (err) {
      console.error('Payment Appointment Error:', err)

      setError(err.message || 'Something went wrong.')
      setAppointment(null)

    } finally {
      if (showLoader) setLoading(false)
    }
  }, [id])

  // ==========================================
  // CONFIRM PAYMENT AFTER STRIPE SUCCESS
  // ==========================================

  const confirmPayment = useCallback(async () => {
    if (confirmationStarted.current) return

    confirmationStarted.current = true

    sessionStorage.removeItem(paymentReturnKey)

    setPaymentLoading(true)
    setPaymentMessage(null)

    try {
      const response = await fetch(
        `/api/Patient/AppointmentApi/ConfirmPayment/${id}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' },
          cache: 'no-store',
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success !== true) {
        throw new Error(
          data?.message || 'Unable to confirm payment.'
        )
      }

      const confirmedStatus = data?.paymentStatus

      if (confirmedStatus === 'Paid') {
        setPaymentMessage({
          type: 'success',
          title: 'Payment Successful!',
          message:
            data.message || 'Your appointment has been paid successfully.',
        })

        await fetchAppointment(false)

        setAppointment(previous =>
          previous ? { ...previous, paymentStatus: 'Paid' } : previous
        )

      } else {
        setPaymentMessage({
          type: 'warning',
          title: 'Payment Not Confirmed Yet',
          message:
            data?.message ||
            'Your payment is still pending. Please try verifying again shortly.',
        })

        await fetchAppointment(false)
      }

      setSearchParams({}, { replace: true })

    } catch (err) {
      console.error('Confirm Payment Error:', err)

      setPaymentMessage({
        type: 'error',
        title: 'Payment Verification Failed',
        message: err.message || 'Unable to verify your payment.',
      })

      await fetchAppointment(false)

      confirmationStarted.current = false

      setSearchParams({}, { replace: true })

    } finally {
      setPaymentLoading(false)
    }
  }, [id, fetchAppointment, setSearchParams, paymentReturnKey])

  // ==========================================
  // LOAD APPOINTMENT DETAILS
  // ==========================================

  useEffect(() => {
    confirmationStarted.current = false
    fetchAppointment()
  }, [fetchAppointment])

  // ==========================================
  // HANDLE STRIPE SUCCESS / CANCEL RETURN
  // ==========================================

  useEffect(() => {
    const paymentResult = searchParams.get('payment')

    if (paymentResult === 'success') {
      confirmPayment()

    } else if (paymentResult === 'cancel') {
      sessionStorage.removeItem(paymentReturnKey)

      confirmationStarted.current = false

      setPaymentLoading(false)

      setPaymentMessage({
        type: 'warning',
        title: 'Payment Cancelled',
        message:
          'You cancelled the payment. Your appointment is still confirmed, and you can try paying again whenever you are ready.',
      })

      // Refresh appointment information without a full-page loader.
      fetchAppointment(false)

      // Remove the query parameter but keep the cancellation message.
      setSearchParams({}, { replace: true })
    }
  }, [
    searchParams,
    confirmPayment,
    setSearchParams,
    fetchAppointment,
    paymentReturnKey
  ])

  // ==========================================
  // HANDLE RETURNING WITH BROWSER BACK BUTTON
  // ==========================================

  useEffect(() => {
    const showPaymentNotCompletedMessage = () => {
      sessionStorage.removeItem(paymentReturnKey)

      confirmationStarted.current = false

      setPaymentLoading(false)

      setPaymentMessage({
        type: 'warning',
        title: 'Payment Not Completed',
        message:
          'You returned without completing the payment. Your appointment is still confirmed, and you can try paying again.',
      })

      // Get the latest payment status from the backend.
      fetchAppointment(false)
    }

    const paymentResult = searchParams.get('payment')

    // Detect a return after a normal reload or component remount.
    if (
      !paymentResult &&
      sessionStorage.getItem(paymentReturnKey) === 'pending'
    ) {
      showPaymentNotCompletedMessage()
    }

    // Detect returning to a page restored from browser cache.
    const handlePageShow = event => {
      if (event.persisted) {
        // Always stop the old processing state after browser Back.
        setPaymentLoading(false)

        if (
          sessionStorage.getItem(paymentReturnKey) === 'pending'
        ) {
          showPaymentNotCompletedMessage()
        }
      }
    }

    window.addEventListener('pageshow', handlePageShow)

    return () => {
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [paymentReturnKey, searchParams, fetchAppointment])

  // ==========================================
  // LOGOUT
  // ==========================================

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(
        `/api/Identity/AccountApi/Logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' },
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

  // ==========================================
  // START STRIPE PAYMENT
  // ==========================================

  async function handlePayment() {
    if (!canPay || paymentLoading) return

    try {
      setPaymentLoading(true)
      setPaymentMessage(null)

      const response = await fetch(
        `/api/Patient/AppointmentApi/ProcessPayment/${id}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' },
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success !== true) {
        throw new Error(
          data?.message || 'Unable to create Stripe payment session.'
        )
      }

      const checkoutUrl =
        data?.checkoutUrl ?? data?.data?.checkoutUrl

      if (!checkoutUrl) {
        throw new Error(
          'Stripe checkout URL was not returned by the server.'
        )
      }

      // Save the pending state before leaving the application.
      sessionStorage.setItem(paymentReturnKey, 'pending')

      // Redirect to Stripe Checkout.
      window.location.assign(checkoutUrl)

    } catch (err) {
      sessionStorage.removeItem(paymentReturnKey)

      console.error('Payment Error:', err)

      setPaymentMessage({
        type: 'error',
        title: 'Unable to Start Payment',
        message:
          err.message || 'Something went wrong while processing your payment.',
      })

      setPaymentLoading(false)
    }
  }

  // ==========================================
  // FORMAT DATE
  // ==========================================

  function formatDate(date) {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  // ==========================================
  // FORMAT TIME
  // ==========================================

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

  // ==========================================
  // FORMAT PRICE
  // ==========================================

  function formatPrice(price) {
    if (price === null || price === undefined) {
      return 'Not available'
    }

    return `${Number(price).toLocaleString('en-US')} EGP`
  }

  // ==========================================
  // PAYMENT STATUS
  // ==========================================

  const isPaid = appointment?.paymentStatus === 'Paid'

  const canPay =
    appointment?.isPayable === true &&
    appointment?.status === 'Confirmed' &&
    appointment?.paymentMethod === 'Online' &&
    !isPaid

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="patient-payment-page">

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
          {patientLinks.map(item => {
            const Icon = item.icon
            const isActive = item.label === 'Appointments'

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`patient-side-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isActive && <span className="patient-side-active-dot" />}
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
            <LogOut size={17} />
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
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
        <header className="patient-topbar">

          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <Link to="/patient/appointments">Appointments</Link>
            <ChevronRight size={14} />
            <span>Payment</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>

            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="patient-content">

          {/* PAGE HEADING */}
          <section className="patient-payment-heading">

            <Link
              to={`/patient/appointments/${id}`}
              className="patient-payment-back"
            >
              <ArrowLeft size={17} />
              Back to Appointment
            </Link>

            <div className="patient-payment-title">

              <div className="patient-payment-title-icon">
                <CreditCard size={27} />
              </div>

              <div>
                <span>MEDICONNECT PORTAL</span>
                <h1>Appointment Payment</h1>
                <p>
                  Review your appointment and payment information securely.
                </p>
              </div>

            </div>

          </section>

          {/* PAYMENT RESULT MESSAGE */}
          {paymentMessage && (
            <div className={`patient-payment-result ${paymentMessage.type}`}>

              {paymentMessage.type === 'success' ? (
                <CheckCircle size={23} />
              ) : (
                <AlertCircle size={23} />
              )}

              <div>
                <strong>{paymentMessage.title}</strong>
                <p>{paymentMessage.message}</p>
              </div>

            </div>
          )}

          {/* VERIFYING PAYMENT */}
          {paymentLoading && searchParams.get('payment') === 'success' && (
            <div className="patient-payment-verifying">
              <LoaderCircle
                className="patient-payment-spinner"
                size={19}
              />
              Verifying your payment with the server...
            </div>
          )}

          {/* LOADING / ERROR / PAYMENT CONTENT */}
          {loading ? (

            <div className="patient-payment-state">
              <LoaderCircle
                className="patient-payment-spinner"
                size={42}
              />
              <h3>Loading Payment Information...</h3>
              <p>Please wait while we retrieve your appointment.</p>
            </div>

          ) : error ? (

            <div className="patient-payment-state payment-error">
              <AlertCircle size={43} />
              <h3>Unable to Load Appointment</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => fetchAppointment()}
              >
                Try Again
              </button>
            </div>

          ) : appointment ? (

            <div className="patient-payment-content">

              {/* APPOINTMENT SUMMARY */}
              <section className="patient-payment-card">

                <div className="patient-payment-section-title">
                  <div className="patient-payment-section-icon">
                    <CalendarCheck size={20} />
                  </div>

                  <div>
                    <span>APPOINTMENT DETAILS</span>
                    <h2>Appointment Summary</h2>
                  </div>
                </div>

                <div className="patient-payment-doctor">

                  <div className="patient-payment-doctor-icon">
                    <Stethoscope size={23} />
                  </div>

                  <div>
                    <span>Your appointment with</span>

                    <strong>
                      {appointment.doctorName || 'Doctor not available'}
                    </strong>

                    <small>
                      {appointment.departmentName || 'Department not available'}
                    </small>
                  </div>

                  <div className="patient-payment-reference">
                    <span>REFERENCE</span>
                    <strong>#{appointment.id}</strong>
                  </div>

                </div>

                <div className="patient-payment-data">

                  <div>
                    <span>Clinic</span>
                    <strong>
                      {appointment.clinicName || 'Not available'}
                    </strong>
                  </div>

                  <div>
                    <span>Appointment Date</span>
                    <strong>
                      <CalendarDays size={16} />
                      {formatDate(appointment.appointmentDate)}
                    </strong>
                  </div>

                  <div>
                    <span>Appointment Time</span>
                    <strong>
                      <Clock size={16} />
                      {formatTime(appointment.appointmentTime)}
                    </strong>
                  </div>

                  <div>
                    <span>Clinic Address</span>
                    <strong>
                      <MapPin size={16} />
                      {appointment.clinicAddress || 'Not available'}
                    </strong>
                  </div>

                </div>

              </section>

              {/* PAYMENT SUMMARY */}
              <section className="patient-payment-card">

                <div className="patient-payment-section-title">
                  <div className="patient-payment-section-icon">
                    <Wallet size={20} />
                  </div>

                  <div>
                    <span>TRANSACTION DETAILS</span>
                    <h2>Payment Summary</h2>
                  </div>
                </div>

                <div className="patient-payment-data payment-data-summary">

                  <div>
                    <span>Payment Method</span>
                    <strong>
                      <CreditCard size={16} />
                      {appointment.paymentMethod || 'Not available'}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>

                    <strong
                      className={
                        isPaid
                          ? 'payment-paid-text'
                          : 'payment-pending-text'
                      }
                    >
                      {isPaid && <CheckCircle size={16} />}
                      {appointment.paymentStatus || 'Not available'}
                    </strong>
                  </div>

                </div>

                <div className="patient-payment-total">

                  <div className="patient-payment-total-label">
                    <span>Total Consultation Fee</span>
                    <small>Appointment #{appointment.id}</small>
                  </div>

                  <strong>
                    {formatPrice(appointment.consultationPrice)}
                  </strong>

                </div>

              </section>

              {/* PAYMENT ACTION */}
              <section className="patient-payment-card patient-payment-action-card">

                <div className="patient-payment-section-title">
                  <div className="patient-payment-section-icon">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <span>PAYMENT ACTION</span>
                    <h2>Complete Your Payment</h2>
                  </div>
                </div>

                {isPaid ? (

                  <div className="patient-payment-availability available">
                    <CheckCircle size={22} />

                    <div>
                      <strong>Payment Completed</strong>
                      <p>
                        Your appointment payment has already been received
                        successfully.
                      </p>
                    </div>
                  </div>

                ) : canPay ? (

                  <>
                    <div className="patient-payment-availability available">
                      <CheckCircle size={22} />

                      <div>
                        <strong>Appointment is eligible for payment</strong>
                        <p>
                          Your appointment is confirmed and ready for online
                          payment.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="patient-payment-button"
                      onClick={handlePayment}
                      disabled={paymentLoading}
                    >
                      {paymentLoading ? (
                        <>
                          <LoaderCircle
                            className="patient-payment-spinner"
                            size={19}
                          />
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <CreditCard size={19} />
                          Proceed to Secure Payment
                        </>
                      )}
                    </button>
                  </>

                ) : (

                  <div className="patient-payment-availability unavailable">
                    <AlertCircle size={22} />

                    <div>
                      <strong>Payment is not available yet</strong>
                      <p>
                        Online payment is available only for confirmed
                        appointments with an unpaid online payment.
                      </p>
                    </div>
                  </div>

                )}

                {paymentLoading && (
                  <p className="patient-payment-processing-note">
                    Please wait. Do not close this page while we prepare your
                    payment.
                  </p>
                )}

                <div className="patient-payment-security">
                  <LockKeyhole size={17} />
                  <span>Secure payment processing by Stripe</span>
                </div>

              </section>

            </div>

          ) : null}

        </div>

        {/* FOOTER */}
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

export default PatientPayment
