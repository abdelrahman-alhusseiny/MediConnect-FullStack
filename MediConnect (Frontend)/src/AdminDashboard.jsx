
import { useState } from 'react'
import './AdminDashboard.css'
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
  Stethoscope,
  Activity
} from 'lucide-react'

function AdminDashboard() {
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

  const managementCards = [
    {
      title: 'Patients',
      subtitle: 'PATIENT MANAGEMENT',
      description:
        'View and manage registered patients, review their profiles, and maintain patient account information.',
      icon: Users,
      className: 'patients-card',
      path: '/admin/patients',
      action: 'Manage Patients'
    },
    {
      title: 'Doctors',
      subtitle: 'DOCTOR MANAGEMENT',
      description:
        'Manage doctor accounts, review professional information, and maintain doctor records.',
      icon: Stethoscope,
      className: 'doctors-card',
      path: '/admin/doctors',
      action: 'Manage Doctors'
    },
    {
      title: 'Departments',
      subtitle: 'DEPARTMENT MANAGEMENT',
      description:
        'Organize medical departments, update department details, and manage available specialties.',
      icon: Building2,
      className: 'departments-card',
      path: '/admin/departments',
      action: 'Manage Departments'
    }
  ]

  return (
    <div className="admin-page">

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

        <div className="admin-sidebar-label">
          MAIN MENU
        </div>

        <nav className="admin-sidebar-nav">

          <Link
            to="/admin/dashboard"
            className="admin-side-link active"
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/admin/patients"
            className="admin-side-link"
          >
            <Users size={18} />
            <span>Patients</span>
          </Link>

          <Link
            to="/admin/doctors"
            className="admin-side-link"
          >
            <Contact size={18} />
            <span>Doctors</span>
          </Link>

          <Link
            to="/admin/departments"
            className="admin-side-link"
          >
            <Building2 size={18} />
            <span>Departments</span>
          </Link>

        </nav>

        {/* HELP CARD */}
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

        {/* SIDEBAR BOTTOM */}
        <div className="admin-sidebar-bottom">

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>
              {loggingOut ? 'Logging Out...' : 'Logout'}
            </span>
          </button>

          <div className="admin-sidebar-status">
            <span className="admin-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOPBAR */}
        <div className="admin-topbar">

          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">
              Workspace
            </Link>

            <ChevronRight size={13} />

            <span>Dashboard</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>

        </div>

        {/* DASHBOARD CONTENT */}
        <div className="admin-content">

          {/* WELCOME SECTION */}
          <section className="admin-welcome">

            <div className="admin-welcome-content">

              <div className="admin-eyebrow">
                <Activity size={13} />
                ADMINISTRATOR WORKSPACE
              </div>

              <h1>
                Welcome to your <span>Dashboard!</span>
              </h1>

              <p>
                Manage your MediConnect platform from one place.
                Access patient records, doctor accounts, and medical
                departments through your administration workspace.
              </p>

              <div className="admin-welcome-note">
                <div className="admin-welcome-note-icon">
                  <ShieldCheck size={17} />
                </div>

                <span>
                  Your central workspace for managing the platform.
                </span>
              </div>

            </div>

            <div className="admin-welcome-visual">

              <div className="admin-visual-circle circle-one" />
              <div className="admin-visual-circle circle-two" />

              <div className="admin-visual-card">

                <div className="admin-visual-icon">
                  <HeartPulse size={43} strokeWidth={1.7} />
                </div>

                <div className="admin-visual-line line-one" />
                <div className="admin-visual-line line-two" />

                <div className="admin-visual-badge">
                  <ShieldCheck size={15} />
                  MediConnect
                </div>

              </div>

            </div>

          </section>

          {/* MANAGEMENT SECTION */}
          <section className="admin-management-section">

            <div className="admin-section-heading">

              <div>
                <span className="admin-section-eyebrow">
                  PLATFORM CONTROL
                </span>

                <h2>Management Center</h2>

                <p>
                  Choose a section to view and manage its information.
                </p>
              </div>

              <div className="admin-section-count">
                <span>03</span>
                <small>Management Sections</small>
              </div>

            </div>

            {/* MANAGEMENT CARDS */}
            <div className="admin-cards">

              {managementCards.map((card) => {
                const Icon = card.icon

                return (
                  <article
                    className={`admin-card ${card.className}`}
                    key={card.path}
                  >

                    <div className="admin-card-top">

                      <div className="admin-card-icon">
                        <Icon size={27} strokeWidth={1.9} />
                      </div>

                      <span className="admin-card-number">
                        {managementCards.indexOf(card) + 1}
                      </span>

                    </div>

                    <div className="admin-card-content">

                      <span className="admin-card-subtitle">
                        {card.subtitle}
                      </span>

                      <h3>{card.title}</h3>

                      <p>{card.description}</p>

                    </div>

                    <Link
                      to={card.path}
                      className="admin-card-link"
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
          <section className="admin-bottom-note">

            <div className="admin-bottom-note-icon">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h3>Manage your platform with confidence</h3>

              <p>
                Keep your platform organized by maintaining patient,
                doctor, and department information.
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

export default AdminDashboard
