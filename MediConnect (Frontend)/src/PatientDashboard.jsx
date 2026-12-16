
import { useState } from 'react'
import './PatientDashboard.css'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  CalendarCheck,
  History,
  Bell,
  UserCircle,
  LogOut,
  HeartPulse,
  ChevronRight,
  Activity,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight
} from 'lucide-react'

function PatientDashboard() {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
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

    } catch (error) {
      console.error('Logout Error:', error)
      alert(error.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  const patientLinks = [
    {
      label: 'Dashboard',
      path: '/patient/dashboard',
      icon: LayoutDashboard
    },
    {
      label: 'Booking',
      path: '/patient/booking',
      icon: Search
    },
    {
      label: 'Appointments',
      path: '/patient/appointments',
      icon: CalendarCheck
    },
    {
      label: 'History',
      path: '/patient/history',
      icon: History
    },
    {
      label: 'Notifications',
      path: '/patient/notifications',
      icon: Bell
    },
    {
      label: 'My Profile',
      path: '/patient/profile',
      icon: UserCircle
    }
  ]

  const patientCards = [
    {
      title: 'Find Doctors',
      subtitle: 'DOCTOR DISCOVERY',
      description:
        'Find qualified doctors, explore their clinics, compare available schedules, and book your medical appointments.',
      icon: Search,
      className: 'booking-card',
      path: '/patient/booking',
      action: 'Find Doctors'
    },
    {
      title: 'My Appointments',
      subtitle: 'UPCOMING VISITS',
      description:
        'View and manage your upcoming appointments, follow booking statuses, and keep track of your consultations.',
      icon: CalendarCheck,
      className: 'appointments-card',
      path: '/patient/appointments',
      action: 'View Appointments'
    },
    {
      title: 'Appointment History',
      subtitle: 'PREVIOUS VISITS',
      description:
        'Review your previous appointments and access your medical visit records in one organized place.',
      icon: History,
      className: 'history-card',
      path: '/patient/history',
      action: 'View History'
    },
    {
      title: 'Notifications',
      subtitle: 'UPDATES & REMINDERS',
      description:
        'Stay informed about appointment confirmations, booking updates, payment notifications, and important reminders.',
      icon: Bell,
      className: 'notifications-card',
      path: '/patient/notifications',
      action: 'View Notifications'
    },
    {
      title: 'My Profile',
      subtitle: 'PERSONAL INFORMATION',
      description:
        'Review and manage your personal information and keep your MediConnect account details up to date.',
      icon: UserCircle,
      className: 'profile-card',
      path: '/patient/profile',
      action: 'View My Profile'
    }
  ]

  return (
    <div className="patient-dashboard-page">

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
            const isActive = item.path === '/patient/dashboard'

            return (
              <Link
                to={item.path}
                key={item.path}
                className={`patient-side-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="patient-sidebar-bottom">

          <button
            type="button"
            className="patient-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>
              {loggingOut ? 'Logging Out...' : 'Logout'}
            </span>
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="patient-main">

        {/* TOPBAR */}
        <div className="patient-topbar">

          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">
              Workspace
            </Link>

            <ChevronRight size={13} />

            <span>Dashboard</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>

            <div className="patient-topbar-avatar">
              <UserCircle size={19} />
            </div>
          </div>

        </div>

        {/* DASHBOARD CONTENT */}
        <div className="patient-content">

          {/* WELCOME SECTION */}
          <section className="patient-welcome">

            <div className="patient-welcome-content">

              <div className="patient-eyebrow">
                <Activity size={13} />
                PATIENT WORKSPACE
              </div>

              <h1>
                Welcome to your <span>Dashboard!</span>
              </h1>

              <p>
                Your healthcare journey starts here. Find qualified doctors,
                book appointments, follow up on your visits, and manage
                your personal information through your MediConnect workspace.
              </p>

              <div className="patient-welcome-note">
                <div className="patient-welcome-note-icon">
                  <ShieldCheck size={17} />
                </div>

                <span>
                  Everything you need to manage your healthcare in one place.
                </span>
              </div>

            </div>

            <div className="patient-welcome-visual">

              <div className="patient-visual-circle circle-one" />
              <div className="patient-visual-circle circle-two" />

              <div className="patient-visual-card">

                <div className="patient-visual-icon">
                  <HeartPulse size={43} strokeWidth={1.7} />
                </div>

                <div className="patient-visual-line line-one" />
                <div className="patient-visual-line line-two" />

                <div className="patient-visual-badge">
                  <ShieldCheck size={15} />
                  Patient Portal
                </div>

              </div>

            </div>

          </section>

          {/* PATIENT WORKSPACE SECTION */}
          <section className="patient-workspace-section">

            <div className="patient-section-heading">

              <div>
                <span className="patient-section-eyebrow">
                  YOUR HEALTHCARE TOOLS
                </span>

                <h2>My Workspace</h2>

                <p>
                  Choose a section to manage your healthcare activities.
                </p>
              </div>

              <div className="patient-section-count">
                <span>05</span>
                <small>Workspace Sections</small>
              </div>

            </div>

            {/* WORKSPACE CARDS */}
            <div className="patient-cards">

              {patientCards.map((card, index) => {
                const Icon = card.icon

                return (
                  <article
                    className={`patient-card ${card.className}`}
                    key={card.path}
                  >

                    <div className="patient-card-top">

                      <div className="patient-card-icon">
                        <Icon size={27} strokeWidth={1.9} />
                      </div>

                      <span className="patient-card-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                    </div>

                    <div className="patient-card-content">

                      <span className="patient-card-subtitle">
                        {card.subtitle}
                      </span>

                      <h3>{card.title}</h3>

                      <p>{card.description}</p>

                    </div>

                    <Link
                      to={card.path}
                      className="patient-card-link"
                    >
                      <span>{card.action}</span>
                      <ArrowRight size={17} />
                    </Link>

                  </article>
                )
              })}

            </div>

          </section>

          {/* BOTTOM NOTE */}
          <section className="patient-bottom-note">

            <div className="patient-bottom-note-icon">
              <HeartPulse size={21} />
            </div>

            <div>
              <h3>Your healthcare, organized in one place</h3>

              <p>
                Keep track of your appointments, explore available doctors,
                and stay connected with your healthcare providers through
                your MediConnect workspace.
              </p>
            </div>

            <Link
              to="/patient/booking"
              className="patient-bottom-note-link"
            >
              Find Doctors
              <ArrowUpRight size={16} />
            </Link>

          </section>

        </div>

        {/* FOOTER */}
        <footer className="patient-footer">

          <div className="patient-footer-brand">
            <HeartPulse size={17} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>
            Connecting Patients With Better Healthcare
          </p>

          <span>
            © 2026 MediConnect. All rights reserved.
          </span>

        </footer>

      </main>

    </div>
  )
}

export default PatientDashboard
