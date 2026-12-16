import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Building2,
  LogOut,
  ShieldCheck,
  HeartPulse,
  ArrowLeft,
  Save,
  PencilLine,
  FileText,
  ChevronRight,
  Mail
} from 'lucide-react'

import './EditDepartment.css'

function EditDepartment() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        setLoading(true)
        setError('')
        setLoadFailed(false)

        const response = await fetch(
          `/api/Admin/DepartmentApi/GetDepartment/${id}`,
          {
            credentials: 'include'
          }
        )

        if (!response.ok) {
          throw new Error(
            `Failed to load department. Status: ${response.status}`
          )
        }

        const data = await response.json()

        setName(data.name || '')
        setDescription(data.description || '')
      } catch (err) {
        console.error('Edit Department Loading Error:', err)
        setError(err.message)
        setLoadFailed(true)
      } finally {
        setLoading(false)
      }
    }

    fetchDepartment()
  }, [id])

  const handleLogout = async () => {
    try {
      await fetch(`/api/Identity/AccountApi/Logout`, {
        method: 'POST',
        credentials: 'include'
      })
    } catch (err) {
      console.error('Logout failed:', err)
    } finally {
      sessionStorage.removeItem('userRole')
      navigate('/login')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!name.trim() || !description.trim()) {
      setError('Please fill in all fields.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch(
        `/api/Admin/DepartmentApi/EditDepartment/${id}`,
        {
          method: 'PUT',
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

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || `Update failed. Status: ${response.status}`
        )
      }

      alert(data.message || 'Department updated successfully.')
      navigate('/admin/departments')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-page patient-admin-page patient-details-admin-page edit-department-admin-page">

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

        <span className="admin-sidebar-label">MAIN MENU</span>

        <nav className="admin-sidebar-nav">

          <Link to="/admin/dashboard" className="admin-side-link">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/admin/patients" className="admin-side-link">
            <Users size={19} />
            <span>Patients</span>
          </Link>

          <Link to="/admin/doctors" className="admin-side-link">
            <Stethoscope size={19} />
            <span>Doctors</span>
          </Link>

          <Link
            to="/admin/departments"
            className="admin-side-link active"
          >
            <Building2 size={19} />
            <span>Departments</span>
          </Link>

        </nav>

        <div className="admin-sidebar-help">
          <div className="admin-help-icon">
            <Mail size={18} />
          </div>

          <h4>Need Help?</h4>

          <p>
            Have questions about managing your platform?
            We are here to help you.
          </p>

          <a
            href="mailto:support@mediconnect.com"
            className="admin-help-link"
          >
            Contact Support
          </a>
        </div>

        <div className="admin-sidebar-bottom">

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          <div className="admin-sidebar-status">
            <span className="admin-status-dot" />
            <span>Secure Connection</span>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOPBAR */}
        <header className="admin-topbar">

          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">Workspace</Link>
            <ChevronRight size={15} />
            <Link to="/admin/departments">Departments</Link>
            <ChevronRight size={15} />
            <span>Edit Department</span>
          </div>

          <div className="admin-topbar-actions">

            <div className="admin-topbar-user-info">
              <strong>Administrator</strong>
              <span>Administrator Workspace</span>
            </div>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={20} />
            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="admin-content patient-content patient-details-content edit-department-content">

          <div className="pd-page-heading edit-department-heading">

            <div>
              <span className="pd-eyebrow">
                DEPARTMENT MANAGEMENT
              </span>

              <h1>Edit Department</h1>

              <p>
                Update department name and description.
              </p>
            </div>

            <Link
              to="/admin/departments"
              className="pd-back-button"
            >
              <ArrowLeft size={17} />
              Back to Departments
            </Link>

          </div>

          {/* LOADING STATE */}
          {loading ? (
            <section className="edit-department-state-card">
              <div className="edit-department-loader" />

              <h3>Loading department information</h3>

              <p>
                Please wait while we retrieve the department record.
              </p>
            </section>

          ) : loadFailed ? (

            /* ERROR STATE */
            <section className="edit-department-state-card edit-department-state-error">

              <div className="edit-department-state-icon">
                <Building2 size={25} />
              </div>

              <h3>Unable to load department</h3>

              <p>{error}</p>

              <Link
                to="/admin/departments"
                className="edit-department-state-link"
              >
                Return to Departments
              </Link>

            </section>

          ) : (

            /* EDIT FORM */
            <form
              className="edit-department-form"
              onSubmit={handleSubmit}
            >

              <section className="edit-department-panel">

                <div className="edit-department-panel-heading">

                  <div className="edit-department-panel-icon">
                    <PencilLine size={20} />
                  </div>

                  <div>
                    <h2>Department Information</h2>
                    <p>
                      Edit the department details below. Department ID: #{id}
                    </p>
                  </div>

                </div>

                <div className="edit-department-section-heading">

                  <div className="edit-department-section-icon">
                    <Building2 size={18} />
                  </div>

                  <div>
                    <h3>Basic Information</h3>
                    <p>
                      Update the department name and its description.
                    </p>
                  </div>

                </div>

                <div className="edit-department-fields-grid">

                  <div className="edit-department-field edit-department-full-width">
                    <label htmlFor="departmentName">
                      Department Name
                    </label>

                    <div className="edit-department-input-wrap">
                      <Building2 size={17} />

                      <input
                        id="departmentName"
                        type="text"
                        placeholder="Enter department name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-department-field edit-department-full-width">
                    <label htmlFor="departmentDescription">
                      Description
                    </label>

                    <div className="edit-department-textarea-wrap">
                      <FileText size={17} />

                      <textarea
                        id="departmentDescription"
                        placeholder="Write a short description about this department..."
                        rows="5"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        required
                      />
                    </div>
                  </div>

                </div>

              </section>

              {/* FORM ERROR */}
              {error && (
                <div className="edit-department-form-error">
                  <ShieldCheck size={17} />
                  <span>{error}</span>
                </div>
              )}

              {/* ACTIONS */}
              <div className="edit-department-actions">

                <Link
                  to="/admin/departments"
                  className="edit-department-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  className="edit-department-submit"
                  disabled={saving}
                >
                  <Save size={18} />
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>

              </div>

            </form>
          )}

        </div>

        {/* FOOTER */}
        <footer className="admin-footer">

          <div className="admin-footer-brand">
            <HeartPulse size={17} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>
            © 2026 MediConnect. All rights reserved.
          </span>

        </footer>

      </main>
    </div>
  )
}

export default EditDepartment