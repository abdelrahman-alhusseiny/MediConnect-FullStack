
import { useState } from 'react'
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
  Plus,
  FileText,
  Layers,
  Info,
  BadgeCheck
} from 'lucide-react'
import './CreateDepartment.css'

function CreateDepartment() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter department name.')
      return
    }

    if (!description.trim()) {
      setError('Please enter department description.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        '/api/Admin/DepartmentApi/CreateDepartment',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: '*/*'
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim()
          })
        }
      )

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.message ||
          `Department creation failed. Status: ${response.status}`
        )
      }

      alert(result?.message || 'Department created successfully!')
      navigate('/admin/departments')
    } catch (err) {
      console.error('Create Department Error:', err)
      setError(err.message || 'Something went wrong!')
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
    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="admin-page doctor-admin-page create-department-page">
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

          <Link
            to="/admin/departments"
            className="admin-side-link active"
          >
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
            <Link to="/admin/departments">Departments</Link>
            <ChevronRight size={13} />
            <span>Add New Department</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="admin-content create-department-content">
          <div className="create-department-back-row">
            <Link
              to="/admin/departments"
              className="create-department-back"
            >
              <ChevronRight size={16} />
              Back to Departments
            </Link>
          </div>

          {/* PAGE HEADING */}
          <section className="create-department-heading">
            <div>
              <div className="create-department-eyebrow">
                <Plus size={14} />
                DEPARTMENT MANAGEMENT
              </div>

              <h1>Create New Department</h1>

              <p>
                Add a new medical department to your MediConnect
                platform and provide its basic information.
              </p>
            </div>

            <div className="create-department-heading-icon">
              <Building2 size={30} />
            </div>
          </section>

          {/* PROGRESS CARD */}
          <section className="create-department-progress">
            <div className="create-department-progress-icon">
              <Layers size={21} />
            </div>

            <div className="create-department-progress-content">
              <div className="create-department-progress-top">
                <strong>Department Information</strong>
                <span>Complete all required fields</span>
              </div>

              <div className="create-department-progress-track">
                <div />
              </div>
            </div>

            <div className="create-department-progress-step">
              <span>STEP</span>
              <strong>01 / 01</strong>
            </div>
          </section>

          {/* FORM */}
          <form
            className="create-department-form"
            onSubmit={handleSubmit}
          >
            <section className="create-department-form-section">
              <div className="create-department-section-heading">
                <div className="create-department-section-icon">
                  <Building2 size={21} />
                </div>

                <div>
                  <h2>Department Details</h2>
                  <p>
                    Enter the department name and its description.
                  </p>
                </div>

                <span className="create-department-required-note">
                  * Required fields
                </span>
              </div>

              <div className="create-department-fields">
                <div className="create-department-field">
                  <label htmlFor="department-name">
                    Department Name <span>*</span>
                  </label>

                  <div className="create-department-input-wrap">
                    <Building2 size={18} />

                    <input
                      id="department-name"
                      type="text"
                      placeholder="Enter department name"
                      value={name}
                      onChange={event => setName(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="create-department-field">
                  <label htmlFor="department-description">
                    Department Description <span>*</span>
                  </label>

                  <div className="create-department-textarea-wrap">
                    <FileText size={18} />

                    <textarea
                      id="department-description"
                      placeholder="Enter a description for this medical department..."
                      rows={5}
                      value={description}
                      onChange={event =>
                        setDescription(event.target.value)
                      }
                      required
                    />
                  </div>

                  <span className="create-department-field-hint">
                    Provide a clear description to help identify the
                    department and its medical services.
                  </span>
                </div>
              </div>
            </section>

            {error && (
              <div className="create-department-error" role="alert">
                {error}
              </div>
            )}

            {/* FORM ACTIONS */}
            <div className="create-department-actions">
              <div className="create-department-privacy-note">
                <ShieldCheck size={18} />
                <span>Department information is handled securely.</span>
              </div>

              <div className="create-department-action-buttons">
                <Link
                  to="/admin/departments"
                  className="create-department-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  className="create-department-submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="create-department-spinner" />
                      Creating Department...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Department
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* BOTTOM INFO */}
          <section className="create-department-bottom-info">
            <div className="create-department-bottom-icon">
              <BadgeCheck size={22} />
            </div>

            <div>
              <strong>Organize your healthcare services</strong>
              <p>
                Create and manage medical departments to help organize
                doctors and improve the patient experience across
                MediConnect.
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

export default CreateDepartment
