import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
} from 'react-router-dom'

import './App.css'
import './Home.css'

// AUTH & REGISTRATION
import RegisterPatient from './RegisterPatient'
import RegisterDoctor from './RegisterDoctor'
import Login from './Login'
import ChooseRole from './ChooseRole'

// DASHBOARDS
import AdminDashboard from './AdminDashboard'
import DoctorDashboard from './DoctorDashboard'
import PatientDashboard from './PatientDashboard'

// DOCTOR PAGES
import DoctorProfile from './DoctorProfile'
import DoctorClinics from './DoctorClinics'
import CreateClinic from './CreateClinic'
import EditClinic from './EditClinic'
import DoctorSchedules from './DoctorSchedules'
import CreateSchedule from './CreateSchedule'
import EditSchedule from './EditSchedule'
import DoctorAppointments from './DoctorAppointments'
import DoctorHistory from './DoctorHistory'
import DoctorReviews from './DoctorReviews'
import DoctorNotifications from './DoctorNotifications'

// PATIENT PAGES
import PatientProfile from './PatientProfile'
import PatientDoctors from './PatientDoctors'
import PatientDoctorDetails from './PatientDoctorDetails'
import PatientDoctorClinics from './PatientDoctorClinics'
import PatientBooking from './PatientBooking'
import PatientAppointments from './PatientAppointments'
import PatientAppointmentDetails from './PatientAppointmentDetails'
import PatientEditAppointment from './PatientEditAppointment'
import PatientPayment from './PatientPayment'
import PatientHistory from './PatientHistory'
import PatientNotifications from './PatientNotifications'

// ADMIN DEPARTMENTS
import DepartmentList from './DepartmentList'
import DepartmentDetails from './DepartmentDetails'
import CreateDepartment from './CreateDepartment'
import EditDepartment from './EditDepartment'
import DeleteDepartment from './DeleteDepartment'

// ADMIN PATIENTS
import PatientList from './PatientList'
import PatientDetails from './PatientDetails'
import CreatePatient from './CreatePatient'
import EditPatient from './EditPatient'
import DeletePatient from './DeletePatient'

// ADMIN DOCTORS
import DoctorList from './DoctorList'
import DoctorDetails from './DoctorDetails'
import CreateDoctor from './CreateDoctor'
import EditDoctor from './EditDoctor'
import DeleteDoctor from './DeleteDoctor'

// =========================
// PROTECTED ROUTES
// =========================

function ProtectedRoute({ children }) {
  const userRole = sessionStorage.getItem('userRole')

  if (!userRole) return <Navigate to="/login" replace />
  if (userRole !== 'Admin') return <Navigate to="/" replace />

  return children
}

function DoctorProtectedRoute({ children }) {
  const userRole = sessionStorage.getItem('userRole')

  if (!userRole) return <Navigate to="/login" replace />
  if (userRole !== 'Doctor') return <Navigate to="/" replace />

  return children
}

function PatientProtectedRoute({ children }) {
  const userRole = sessionStorage.getItem('userRole')

  if (!userRole) return <Navigate to="/login" replace />
  if (userRole !== 'Patient') return <Navigate to="/" replace />

  return children
}

// =========================
// HOME PAGE
// =========================

function Home() {
  const [progress, setProgress] = useState(0)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight

      setShowTop(scrollTop > 400)
      setProgress(maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    const elements = document.querySelectorAll('.reveal')

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )

    elements.forEach((element) => observer.observe(element))

    return () => {
      window.removeEventListener('scroll', handleScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="website">
      {/* SCROLL PROGRESS */}
      <div
        className="scroll-progress"
        style={{ width: `${progress}%` }}
      />

      {/* LEFT SIDEBAR */}
      <aside className="home-sidebar">
        <Link to="/" className="home-logo">
          <span className="home-logo-icon">+</span>

          <span>
            Medi<span>Connect</span>
          </span>
        </Link>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          <a href="#home" className="sidebar-link active">
            <span className="sidebar-icon">⌂</span>
            <span>Home</span>
          </a>

          <a href="#accounts" className="sidebar-link">
            <span className="sidebar-icon">＋</span>
            <span>Get Started</span>
          </a>

          <a href="#features" className="sidebar-link">
            <span className="sidebar-icon">✧</span>
            <span>Features</span>
          </a>
        </nav>

        <div className="sidebar-help">
          <div className="sidebar-help-icon">♥</div>
          <h4>Your Health Matters</h4>
          <p>
            A simpler way to connect with your healthcare journey.
          </p>
          <a href="#features">Explore Features <span>→</span></a>
        </div>

        <div className="sidebar-account">
          <div className="sidebar-label">YOUR ACCOUNT</div>

          <Link to="/login" className="sidebar-login">
            <span>↗</span>
            Login
          </Link>

          <Link to="/choose-role" className="sidebar-register">
            Create Account
            <span>→</span>
          </Link>
        </div>

        <div className="sidebar-bottom">
          <span className="sidebar-bottom-dot"></span>
          Healthcare, connected.
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="home-main">
        {/* TOP HEADER */}
        <header className="home-topbar">
          <div>
            <span className="topbar-eyebrow">WELCOME TO MEDICONNECT</span>
            <p>Your healthcare journey starts here.</p>
          </div>

          <div className="topbar-actions">
            <Link to="/login" className="topbar-login">
              Login
            </Link>

            <Link to="/choose-role" className="topbar-register">
              Get Started <span>→</span>
            </Link>
          </div>
        </header>

        {/* HERO */}
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge-dot"></span>
              YOUR HEALTH, OUR PRIORITY
            </div>

            <h1>
              Healthcare that
              <br />
              <span>connects with you.</span>
            </h1>

            <p className="hero-description">
              Welcome to MediConnect, a connected healthcare
              experience designed to make your journey simpler.
              Find your way around healthcare services and manage
              your experience in one place.
            </p>

            <div className="hero-actions">
              <Link to="/choose-role" className="hero-btn">
                Get Started
                <span>→</span>
              </Link>

              <a href="#features" className="hero-secondary-btn">
                Discover More
                <span>↓</span>
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">✓</div>
              <span>A clear and connected healthcare experience</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-glow"></div>
            <div className="hero-visual-circle circle-one"></div>
            <div className="hero-visual-circle circle-two"></div>

            <div className="hero-image-frame">
              <img
                src="/doctor.png"
                alt="MediConnect Healthcare Doctor"
                className="hero-image"
              />
            </div>

            <div className="hero-floating-card floating-card-one">
              <div className="floating-card-icon blue-icon">+</div>
              <div>
                <strong>Healthcare</strong>
                <small>Made Simple</small>
              </div>
            </div>

            <div className="hero-floating-card floating-card-two">
              <div className="floating-card-icon green-icon">✓</div>
              <div>
                <strong>Patient First</strong>
                <small>Your health matters</small>
              </div>
            </div>

            <div className="hero-visual-caption">
              <span></span>
              CONNECTING CARE WITH PEOPLE
            </div>
          </div>

          <div className="hero-bottom-note">
            <span>01</span>
            <div></div>
            <span>WELCOME TO A BETTER EXPERIENCE</span>
          </div>
        </section>

        {/* INTRO STRIP */}
        <section className="intro-strip reveal">
          <div className="intro-strip-item">
            <span className="intro-strip-icon">✦</span>
            <div>
              <strong>One Connected Experience</strong>
              <small>Your healthcare journey in one place</small>
            </div>
          </div>

          <div className="intro-strip-divider"></div>

          <div className="intro-strip-item">
            <span className="intro-strip-icon">♡</span>
            <div>
              <strong>Designed Around You</strong>
              <small>A simple and clear experience</small>
            </div>
          </div>

          <div className="intro-strip-divider"></div>

          <div className="intro-strip-item">
            <span className="intro-strip-icon">⌘</span>
            <div>
              <strong>Easy to Get Started</strong>
              <small>Choose how to access MediConnect</small>
            </div>
          </div>
        </section>

        {/* ACCOUNT SECTION */}
        <section className="account-section" id="accounts">
          <div className="section-heading reveal">
            <div className="section-kicker">GET STARTED</div>
            <h2>Start your journey with us.</h2>
            <p>
              Choose how you want to access MediConnect and
              experience a more connected healthcare journey.
            </p>
          </div>

          <div className="account-cards">
            <article className="account-card reveal">
              <div className="account-card-top">
                <div className="account-card-icon register-icon">＋</div>
                <span className="account-card-number">01</span>
              </div>

              <div className="account-card-label">NEW TO MEDICONNECT</div>
              <h3>Create your account</h3>

              <p>
                Join MediConnect and take the first step toward
                a simpler, more organized healthcare experience.
              </p>

              <Link to="/choose-role" className="account-card-link">
                Create Account
                <span>→</span>
              </Link>
            </article>

            <article className="account-card account-card-highlight reveal">
              <div className="account-card-top">
                <div className="account-card-icon login-icon">↗</div>
                <span className="account-card-number">02</span>
              </div>

              <div className="account-card-label">ALREADY A MEMBER?</div>
              <h3>Welcome back</h3>

              <p>
                Sign in to your account and continue where
                your healthcare journey left off.
              </p>

              <Link to="/login" className="account-card-link">
                Login to Account
                <span>→</span>
              </Link>
            </article>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="features-section" id="features">
          <div className="section-heading reveal">
            <div className="section-kicker">THE MEDICONNECT EXPERIENCE</div>
            <h2>Healthcare, made easier.</h2>
            <p>
              Everything starts with a clear and connected
              experience designed around your needs.
            </p>
          </div>

          <div className="features-grid">
            <article className="feature-card reveal">
              <div className="feature-card-top">
                <div className="feature-icon">⌕</div>
                <span>01</span>
              </div>

              <h3>Easy Access</h3>
              <p>
                Access your healthcare experience through
                a simple and clear interface.
              </p>

              <div className="feature-card-line"></div>
            </article>

            <article className="feature-card reveal">
              <div className="feature-card-top">
                <div className="feature-icon feature-icon-green">♡</div>
                <span>02</span>
              </div>

              <h3>Patient Focused</h3>
              <p>
                Designed to make the patient's journey
                easier, clearer, and more organized.
              </p>

              <div className="feature-card-line"></div>
            </article>

            <article className="feature-card reveal">
              <div className="feature-card-top">
                <div className="feature-icon feature-icon-purple">⌘</div>
                <span>03</span>
              </div>

              <h3>Connected Care</h3>
              <p>
                Bringing healthcare services together
                in one convenient place.
              </p>

              <div className="feature-card-line"></div>
            </article>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="final-cta reveal">
          <div className="cta-decoration cta-decoration-one"></div>
          <div className="cta-decoration cta-decoration-two"></div>

          <div className="cta-content">
            <div className="cta-kicker">
              YOUR HEALTH JOURNEY STARTS HERE
            </div>

            <h2>
              Make your next step
              <br />
              a healthier one.
            </h2>

            <p>
              Join MediConnect and discover a simpler,
              more connected healthcare experience.
            </p>

            <Link to="/choose-role" className="cta-button">
              Get Started
              <span>→</span>
            </Link>
          </div>

          <div className="cta-side-mark">M</div>
        </section>

        {/* FOOTER */}
        <footer className="footer">
          <div className="footer-main">
            <div className="footer-brand">
              <Link to="/" className="footer-logo">
                <span>+</span>
                MediConnect
              </Link>

              <p>
                Your health journey starts here.
                Connecting people with healthcare services
                through a simpler experience.
              </p>
            </div>

            <div className="footer-column">
              <h4>Explore</h4>
              <a href="#home">Home</a>
              <a href="#accounts">Get Started</a>
              <a href="#features">Features</a>
            </div>

            <div className="footer-column">
              <h4>Your Account</h4>
              <Link to="/choose-role">Create Account</Link>
              <Link to="/login">Login</Link>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 MediConnect. All rights reserved.</span>
            <span>Made with care by Alhusseiny ♥</span>
          </div>
        </footer>
      </main>

      {/* BACK TO TOP */}
      <button
        type="button"
        className={`back-to-top ${showTop ? 'back-to-top-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        ↑
      </button>
    </div>
  )
}

// =========================
// APP ROUTES
// =========================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC PAGES */}
        <Route path="/" element={<Home />} />
        <Route path="/choose-role" element={<ChooseRole />} />
        <Route path="/register-patient" element={<RegisterPatient />} />
        <Route path="/register-doctor" element={<RegisterDoctor />} />
        <Route path="/login" element={<Login />} />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN DEPARTMENTS */}
        <Route
          path="/admin/departments"
          element={<ProtectedRoute><DepartmentList /></ProtectedRoute>}
        />
        <Route
          path="/admin/departments/details/:id"
          element={<ProtectedRoute><DepartmentDetails /></ProtectedRoute>}
        />
        <Route
          path="/admin/departments/create"
          element={<ProtectedRoute><CreateDepartment /></ProtectedRoute>}
        />
        <Route
          path="/admin/departments/edit/:id"
          element={<ProtectedRoute><EditDepartment /></ProtectedRoute>}
        />
        <Route
          path="/admin/departments/delete/:id"
          element={<ProtectedRoute><DeleteDepartment /></ProtectedRoute>}
        />

        {/* ADMIN PATIENTS */}
        <Route
          path="/admin/patients"
          element={<ProtectedRoute><PatientList /></ProtectedRoute>}
        />
        <Route
          path="/admin/patients/create"
          element={<ProtectedRoute><CreatePatient /></ProtectedRoute>}
        />
        <Route
          path="/admin/patients/details/:id"
          element={<ProtectedRoute><PatientDetails /></ProtectedRoute>}
        />
        <Route
          path="/admin/patients/edit/:id"
          element={<ProtectedRoute><EditPatient /></ProtectedRoute>}
        />
        <Route
          path="/admin/patients/delete/:id"
          element={<ProtectedRoute><DeletePatient /></ProtectedRoute>}
        />

        {/* ADMIN DOCTORS */}
        <Route
          path="/admin/doctors"
          element={<ProtectedRoute><DoctorList /></ProtectedRoute>}
        />
        <Route
          path="/admin/doctors/details/:id"
          element={<ProtectedRoute><DoctorDetails /></ProtectedRoute>}
        />
        <Route
          path="/admin/doctors/create"
          element={<ProtectedRoute><CreateDoctor /></ProtectedRoute>}
        />
        <Route
          path="/admin/doctors/edit/:id"
          element={<ProtectedRoute><EditDoctor /></ProtectedRoute>}
        />
        <Route
          path="/admin/doctors/delete/:id"
          element={<ProtectedRoute><DeleteDoctor /></ProtectedRoute>}
        />

        {/* DOCTOR DASHBOARD */}
        <Route
          path="/doctor/dashboard"
          element={<DoctorProtectedRoute><DoctorDashboard /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/profile"
          element={<DoctorProtectedRoute><DoctorProfile /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/clinics"
          element={<DoctorProtectedRoute><DoctorClinics /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/clinics/create"
          element={<DoctorProtectedRoute><CreateClinic /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/clinics/edit/:id"
          element={<DoctorProtectedRoute><EditClinic /></DoctorProtectedRoute>}
        />

        {/* DOCTOR SCHEDULES */}
        <Route
          path="/doctor/schedules"
          element={<DoctorProtectedRoute><DoctorSchedules /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/schedules/create"
          element={<DoctorProtectedRoute><CreateSchedule /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/schedules/edit/:id"
          element={<DoctorProtectedRoute><EditSchedule /></DoctorProtectedRoute>}
        />

        {/* DOCTOR APPOINTMENTS & OTHER PAGES */}
        <Route
          path="/doctor/appointments"
          element={<DoctorProtectedRoute><DoctorAppointments /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/history"
          element={<DoctorProtectedRoute><DoctorHistory /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/reviews"
          element={<DoctorProtectedRoute><DoctorReviews /></DoctorProtectedRoute>}
        />
        <Route
          path="/doctor/notifications"
          element={<DoctorProtectedRoute><DoctorNotifications /></DoctorProtectedRoute>}
        />

        {/* PATIENT DASHBOARD */}
        <Route
          path="/patient/dashboard"
          element={<PatientProtectedRoute><PatientDashboard /></PatientProtectedRoute>}
        />

        {/* PATIENT BOOKING */}
        <Route
          path="/patient/booking"
          element={<PatientProtectedRoute><PatientDoctors /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/booking/doctors/:doctorId"
          element={<PatientProtectedRoute><PatientDoctorDetails /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/booking/doctors/:doctorId/clinics"
          element={<PatientProtectedRoute><PatientDoctorClinics /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/booking/confirm/:scheduleId"
          element={<PatientProtectedRoute><PatientBooking /></PatientProtectedRoute>}
        />

        {/* PATIENT APPOINTMENTS */}
        <Route
          path="/patient/appointments"
          element={<PatientProtectedRoute><PatientAppointments /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/appointments/:id"
          element={<PatientProtectedRoute><PatientAppointmentDetails /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/appointments/:id/edit"
          element={<PatientProtectedRoute><PatientEditAppointment /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/appointments/:id/payment"
          element={<PatientProtectedRoute><PatientPayment /></PatientProtectedRoute>}
        />

        {/* PATIENT HISTORY, NOTIFICATIONS & PROFILE */}
        <Route
          path="/patient/history"
          element={<PatientProtectedRoute><PatientHistory /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/notifications"
          element={<PatientProtectedRoute><PatientNotifications /></PatientProtectedRoute>}
        />
        <Route
          path="/patient/profile"
          element={<PatientProtectedRoute><PatientProfile /></PatientProtectedRoute>}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App