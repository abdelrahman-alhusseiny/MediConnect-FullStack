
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
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  VenusAndMars,
  ShieldAlert,
  FileText,
  Info,
  LockKeyhole
} from 'lucide-react'

import './DeleteDoctor.css'

function DeleteDoctor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [doctor, setDoctor] = useState(null)
  const [loadingDoctor, setLoadingDoctor] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoadingDoctor(true)

        const response = await fetch(
          `/api/Admin/DoctorApi/GetDoctor/${id}`,
          {
            credentials: 'include'
          }
        )

        if (!response.ok) {
          throw new Error('Unable to retrieve doctor information.')
        }

        const data = await response.json()
        setDoctor(data.doctor || data.data || data)
      } catch (err) {
        console.error('Get Doctor Error:', err)
        setError(err.message || 'Unable to retrieve doctor information.')
      } finally {
        setLoadingDoctor(false)
      }
    }

    fetchDoctor()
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
        `/api/Admin/DoctorApi/DeleteDoctor/${id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      const result = await response.text()

      if (!response.ok) {
        throw new Error(
          `Delete failed. Status: ${response.status}. ${result}`
        )
      }

      alert('Doctor deleted successfully!')
      navigate('/admin/doctors')
    } catch (err) {
      console.error('Delete Doctor Error:', err)
      setError(err.message)
      setConfirmDelete(false)
    } finally {
      setDeleting(false)
    }
  }

  const doctorName =
    doctor?.fullName ||
    doctor?.name ||
    doctor?.userName ||
    `${doctor?.firstName || ''} ${doctor?.lastName || ''}`.trim() ||
    'Doctor information unavailable'

  const currentImage = doctor?.displayImageUrl
    ? doctor.displayImageUrl.startsWith('http')
      ? doctor.displayImageUrl
      : `http://mediconnect3.runasp.net${doctor.displayImageUrl}`
    : ''

  const formattedDate = doctor?.dateOfBirth
    ? new Date(doctor.dateOfBirth).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : 'Not available'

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

          <Link
            to="/admin/doctors"
            className="admin-side-link active"
          >
            <Stethoscope size={19} />
            <span>Doctors</span>
          </Link>

          <Link to="/admin/departments" className="admin-side-link">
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
            <Link to="/admin/doctors">Doctors</Link>
            <ChevronRight size={15} />
            <span>Delete Doctor</span>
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
                DOCTOR MANAGEMENT
              </span>

              <h1>Delete Doctor</h1>

              <p>
                Review the doctor record carefully before permanently
                removing it from the platform.
              </p>
            </div>

            <Link to="/admin/doctors" className="pd-back-button">
              <ArrowLeft size={17} />
              Back to Doctors
            </Link>

          </div>

          {/* DELETE INTRO */}
          <section className="delete-patient-intro">

            <div className="delete-patient-intro-icon">
              <ShieldAlert size={25} />
            </div>

            <div className="delete-patient-intro-text">
              <span>DESTRUCTIVE ACTION</span>
              <h2>Permanent Doctor Removal</h2>
              <p>
                You are about to remove a doctor record from MediConnect.
                Please review the information and understand the consequences
                before continuing.
              </p>
            </div>

            <div className="delete-patient-id-badge">
              <span>RECORD ID</span>
              <strong>#{id}</strong>
            </div>

          </section>

          {/* DOCTOR INFORMATION */}
          <section className="delete-patient-panel">

            <div className="delete-patient-panel-heading">

              <div className="delete-patient-panel-heading-icon">
                <Stethoscope size={20} />
              </div>

              <div>
                <h2>Doctor Record</h2>
                <p>
                  Review the details of the doctor selected for deletion.
                </p>
              </div>

              <div className="delete-patient-record-status">
                <span />
                Selected Record
              </div>

            </div>

            {loadingDoctor ? (

              <div className="delete-patient-loading">
                <div className="delete-patient-loader" />
                <div>
                  <strong>Loading doctor information</strong>
                  <p>Please wait while we retrieve this doctor record.</p>
                </div>
              </div>

            ) : (

              <div className="delete-patient-profile">

                <div className="delete-patient-profile-main">

                  <div className="delete-patient-avatar">

                    {currentImage ? (
                      <img
                        src={currentImage}
                        alt="Doctor profile"
                      />
                    ) : (
                      <UserRound size={37} />
                    )}

                  </div>

                  <div className="delete-patient-profile-name">
                    <span>SELECTED DOCTOR</span>

                    <h3>{doctorName}</h3>

                    <p>
                      Doctor ID: <strong>#{id}</strong>
                    </p>
                  </div>

                </div>

                <div className="delete-patient-details-grid">

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <Phone size={17} />
                    </div>

                    <div>
                      <span>Phone Number</span>
                      <strong>
                        {doctor?.phoneNumber || doctor?.phone || 'Not available'}
                      </strong>
                    </div>
                  </div>

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <MapPin size={17} />
                    </div>

                    <div>
                      <span>Address</span>
                      <strong>
                        {doctor?.address || 'Not available'}
                      </strong>
                    </div>
                  </div>

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <VenusAndMars size={17} />
                    </div>

                    <div>
                      <span>Gender</span>
                      <strong>
                        {doctor?.gender || 'Not available'}
                      </strong>
                    </div>
                  </div>

                  <div className="delete-patient-detail-item">
                    <div className="delete-patient-detail-icon">
                      <CalendarDays size={17} />
                    </div>

                    <div>
                      <span>Date of Birth</span>
                      <strong>{formattedDate}</strong>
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
                  <h4>Doctor Record</h4>
                  <p>
                    The selected doctor record will be removed from
                    the doctor management list.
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
                    the correct doctor record.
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
                Deleting this doctor is a permanent action. Please verify
                the doctor ID and information above before proceeding.
              </p>
            </div>

          </section>

          {/* ERROR */}
          {error && (
            <div className="delete-patient-error">
              <XCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {/* CONFIRMATION */}
          <section className={`delete-patient-confirm-panel ${confirmDelete ? 'is-confirming' : ''}`}>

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
                    : 'Ready to remove this doctor?'}
                </h3>

                <p>
                  {confirmDelete
                    ? `You are one step away from permanently deleting doctor #${id}. Click the confirmation button to proceed.`
                    : 'Please make sure you have reviewed all the doctor information before continuing.'}
                </p>
              </div>

            </div>

            {confirmDelete && (
              <div className="delete-patient-final-notice">
                <Info size={17} />
                <span>
                  This is your final confirmation. The doctor record will
                  be deleted after you continue.
                </span>
              </div>
            )}

            <div className="delete-patient-actions">

              <Link
                to="/admin/doctors"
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
                disabled={deleting || loadingDoctor || !doctor}
              >
                {deleting ? (
                  <>
                    <span className="delete-patient-button-loader" />
                    Deleting Doctor...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    {confirmDelete
                      ? 'Yes, Delete Doctor'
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
              MediConnect secure administration · Doctor records management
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

export default DeleteDoctor
