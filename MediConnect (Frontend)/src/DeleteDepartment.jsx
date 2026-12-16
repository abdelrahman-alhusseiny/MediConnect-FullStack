
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Building2,
  LogOut,
  ShieldCheck,
  HeartPulse,
  ArrowLeft,
  Trash2,
  AlertTriangle,
  XCircle,
  Mail,
  ChevronRight,
  Hash,
  CalendarDays,
  FileText,
  LockKeyhole,
  ShieldAlert,
  Info,
  CheckCircle2
} from 'lucide-react'

import './DeleteDepartment.css'

function DeleteDepartment() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [department, setDepartment] = useState(null)
  const [loadingDepartment, setLoadingDepartment] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        setLoadingDepartment(true)
        setError('')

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
        setDepartment(data)
      } catch (err) {
        console.error('Get Department Error:', err)
        setError(
          err.message || 'Department information could not be loaded.'
        )
      } finally {
        setLoadingDepartment(false)
      }
    }

    fetchDepartment()
  }, [id])

  const handleLogout = async () => {
    try {
      await fetch('/api/Identity/AccountApi/Logout', {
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

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      setError('')
      return
    }

    try {
      setDeleting(true)
      setError('')

      const response = await fetch(
        `/api/Admin/DepartmentApi/DeleteDepartment/${id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      )

      const responseText = await response.text()
      let data = {}

      try {
        data = responseText ? JSON.parse(responseText) : {}
      } catch {
        data = { message: responseText }
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Delete failed. Status: ${response.status}`
        )
      }

      alert(data.message || 'Department deleted successfully.')
      navigate('/admin/departments')
    } catch (err) {
      console.error('Delete Department Error:', err)
      setError(
        err.message || 'Could not delete department. Please try again.'
      )
      setConfirmDelete(false)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="admin-page patient-admin-page patient-details-admin-page delete-patient-admin-page">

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
            <span>Delete Department</span>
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
        <div className="admin-content patient-content patient-details-content delete-patient-content">

          {/* PAGE HEADING */}
          <div className="pd-page-heading delete-patient-heading">

            <div>
              <span className="pd-eyebrow">
                DEPARTMENT MANAGEMENT
              </span>

              <h1>Delete Department</h1>

              <p>
                Review the department information carefully before
                permanently removing it from the platform.
              </p>
            </div>

            <Link to="/admin/departments" className="pd-back-button">
              <ArrowLeft size={17} />
              Back to Departments
            </Link>

          </div>

          {/* DELETE INTRO */}
          <section className="delete-patient-intro">

            <div className="delete-patient-intro-icon">
              <ShieldAlert size={25} />
            </div>

            <div className="delete-patient-intro-text">
              <span>DESTRUCTIVE ACTION</span>
              <h2>Permanent Department Removal</h2>
              <p>
                You are about to remove a department from MediConnect.
                Please review the information and understand the
                consequences before continuing.
              </p>
            </div>

            <div className="delete-patient-id-badge">
              <span>DEPARTMENT ID</span>
              <strong>#{id}</strong>
            </div>

          </section>

          {/* DEPARTMENT INFORMATION */}
          <section className="delete-patient-panel">

            <div className="delete-patient-panel-heading">

              <div className="delete-patient-panel-heading-icon">
                <Building2 size={20} />
              </div>

              <div>
                <h2>Department Record</h2>
                <p>
                  Review the details of the department selected for deletion.
                </p>
              </div>

              <div className="delete-patient-record-status">
                <span />
                Selected Record
              </div>

            </div>

            {loadingDepartment ? (

              <div className="delete-patient-loading">
                <div className="delete-patient-loader" />
                <div>
                  <strong>Loading department information</strong>
                  <p>
                    Please wait while we retrieve this department record.
                  </p>
                </div>
              </div>

            ) : !department ? (

              <div className="delete-department-load-error">
                <XCircle size={20} />
                <div>
                  <strong>Unable to load department</strong>
                  <p>
                    {error || 'Department information could not be loaded.'}
                  </p>
                </div>
              </div>

            ) : (

              <div className="delete-patient-profile">

                <div className="delete-patient-profile-main">

                  <div className="delete-patient-avatar">
                    <Building2 size={37} />
                  </div>

                  <div className="delete-patient-profile-name">
                    <span>SELECTED DEPARTMENT</span>

                    <h3>
                      {department.name || 'Department name unavailable'}
                    </h3>

                    <p>
                      Department ID: <strong>#{department.id}</strong>
                    </p>
                  </div>

                </div>

                <div className="delete-patient-details-grid">

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <Hash size={17} />
                    </div>

                    <div>
                      <span>Department ID</span>
                      <strong>
                        #{department.id ?? id}
                      </strong>
                    </div>
                  </div>

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <Building2 size={17} />
                    </div>

                    <div>
                      <span>Department Name</span>
                      <strong>
                        {department.name || 'Not available'}
                      </strong>
                    </div>
                  </div>

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <CalendarDays size={17} />
                    </div>

                    <div>
                      <span>Created At</span>
                      <strong>
                        {formatDate(department.createdAt)}
                      </strong>
                    </div>
                  </div>

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <FileText size={17} />
                    </div>

                    <div>
                      <span>Description</span>
                      <strong>
                        {department.description || 'Not available'}
                      </strong>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </section>

          {/* CONSEQUENCES */}
          <section className="delete-patient-impact-panel">

            <div className="delete-patient-impact-heading">
              <div className="delete-patient-impact-icon">
                <AlertTriangle size={20} />
              </div>

              <div>
                <h2>Before You Delete</h2>
                <p>
                  Make sure you understand this action.
                </p>
              </div>
            </div>

            <div className="delete-patient-impact-grid">

              <div className="delete-patient-impact-item">
                <div className="delete-patient-impact-item-icon">
                  <FileText size={19} />
                </div>

                <div>
                  <h4>Department Record</h4>
                  <p>
                    The selected department will be removed from
                    the department management list.
                  </p>
                </div>
              </div>

              <div className="delete-patient-impact-item">
                <div className="delete-patient-impact-item-icon">
                  <LockKeyhole size={19} />
                </div>

                <div>
                  <h4>Permanent Action</h4>
                  <p>
                    This operation cannot be undone through this page
                    once the deletion succeeds.
                  </p>
                </div>
              </div>

              <div className="delete-patient-impact-item">
                <div className="delete-patient-impact-item-icon">
                  <ShieldAlert size={19} />
                </div>

                <div>
                  <h4>Administrator Action</h4>
                  <p>
                    Only continue if you have verified that this is
                    the correct department record.
                  </p>
                </div>
              </div>

            </div>

          </section>

          {/* WARNING */}
          <section className="delete-patient-warning-panel">

            <div className="delete-patient-warning-icon">
              <AlertTriangle size={22} />
            </div>

            <div>
              <h3>Important: This action is irreversible</h3>
              <p>
                Deleting this department is a permanent action.
                Please verify the department ID and information above
                before proceeding.
              </p>
            </div>

          </section>

          {/* ERROR */}
          {error && department && (
            <div className="delete-patient-error">
              <XCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {/* CONFIRMATION */}
          <section
            className={`delete-patient-confirm-panel ${
              confirmDelete ? 'is-confirming' : ''
            }`}
          >

            <div className="delete-patient-confirm-content">

              <div className="delete-patient-confirm-icon">
                {confirmDelete ? (
                  <AlertTriangle size={22} />
                ) : (
                  <Trash2 size={22} />
                )}
              </div>

              <div>
                <h3>
                  {confirmDelete
                    ? 'Confirm Permanent Deletion'
                    : 'Ready to remove this department?'}
                </h3>

                <p>
                  {confirmDelete
                    ? `You are one step away from permanently deleting department #${id}. Click the confirmation button to proceed.`
                    : 'Please make sure you have reviewed all the department information before continuing.'}
                </p>
              </div>

            </div>

            {confirmDelete && (
              <div className="delete-patient-final-notice">
                <Info size={17} />
                <span>
                  This is your final confirmation. The department record
                  will be deleted after you continue.
                </span>
              </div>
            )}

            <div className="delete-patient-actions">

              <Link
                to="/admin/departments"
                className="delete-patient-cancel"
              >
                <XCircle size={17} />
                Cancel
              </Link>

              {confirmDelete && (
                <button
                  type="button"
                  className="delete-patient-go-back"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Go Back
                </button>
              )}

              <button
                type="button"
                className="delete-patient-confirm"
                onClick={handleDelete}
                disabled={
                  deleting ||
                  loadingDepartment ||
                  !department
                }
              >
                {deleting ? (
                  <>
                    <span className="delete-patient-button-loader" />
                    Deleting Department...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    {confirmDelete
                      ? 'Yes, Delete Department'
                      : 'Continue to Delete'}
                  </>
                )}
              </button>

            </div>

          </section>

          {/* SECURITY NOTE */}
          <div className="delete-patient-security-note">
            <ShieldCheck size={17} />
            <span>
              MediConnect secure administration · Department records management
            </span>
          </div>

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

export default DeleteDepartment
