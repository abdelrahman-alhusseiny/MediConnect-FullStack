
import { useState } from 'react'
import './DoctorDashboard.css'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  CalendarCheck,
  History,
  MessageSquare,
  Bell,
  UserRound,
  LogOut,
  HeartPulse,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
  Activity,
  ArrowUpRight
} from 'lucide-react'

function DoctorDashboard() {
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

  const doctorLinks = [
    {
      label: 'Dashboard',
      path: '/doctor/dashboard',
      icon: LayoutDashboard
    },
    {
      label: 'Clinics',
      path: '/doctor/clinics',
      icon: Building2
    },
    {
      label: 'Schedules',
      path: '/doctor/schedules',
      icon: CalendarDays
    },
    {
      label: 'Appointments',
      path: '/doctor/appointments',
      icon: CalendarCheck
    },
    {
      label: 'History',
      path: '/doctor/history',
      icon: History
    },
    {
      label: 'Reviews',
      path: '/doctor/reviews',
      icon: MessageSquare
    },
    {
      label: 'Notifications',
      path: '/doctor/notifications',
      icon: Bell
    },
    {
      label: 'My Profile',
      path: '/doctor/profile',
      icon: UserRound
    }
  ]

  const workspaceCards = [
    {
      title: 'My Clinics',
      subtitle: 'CLINIC MANAGEMENT',
      description:
        'View your registered clinics, manage clinic information, and keep your professional locations organized.',
      icon: Building2,
      className: 'clinics-card',
      path: '/doctor/clinics',
      action: 'Manage Clinics'
    },
    {
      title: 'Work Schedules',
      subtitle: 'WEEKLY AVAILABILITY',
      description:
        'Organize your working days, adjust available hours, and manage appointment durations for your clinics.',
      icon: CalendarDays,
      className: 'schedules-card',
      path: '/doctor/schedules',
      action: 'Manage Schedules'
    },
    {
      title: 'Appointments',
      subtitle: 'PATIENT BOOKINGS',
      description:
        'Review your patient bookings, follow appointment statuses, and manage your upcoming consultations.',
      icon: CalendarCheck,
      className: 'appointments-card',
      path: '/doctor/appointments',
      action: 'View Appointments'
    },
    {
      title: 'Appointment History',
      subtitle: 'PAST CONSULTATIONS',
      description:
        'Access your previous appointments and review completed patient consultations in one place.',
      icon: History,
      className: 'history-card',
      path: '/doctor/history',
      action: 'View History'
    },
    {
      title: 'Patient Reviews',
      subtitle: 'FEEDBACK & RATINGS',
      description:
        'Explore patient feedback, read comments, and keep track of the reviews shared about your services.',
      icon: MessageSquare,
      className: 'reviews-card',
      path: '/doctor/reviews',
      action: 'View Reviews'
    },
    {
      title: 'Notifications',
      subtitle: 'UPDATES & REMINDERS',
      description:
        'Stay informed about important platform updates, appointment changes, and your latest notifications.',
      icon: Bell,
      className: 'notifications-card',
      path: '/doctor/notifications',
      action: 'View Notifications'
    },
    {
      title: 'Professional Profile',
      subtitle: 'PERSONAL INFORMATION',
      description:
        'Review and maintain your personal details and professional information on MediConnect.',
      icon: UserRound,
      className: 'profile-card',
      path: '/doctor/profile',
      action: 'View My Profile'
    }
  ]

  return (
    <div className="doctor-dashboard-page">

      {/* SIDEBAR */}
      <aside className="doctor-sidebar">

        <Link to="/doctor/dashboard" className="doctor-brand">
          <div className="doctor-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div className="doctor-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="doctor-sidebar-label">
          DOCTOR WORKSPACE
        </div>

        <nav className="doctor-sidebar-nav">
          {doctorLinks.map((item) => {
            const Icon = item.icon
            const isActive = item.path === '/doctor/dashboard'

            return (
              <Link
                to={item.path}
                key={item.path}
                className={`doctor-side-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="doctor-sidebar-bottom">

          <button
            type="button"
            className="doctor-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>
              {loggingOut ? 'Logging Out...' : 'Logout'}
            </span>
          </button>

          <div className="doctor-sidebar-status">
            <span className="doctor-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="doctor-main">

        {/* TOPBAR */}
        <div className="doctor-topbar">

          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">
              Workspace
            </Link>

            <ChevronRight size={13} />

            <span>Dashboard</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>

            <div className="doctor-topbar-avatar">
              <Stethoscope size={18} />
            </div>
          </div>

        </div>

        {/* DASHBOARD CONTENT */}
        <div className="doctor-content">

          {/* WELCOME SECTION */}
          <section className="doctor-welcome">

            <div className="doctor-welcome-content">

              <div className="doctor-eyebrow">
                <Activity size={13} />
                DOCTOR WORKSPACE
              </div>

              <h1>
                Welcome to your <span>Dashboard!</span>
              </h1>

              <p>
                Your professional workspace starts here. Manage your
                clinics, organize your schedules, follow patient
                appointments, and stay connected with your patients
                through MediConnect.
              </p>

              <div className="doctor-welcome-note">
                <div className="doctor-welcome-note-icon">
                  <ShieldCheck size={17} />
                </div>

                <span>
                  Everything you need to manage your medical practice in one place.
                </span>
              </div>

            </div>

            <div className="doctor-welcome-visual">

              <div className="doctor-visual-circle circle-one" />
              <div className="doctor-visual-circle circle-two" />

              <div className="doctor-visual-card">

                <div className="doctor-visual-icon">
                  <Stethoscope size={43} strokeWidth={1.7} />
                </div>

                <div className="doctor-visual-line line-one" />
                <div className="doctor-visual-line line-two" />

                <div className="doctor-visual-badge">
                  <ShieldCheck size={15} />
                  Doctor Portal
                </div>

              </div>

            </div>

          </section>

          {/* WORKSPACE SECTION */}
          <section className="doctor-workspace-section">

            <div className="doctor-section-heading">

              <div>
                <span className="doctor-section-eyebrow">
                  YOUR PROFESSIONAL TOOLS
                </span>

                <h2>My Workspace</h2>

                <p>
                  Choose a section to manage your daily medical activities.
                </p>
              </div>

              <div className="doctor-section-count">
                <span>07</span>
                <small>Workspace Sections</small>
              </div>

            </div>

            {/* WORKSPACE CARDS */}
            <div className="doctor-cards">

              {workspaceCards.map((card, index) => {
                const Icon = card.icon

                return (
                  <article
                    className={`doctor-card ${card.className}`}
                    key={card.path}
                  >

                    <div className="doctor-card-top">

                      <div className="doctor-card-icon">
                        <Icon size={27} strokeWidth={1.9} />
                      </div>

                      <span className="doctor-card-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                    </div>

                    <div className="doctor-card-content">

                      <span className="doctor-card-subtitle">
                        {card.subtitle}
                      </span>

                      <h3>{card.title}</h3>

                      <p>{card.description}</p>

                    </div>

                    <Link
                      to={card.path}
                      className="doctor-card-link"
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
          <section className="doctor-bottom-note">

            <div className="doctor-bottom-note-icon">
              <HeartPulse size={21} />
            </div>

            <div>
              <h3>Your practice, organized in one place</h3>

              <p>
                Keep your clinics, schedules, appointments, and professional
                information organized through your MediConnect workspace.
              </p>
            </div>

            <Link
              to="/doctor/profile"
              className="doctor-bottom-note-link"
            >
              My Profile
              <ArrowUpRight size={16} />
            </Link>

          </section>

        </div>

        {/* FOOTER */}
        <footer className="doctor-footer">

          <div className="doctor-footer-brand">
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

export default DoctorDashboard
