
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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
  Activity,
  FileText,
  CalendarDays,
  Hash,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Clock3
} from 'lucide-react'
import './DepartmentDetails.css'

function DepartmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [department, setDepartment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const fetchDepartment = async () => {
    try {
      const response = await fetch(
        `/api/Admin/DepartmentApi/GetDepartment/${id}`,
        { credentials: 'include' }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to load department. Status: ${response.status}`
        )
      }

      const data = await response.json()
      setDepartment(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  useEffect(() => {
    const loadDepartment = async () => {
      try {
        setLoading(true)
        setError('')
        setDepartment(null)
        await fetchDepartment()
      } catch (err) {
        console.error('Get Department Error:', err)
      } finally {
        setLoading(false)
      }
    }

    loadDepartment()
  }, [id])

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const handleRetry = () => {
    setLoading(true)
    setError('')

    fetchDepartment()
      .catch((err) => console.error('Retry Get Department Error:', err))
      .finally(() => setLoading(false))
  }

  const handleLogout = async () => {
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
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="admin-page patient-admin-page patient-details-admin-page department-details-admin-page">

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

          <Link to="/admin/doctors" className="admin-side-link">
            <Contact size={18} />
            <span>Doctors</span>
          </Link>

          <Link to="/admin/departments" className="admin-side-link active">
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

          <a href="mailto:support@mediconnect.com" className="admin-help-link">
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

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOPBAR */}
        <div className="admin-topbar">
          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <Link to="/admin/departments">Departments</Link>
            <ChevronRight size={13} />
            <span>Department Details</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>
        </div>

        {/* DETAILS CONTENT */}
        <div className="admin-content patient-content patient-details-content">

          {/* PAGE HEADING */}
          <section className="pd-page-heading">
            <div>
              <div className="pd-eyebrow">
                <Activity size={13} />
                DEPARTMENT MANAGEMENT
              </div>

              <h1>Department Profile</h1>

              <p>
                Review department information, description and registration
                details for this department.
              </p>
            </div>

            <Link to="/admin/departments" className="pd-back-button">
              <ArrowLeft size={16} />
              Back to Departments
            </Link>
          </section>

          {loading ? (
            <div className="pd-state-card">
              <span className="pd-spinner" />
              <h3>Loading department profile</h3>
              <p>
                Please wait while we retrieve the department information.
              </p>
            </div>
          ) : error ? (
            <div className="pd-state-card pd-error-state">
              <div className="pd-state-icon">
                <AlertCircle size={25} />
              </div>

              <h3>Unable to load department</h3>
              <p>{error}</p>

              <button
                type="button"
                className="pd-primary-button"
                onClick={handleRetry}
              >
                Try Again
              </button>
            </div>
          ) : department ? (
            <div className="pd-layout">

              {/* DEPARTMENT OVERVIEW */}
              <section className="pd-overview-card">
                <div className="pd-overview-top">
                  <div className="pd-overview-label">
                    <span className="pd-live-dot" />
                    DEPARTMENT RECORD
                  </div>

                  <span className="pd-record-id">
                    RECORD #{department.id}
                  </span>
                </div>

                <div className="pd-overview-body">
                  <div className="pd-avatar-column">
                    <div className="pd-avatar-frame dd-department-avatar">
                      <div className="pd-avatar-placeholder">
                        <Building2 size={43} />
                      </div>
                    </div>
                  </div>

                  <div className="pd-overview-info">
                    <span className="pd-profile-caption">
                      DEPARTMENT PROFILE
                    </span>

                    <h2>{department.name || 'Department'}</h2>

                    <div className="pd-profile-meta">
                      <span>
                        <Hash size={15} />
                        Department ID: {department.id}
                      </span>

                      <span>
                        <CalendarDays size={15} />
                        Created: {formatDate(department.createdAt)}
                      </span>
                    </div>

                    <div className="pd-overview-badges">
                      <span className="dd-department-badge">
                        <Building2 size={13} />
                        Medical Department
                      </span>

                      <span className="pd-id-badge">
                        <FileText size={13} />
                        Department #{department.id}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pd-overview-footer">
                  <div>
                    <span>DEPARTMENT NAME</span>
                    <strong>{department.name || 'Not available'}</strong>
                  </div>

                  <div>
                    <span>DEPARTMENT ID</span>
                    <strong>#{department.id}</strong>
                  </div>

                  <div>
                    <span>CREATION DATE</span>
                    <strong>{formatDate(department.createdAt)}</strong>
                  </div>
                </div>
              </section>

              {/* DEPARTMENT INFORMATION */}
              <section className="pd-section-card">
                <div className="pd-section-heading">
                  <div className="pd-section-icon blue">
                    <Building2 size={19} />
                  </div>

                  <div>
                    <span>DEPARTMENT DETAILS</span>
                    <h2>Department Information</h2>
                    <p>
                      Basic identification and information about this
                      department
                    </p>
                  </div>
                </div>

                <div className="pd-info-grid dd-info-grid">
                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <Building2 size={17} />
                    </div>

                    <div>
                      <span>Department Name</span>
                      <strong>{department.name || 'Not available'}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item">
                    <div className="pd-info-icon">
                      <Hash size={17} />
                    </div>

                    <div>
                      <span>Department ID</span>
                      <strong>{department.id ?? 'Not available'}</strong>
                    </div>
                  </div>

                  <div className="pd-info-item dd-description-item">
                    <div className="pd-info-icon">
                      <FileText size={17} />
                    </div>

                    <div>
                      <span>Description</span>
                      <strong>
                        {department.description || 'No description available.'}
                      </strong>
                    </div>
                  </div>
                </div>
              </section>

              {/* ADDITIONAL INFORMATION */}
              <section className="pd-section-card">
                <div className="pd-section-heading">
                  <div className="pd-section-icon purple">
                    <Clock3 size={19} />
                  </div>

                  <div>
                    <span>ADDITIONAL DETAILS</span>
                    <h2>Creation Information</h2>
                    <p>
                      Department registration date and record information
                    </p>
                  </div>
                </div>

                <div className="pd-account-grid dd-account-grid">
                  <div className="pd-account-item">
                    <div className="pd-account-icon">
                      <CalendarDays size={19} />
                    </div>

                    <div>
                      <span>Created At</span>
                      <strong>{formatDate(department.createdAt)}</strong>
                    </div>
                  </div>

                  <div className="pd-account-item">
                    <div className="pd-account-icon">
                      <Hash size={19} />
                    </div>

                    <div>
                      <span>Department ID</span>
                      <strong>{department.id ?? 'Not available'}</strong>
                    </div>
                  </div>
                </div>
              </section>

              {/* DEPARTMENT ACTIONS */}
              <section className="pd-security-card dd-actions-card">
                <div className="pd-security-heading">
                  <div className="pd-security-icon">
                    <Pencil size={21} />
                  </div>

                  <div>
                    <span>DEPARTMENT MANAGEMENT</span>
                    <h2>Department Actions</h2>
                    <p>
                      Manage this department or return to the departments
                      list.
                    </p>
                  </div>
                </div>

                <div className="dd-actions-content">
                  <div className="dd-action-description">
                    <div className="dd-action-description-icon">
                      <CheckCircle2 size={18} />
                    </div>

                    <div>
                      <strong>Department record loaded</strong>
                      <p>
                        You are viewing the details of{' '}
                        {department.name || 'this department'}.
                      </p>
                    </div>
                  </div>

                  <div className="dd-action-buttons">
                    <Link
                      to={`/admin/departments/edit/${department.id}`}
                      className="dd-edit-button"
                    >
                      <Pencil size={16} />
                      Edit Department
                    </Link>

                    <Link
                      to="/admin/departments"
                      className="dd-back-action-button"
                    >
                      <ArrowLeft size={16} />
                      Back to Departments
                    </Link>
                  </div>
                </div>
              </section>
            </div>
          ) : null}
        </div>

        {/* FOOTER */}
        <footer className="admin-footer">
          <div className="admin-footer-brand">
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

export default DepartmentDetails
