
import { useEffect, useMemo, useState } from 'react'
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
  Search,
  UserRound,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Lock,
  Unlock,
  ChevronLeft,
  Activity,
  Stethoscope,
  UserCheck,
  UserX,
  TrendingUp,
  ClipboardList,
  Sparkles,
  ArrowUpRight,
  Shield,
  CircleCheck
} from 'lucide-react'
import './DoctorList.css'

function DoctorList() {
  const navigate = useNavigate()

  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [togglingId, setTogglingId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loggingOut, setLoggingOut] = useState(false)

  const API_BASE = 'http://mediconnect3.runasp.net'

  async function getDoctors(page = currentPage, search = searchTerm) {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        searchString: search.trim(),
        lockoutStatus: '',
        currentSort: '',
        currentPage: String(page)
      })

      const response = await fetch(
        `/api/Admin/DoctorApi/GetAllDoctors?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || `Failed to load doctors: ${response.status}`)
      }

      const data = await response.json()

      if (data.success === false) {
        throw new Error(data.message || 'Failed to load doctors.')
      }

      setDoctors(data.doctors || [])
      setTotalPages(Math.max(1, Number(data.totalPages) || 1))
    } catch (err) {
      console.error('Get Doctors Error:', err)
      setError(err.message || 'Something went wrong while loading doctors.')
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getDoctors(currentPage, searchTerm)
  }, [currentPage, searchTerm])

  const stats = useMemo(() => {
    const locked = doctors.filter(
      doctor => doctor.appUserLockoutStatus?.toLowerCase() === 'locked'
    ).length

    const active = doctors.length - locked
    const activePercentage = doctors.length
      ? Math.round((active / doctors.length) * 100)
      : 0

    return {
      total: doctors.length,
      active,
      locked,
      activePercentage,
      lockedPercentage: doctors.length ? 100 - activePercentage : 0
    }
  }, [doctors])

  function handleSearch(event) {
    setSearchTerm(event.target.value)
    setCurrentPage(1)
  }

  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  function isDoctorLocked(doctor) {
    return doctor.appUserLockoutStatus?.toLowerCase() === 'locked'
  }

  function getDoctorImage(imageUrl) {
    if (!imageUrl) return null
    if (imageUrl.startsWith('http')) return imageUrl

    return `${API_BASE}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
  }

  async function handleToggleLock(doctor) {
    const currentlyLocked = isDoctorLocked(doctor)
    const action = currentlyLocked ? 'unlock' : 'lock'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${doctor.fullName || 'this doctor'}'s account?`
    )

    if (!confirmed) return

    try {
      setTogglingId(doctor.id)
      setActionError('')

      const response = await fetch(
        `/api/Admin/DoctorApi/ToggleDoctorLock/${doctor.id}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || `Failed to ${action} doctor account.`)
      }

      await getDoctors(currentPage, searchTerm)
      alert(`Doctor account ${action}ed successfully!`)
    } catch (err) {
      console.error('Toggle Doctor Lock Error:', err)
      setActionError(err.message || 'Something went wrong.')
    } finally {
      setTogglingId(null)
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(`/api/Identity/AccountApi/Logout`, {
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
    <div className="admin-page doctor-admin-page">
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

          <Link to="/admin/doctors" className="admin-side-link active">
            <Contact size={18} />
            <span>Doctors</span>
          </Link>

          <Link to="/admin/departments" className="admin-side-link">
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

      {/* MAIN */}
      <main className="admin-main">
        {/* TOPBAR */}
        <div className="admin-topbar">
          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <span>Doctors</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>
            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>
        </div>

        <div className="admin-content doctor-content">
          {/* WELCOME HERO */}
          <section className="doctor-welcome">
            <div className="doctor-welcome-content">
              <div className="doctor-welcome-label">
                <Sparkles size={13} />
                ADMIN CONTROL CENTER
              </div>

              <h1>Doctor Management</h1>

              <p>
                Manage your healthcare professionals, monitor account
                status, and keep your medical network organized.
              </p>

              <div className="doctor-welcome-actions">
                <Link
                  to="/admin/doctors/create"
                  className="doctor-primary-button"
                >
                  <Plus size={17} />
                  Add New Doctor
                </Link>

                <Link
                  to="/admin/dashboard"
                  className="doctor-secondary-button"
                >
                  Back to Dashboard
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>

            <div className="doctor-welcome-art">
              <div className="doctor-art-circle doctor-art-circle-one"></div>
              <div className="doctor-art-circle doctor-art-circle-two"></div>

              <div className="doctor-art-card">
                <div className="doctor-art-icon">
                  <Stethoscope size={35} />
                </div>
                <div className="doctor-art-plus">+</div>
                <span>Healthcare Team</span>
                <strong>Better Care Together</strong>
              </div>

              <div className="doctor-art-floating doctor-art-floating-top">
                <ShieldCheck size={17} />
              </div>

              <div className="doctor-art-floating doctor-art-floating-bottom">
                <HeartPulse size={18} />
              </div>
            </div>
          </section>

          {/* SECTION INTRO */}
          <div className="doctor-section-intro">
            <div>
              <span className="doctor-section-kicker">OVERVIEW</span>
              <h2>Doctors Overview</h2>
              <p>A quick snapshot of the doctors currently displayed.</p>
            </div>

            <div className="doctor-live-indicator">
              <span></span>
              LIVE DATA
            </div>
          </div>

          {/* STATISTICS */}
          <section className="doctor-stats-grid">
            <div className="doctor-stat-card stat-blue">
              <div className="doctor-stat-top">
                <div className="doctor-stat-icon">
                  <Contact size={21} />
                </div>
                <span className="doctor-stat-caption">CURRENT PAGE</span>
              </div>

              <strong className="doctor-stat-number">
                {loading ? '—' : stats.total}
              </strong>

              <span className="doctor-stat-label">Doctors Displayed</span>

              <div className="doctor-stat-bottom">
                <span>Page {currentPage} of {totalPages}</span>
                <ArrowUpRight size={15} />
              </div>
            </div>

            <div className="doctor-stat-card stat-green">
              <div className="doctor-stat-top">
                <div className="doctor-stat-icon">
                  <UserCheck size={21} />
                </div>
                <span className="doctor-stat-caption">AVAILABLE</span>
              </div>

              <strong className="doctor-stat-number">
                {loading ? '—' : stats.active}
              </strong>

              <span className="doctor-stat-label">Active Accounts</span>

              <div className="doctor-stat-bottom">
                <span>On this page</span>
                <CircleCheck size={15} />
              </div>
            </div>

            <div className="doctor-stat-card stat-red">
              <div className="doctor-stat-top">
                <div className="doctor-stat-icon">
                  <UserX size={21} />
                </div>
                <span className="doctor-stat-caption">RESTRICTED</span>
              </div>

              <strong className="doctor-stat-number">
                {loading ? '—' : stats.locked}
              </strong>

              <span className="doctor-stat-label">Locked Accounts</span>

              <div className="doctor-stat-bottom">
                <span>On this page</span>
                <Lock size={14} />
              </div>
            </div>

            <div className="doctor-stat-card stat-purple">
              <div className="doctor-stat-top">
                <div className="doctor-stat-icon">
                  <ClipboardList size={21} />
                </div>
                <span className="doctor-stat-caption">PAGINATION</span>
              </div>

              <strong className="doctor-stat-number">
                {loading ? '—' : totalPages}
              </strong>

              <span className="doctor-stat-label">Available Pages</span>

              <div className="doctor-stat-bottom">
                <span>Doctors directory</span>
                <TrendingUp size={15} />
              </div>
            </div>
          </section>

          {/* OVERVIEW PANELS */}
          <section className="doctor-overview-grid">
            {/* ACCOUNT OVERVIEW */}
            <div className="doctor-overview-card doctor-account-card">
              <div className="doctor-panel-heading">
                <div>
                  <span className="doctor-panel-kicker">ACCOUNT HEALTH</span>
                  <h3>Account Overview</h3>
                </div>

                <div className="doctor-panel-icon">
                  <Shield size={19} />
                </div>
              </div>

              {loading ? (
                <div className="doctor-panel-loading">
                  Loading account data...
                </div>
              ) : (
                <>
                  <div className="doctor-account-numbers">
                    <div>
                      <strong>{stats.active}</strong>
                      <span>Active</span>
                    </div>

                    <div>
                      <strong>{stats.locked}</strong>
                      <span>Locked</span>
                    </div>
                  </div>

                  <div className="doctor-progress-track">
                    <div
                      className="doctor-progress-active"
                      style={{ width: `${stats.activePercentage}%` }}
                    ></div>

                    <div
                      className="doctor-progress-locked"
                      style={{ width: `${stats.lockedPercentage}%` }}
                    ></div>
                  </div>

                  <div className="doctor-progress-legend">
                    <span>
                      <i className="legend-active"></i>
                      Active ({stats.activePercentage}%)
                    </span>

                    <span>
                      <i className="legend-locked"></i>
                      Locked ({stats.lockedPercentage}%)
                    </span>
                  </div>

                  <p className="doctor-panel-note">
                    Account status breakdown for the doctors currently displayed.
                  </p>
                </>
              )}
            </div>

            {/* QUICK ACTIONS */}
            <div className="doctor-overview-card doctor-quick-card">
              <div className="doctor-panel-heading">
                <div>
                  <span className="doctor-panel-kicker">SHORTCUTS</span>
                  <h3>Quick Actions</h3>
                </div>

                <div className="doctor-panel-icon">
                  <Activity size={19} />
                </div>
              </div>

              <div className="doctor-quick-actions">
                <Link
                  to="/admin/doctors/create"
                  className="doctor-quick-action"
                >
                  <span className="quick-icon quick-blue">
                    <Plus size={17} />
                  </span>

                  <span>
                    <strong>Add New Doctor</strong>
                    <small>Register a healthcare professional</small>
                  </span>

                  <ChevronRight size={16} />
                </Link>

                <Link
                  to="/admin/departments"
                  className="doctor-quick-action"
                >
                  <span className="quick-icon quick-purple">
                    <Building2 size={17} />
                  </span>

                  <span>
                    <strong>Manage Departments</strong>
                    <small>View and organize departments</small>
                  </span>

                  <ChevronRight size={16} />
                </Link>

                <Link
                  to="/admin/patients"
                  className="doctor-quick-action"
                >
                  <span className="quick-icon quick-green">
                    <Users size={17} />
                  </span>

                  <span>
                    <strong>Patient Directory</strong>
                    <small>Go to patient management</small>
                  </span>

                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </section>

          {/* DOCTOR DIRECTORY */}
          <section className="doctor-table-section">
            <div className="doctor-table-heading">
              <div>
                <span className="doctor-section-eyebrow">
                  DOCTOR DIRECTORY
                </span>

                <h2>All Doctors</h2>

                <p>
                  Search, review, and manage doctor accounts from this table.
                </p>
              </div>

              <div className="doctor-search-box">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search doctors..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            </div>

            {actionError && (
              <div className="doctor-action-error">
                {actionError}
              </div>
            )}

            {error && (
              <div className="doctor-error">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => getDoctors(currentPage, searchTerm)}
                >
                  Try Again
                </button>
              </div>
            )}

            {!error && (
              <div className="doctor-table-wrapper">
                <table className="doctor-table">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Email Address</th>
                      <th>Phone</th>
                      <th>Account Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="doctor-state-cell">
                          <div className="doctor-loading">
                            <span className="doctor-spinner"></span>
                            Loading doctors...
                          </div>
                        </td>
                      </tr>
                    ) : doctors.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="doctor-state-cell">
                          <div className="doctor-empty">
                            <div className="doctor-empty-icon">
                              <UserRound size={25} />
                            </div>

                            <h3>No Doctors Found</h3>

                            <p>
                              {searchTerm
                                ? 'No doctors match your search.'
                                : 'There are no doctor records to display.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      doctors.map(doctor => {
                        const locked = isDoctorLocked(doctor)
                        const image = getDoctorImage(doctor.displayImageUrl)

                        return (
                          <tr key={doctor.id}>
                            <td>
                              <div className="doctor-identity">
                                {image ? (
                                  <img
                                    src={image}
                                    alt={doctor.fullName || 'Doctor'}
                                    className="doctor-avatar"
                                    onError={event => {
                                      event.currentTarget.style.display = 'none'
                                      const fallback = event.currentTarget.nextElementSibling
                                      if (fallback) fallback.style.display = 'flex'
                                    }}
                                  />
                                ) : null}

                                <div
                                  className="doctor-avatar doctor-avatar-placeholder"
                                  style={{ display: image ? 'none' : 'flex' }}
                                >
                                  <UserRound size={19} />
                                </div>

                                <div className="doctor-identity-info">
                                  <strong>
                                    {doctor.fullName || 'Unknown Doctor'}
                                  </strong>

                                  <span>Doctor ID: {doctor.id}</span>
                                </div>
                              </div>
                            </td>

                            <td className="doctor-email">
                              {doctor.appUserEmail || '—'}
                            </td>

                            <td className="doctor-phone">
                              {doctor.phone || '—'}
                            </td>

                            {/* ACCOUNT STATUS */}
                            <td>
                              <span
                                className={`doctor-status ${
                                  locked ? 'locked' : 'active'
                                }`}
                              >
                                {locked ? (
                                  <Lock size={13} />
                                ) : (
                                  <Unlock size={13} />
                                )}

                                {locked ? 'Locked' : 'Active'}
                              </span>
                            </td>

                            {/* ACTIONS */}
                            <td>
                              <div className="doctor-actions">
                                <Link
                                  to={`/admin/doctors/details/${doctor.id}`}
                                  className="doctor-action-button doctor-view-button"
                                  title="View Doctor"
                                  aria-label="View Doctor"
                                >
                                  <Eye size={16} />
                                </Link>

                                <Link
                                  to={`/admin/doctors/edit/${doctor.id}`}
                                  className="doctor-action-button doctor-edit-button"
                                  title="Edit Doctor"
                                  aria-label="Edit Doctor"
                                >
                                  <Pencil size={16} />
                                </Link>

                                <Link
                                  to={`/admin/doctors/delete/${doctor.id}`}
                                  className="doctor-action-button doctor-delete-button"
                                  title="Delete Doctor"
                                  aria-label="Delete Doctor"
                                >
                                  <Trash2 size={16} />
                                </Link>

                                <button
                                  type="button"
                                  className={`doctor-action-button ${
                                    locked
                                      ? 'doctor-lock-button'
                                      : 'doctor-unlock-button'
                                  }`}
                                  title={locked ? 'Unlock Doctor' : 'Lock Doctor'}
                                  aria-label={locked ? 'Unlock Doctor' : 'Lock Doctor'}
                                  disabled={togglingId === doctor.id}
                                  onClick={() => handleToggleLock(doctor)}
                                >
                                  {locked
                                    ? <Lock size={16} />
                                    : <Unlock size={16} />}
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* PAGINATION */}
            {!loading && !error && doctors.length > 0 && (
              <div className="doctor-pagination">
                <div className="doctor-pagination-controls">
                  <button
                    type="button"
                    className="doctor-pagination-nav"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map(page => (
                    <button
                      type="button"
                      key={page}
                      className={`doctor-pagination-number ${
                        currentPage === page ? 'active' : ''
                      }`}
                      onClick={() => goToPage(page)}
                      aria-current={currentPage === page ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="doctor-pagination-nav"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* BOTTOM INFORMATION */}
          <section className="doctor-bottom-info">
            <div className="doctor-bottom-info-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <strong>Keep your doctor directory up to date</strong>
              <p>
                Review account statuses regularly and make sure your
                healthcare professionals have the correct access.
              </p>
            </div>

            <div className="doctor-bottom-info-badge">
              <Lock size={12} />
              Secure Admin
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

export default DoctorList
