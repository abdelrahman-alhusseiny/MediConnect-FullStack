
import './ChooseRole.css'
import { Link } from 'react-router-dom'
import {
  HeartPulse,
  Home,
  UserRound,
  Stethoscope,
  LogIn,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
  Clock3,
  Activity,
  CheckCircle2,
  Headphones,
  Sparkles,
  Users,
  ChevronRight
} from 'lucide-react'

function ChooseRole() {
  return (
    <div className="choose-role-page">

      {/* Sidebar */}
      <aside className="role-sidebar">

        <Link to="/" className="role-brand">
          <div className="role-brand-icon">
            <HeartPulse size={25} />
          </div>

          <div>
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="role-sidebar-label">MAIN MENU</div>

        <nav className="role-sidebar-nav">
          <Link to="/" className="role-side-link">
            <Home size={19} />
            <span>Home</span>
          </Link>

          <a href="#role-options" className="role-side-link active">
            <UserPlus size={19} />
            <span>Choose Role</span>
          </a>

          <Link to="/login" className="role-side-link">
            <LogIn size={19} />
            <span>Login</span>
          </Link>
        </nav>

        <div className="role-sidebar-help">
          <div className="role-help-icon">
            <Headphones size={21} />
          </div>

          <h3>Need assistance?</h3>
          <p>
            We're here to help you get started with your healthcare journey.
          </p>

          <Link to="/" className="role-help-link">
            Visit Homepage <ArrowRight size={15} />
          </Link>
        </div>

        <div className="role-sidebar-bottom">
          <div className="role-sidebar-status">
            <span className="role-status-dot"></span>
            Your health, connected.
          </div>
          <p>© 2026 MediConnect</p>
        </div>

      </aside>

      {/* Main Content */}
      <main className="role-main">

        {/* Topbar */}
        <header className="role-topbar">
          <div className="role-breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={15} />
            <span>Choose Role</span>
          </div>

          <div className="role-topbar-actions">
            <span className="role-topbar-message">
              Already have an account?
            </span>

            <Link to="/login" className="role-login-btn">
              <LogIn size={16} />
              Login
            </Link>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="role-welcome">

          <div className="role-welcome-content">
            <div className="role-eyebrow">
              <Sparkles size={15} />
              GET STARTED WITH MEDICONNECT
            </div>

            <h1>
              Your healthcare journey
              <span> starts here.</span>
            </h1>

            <p>
              Whether you're looking for quality healthcare or ready to
              provide it, MediConnect brings patients and doctors together
              in one simple and connected platform.
            </p>

            <div className="role-welcome-points">
              <div>
                <CheckCircle2 size={17} />
                Easy registration
              </div>

              <div>
                <CheckCircle2 size={17} />
                Secure accounts
              </div>

              <div>
                <CheckCircle2 size={17} />
                Better healthcare access
              </div>
            </div>
          </div>

          <div className="role-welcome-visual">
            <div className="role-visual-circle"></div>

            <div className="role-visual-card">
              <div className="role-visual-icon">
                <HeartPulse size={34} />
              </div>

              <span>CONNECTED CARE</span>
              <h3>Healthcare made simpler.</h3>
              <p>
                One platform connecting every step of your healthcare journey.
              </p>

              <div className="role-visual-footer">
                <div className="role-avatar-stack">
                  <span><UserRound size={15} /></span>
                  <span><Stethoscope size={15} /></span>
                  <span><Users size={15} /></span>
                </div>
                <span>Patients & Doctors</span>
              </div>
            </div>

            <div className="role-floating-card role-floating-top">
              <div className="role-floating-icon blue">
                <ShieldCheck size={19} />
              </div>
              <div>
                <strong>Secure & Private</strong>
                <span>Your data matters</span>
              </div>
            </div>

            <div className="role-floating-card role-floating-bottom">
              <div className="role-floating-icon green">
                <CalendarCheck size={19} />
              </div>
              <div>
                <strong>Easy Appointments</strong>
                <span>Healthcare on your terms</span>
              </div>
            </div>
          </div>

        </section>

        {/* Role Selection */}
        <section className="role-selection-section" id="role-options">

          <div className="role-section-heading">
            <div>
              <span className="role-section-label">CREATE YOUR ACCOUNT</span>
              <h2>How would you like to join?</h2>
              <p>
                Choose the account type that best describes you.
                You can get started in just a few steps.
              </p>
            </div>

            <div className="role-step-indicator">
              <span>STEP 01</span>
              <strong>Account Type</strong>
            </div>
          </div>

          <div className="role-cards">

            {/* Patient Card */}
            <article className="role-card patient-role-card">

              <div className="role-card-top">
                <div className="role-card-icon patient-role-icon">
                  <UserRound size={31} />
                </div>

                <span className="role-card-tag">FOR PATIENTS</span>
              </div>

              <h3>I'm a Patient</h3>

              <p className="role-card-description">
                Take control of your healthcare. Find doctors, explore
                medical specialties, book appointments and manage
                your health journey with ease.
              </p>

              <div className="role-card-divider"></div>

              <span className="role-benefits-title">
                WHAT YOU CAN DO
              </span>

              <ul className="role-benefits-list">
                <li>
                  <CheckCircle2 size={17} />
                  Find doctors and medical specialists
                </li>
                <li>
                  <CheckCircle2 size={17} />
                  Book and manage appointments
                </li>
                <li>
                  <CheckCircle2 size={17} />
                  Track your appointment history
                </li>
                <li>
                  <CheckCircle2 size={17} />
                  Review your healthcare experience
                </li>
              </ul>

              <div className="role-card-action">
                <Link
                  to="/register-patient"
                  className="role-register-btn patient-register-btn"
                >
                  Register as Patient
                  <ArrowRight size={18} />
                </Link>

                <span>Start your journey towards better health.</span>
              </div>

            </article>

            {/* Doctor Card */}
            <article className="role-card doctor-role-card">

              <div className="role-card-top">
                <div className="role-card-icon doctor-role-icon">
                  <Stethoscope size={31} />
                </div>

                <span className="role-card-tag doctor-tag">
                  FOR HEALTHCARE PROFESSIONALS
                </span>
              </div>

              <h3>I'm a Doctor</h3>

              <p className="role-card-description">
                Grow your medical practice with MediConnect.
                Manage your clinics, organize schedules, connect
                with patients and keep track of appointments.
              </p>

              <div className="role-card-divider"></div>

              <span className="role-benefits-title">
                WHAT YOU CAN DO
              </span>

              <ul className="role-benefits-list">
                <li>
                  <CheckCircle2 size={17} />
                  Manage your medical clinics
                </li>
                <li>
                  <CheckCircle2 size={17} />
                  Organize schedules and availability
                </li>
                <li>
                  <CheckCircle2 size={17} />
                  Manage patient appointments
                </li>
                <li>
                  <CheckCircle2 size={17} />
                  Build your professional presence
                </li>
              </ul>

              <div className="role-card-action">
                <Link
                  to="/register-doctor"
                  className="role-register-btn doctor-register-btn"
                >
                  Register as Doctor
                  <ArrowRight size={18} />
                </Link>

                <span>Bring your medical practice online.</span>
              </div>

            </article>

          </div>
        </section>

        {/* Information Strip */}
        <section className="role-info-strip">

          <div className="role-info-icon">
            <ShieldCheck size={25} />
          </div>

          <div className="role-info-content">
            <h3>Your information deserves protection.</h3>
            <p>
              MediConnect is designed to provide a secure and organized
              experience for both patients and healthcare professionals.
            </p>
          </div>

          <div className="role-info-badge">
            <ShieldCheck size={16} />
            Secure Experience
          </div>

        </section>

        {/* Bottom CTA */}
        <section className="role-bottom-cta">
          <div>
            <span>ALREADY PART OF MEDICONNECT?</span>
            <h2>Welcome back to better healthcare.</h2>
            <p>Sign in to continue where you left off.</p>
          </div>

          <Link to="/login" className="role-bottom-login">
            Sign In to Your Account
            <ArrowRight size={18} />
          </Link>
        </section>

        {/* Footer */}
        <footer className="role-main-footer">
          <div className="role-footer-brand">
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

export default ChooseRole
