import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Building2,
  HeartPulse,
  LifeBuoy,
  LogOut,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Building,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity,
  Layers3,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  FolderOpen,
  CalendarDays,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

import './DoctorList.css'
import './DepartmentList.css'

function DepartmentList() {
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchDepartments = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `/api/Admin/DepartmentApi/GetAllDepartments?searchString=${encodeURIComponent(
            searchTerm.trim()
          )}&currentSort=&currentPage=${currentPage}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: {
              Accept: '*/*'
            },
            signal: controller.signal
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load departments. Please try again.')
        }

        const data = await response.json()

        if (data.success === false) {
          throw new Error(data.message || 'Unable to load departments.')
        }

        setDepartments(
          Array.isArray(data.departments) ? data.departments : []
        )
        setTotalPages(Math.max(1, Number(data.totalPages) || 1))
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err.message || 'Something went wrong while loading departments.'
          )
          setDepartments([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchDepartments()

    return () => controller.abort()
  }, [searchTerm, currentPage])

  const handleSearch = (value) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }

  const handleLogout = async () => {
    if (loggingOut) return

    try {
      setLoggingOut(true)

      const response = await fetch('/api/Identity/AccountApi/Logout', {
        method: 'POST',
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error('Logout failed. Please try again.')
      }

      sessionStorage.removeItem('userRole')
      navigate('/login')
    } catch (err) {
      alert(err.message || 'Unable to logout.')
    } finally {
      setLoggingOut(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '—'

    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, index) => index + 1),
    [totalPages]
  )

  const latestDepartment = useMemo(() => {
    return [...departments]
      .filter(
        (department) =>
          department.createdAt &&
          !Number.isNaN(new Date(department.createdAt).getTime())
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )[0]
  }, [departments])

  return (
    <div className="admin-page doctor-admin-page department-admin-page">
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
            <Stethoscope size={18} />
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
            <LifeBuoy size={18} />
          </div>

          <h3>Need Help?</h3>

          <p>
            Contact our support team if you need assistance managing your
            platform.
          </p>

          <a
            className="admin-help-link"
            href="mailto:support@mediconnect.com"
          >
            Contact Support <ArrowRight size={13} />
          </a>
        </div>

        <div className="admin-sidebar-bottom">
          <button
            className="admin-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={18} />
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>

          <div className="admin-sidebar-status">
            <span className="admin-status-dot" />
            <span>Secure Connection</span>
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="admin-main">
        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <span>Departments</span>
          </div>

          <div className="admin-topbar-actions">
            <span>Administrator Workspace</span>

            <div className="admin-topbar-avatar">
              <ShieldCheck size={18} />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="admin-content department-content">
          {/* WELCOME HERO */}
          <section className="doctor-welcome department-welcome">
            <div className="doctor-welcome-content department-welcome-content">
              <div className="doctor-welcome-tag department-welcome-tag">
                <Sparkles size={13} />
                ADMINISTRATION CENTER
              </div>

              <h1>Department Management</h1>

              <p>
                Organize and manage healthcare departments across your
                MediConnect platform. Keep department information clear,
                accurate, and up to date.
              </p>

              <div className="doctor-welcome-actions department-welcome-actions">
                <Link
                  to="/admin/departments/create"
                  className="doctor-primary-button department-primary-button"
                >
                  <Plus size={16} />
                  Add New Department
                </Link>

                <Link
                  to="/admin/dashboard"
                  className="doctor-secondary-button department-secondary-button"
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>

            <div className="doctor-welcome-art department-welcome-art">
              <div className="department-art-circle department-art-circle-one" />
              <div className="department-art-circle department-art-circle-two" />

              <div className="department-art-main-icon">
                <Building2 size={55} strokeWidth={1.5} />
              </div>

              <div className="department-art-floating department-art-floating-one">
                <Stethoscope size={21} />
              </div>

              <div className="department-art-floating department-art-floating-two">
                <HeartPulse size={20} />
              </div>

              <div className="department-art-floating department-art-floating-three">
                <Activity size={19} />
              </div>
            </div>
          </section>

          {/* SECTION INTRO */}
          <div className="doctor-section-heading department-section-heading">
            <div>
              <span className="doctor-section-eyebrow department-section-eyebrow">
                MANAGEMENT OVERVIEW
              </span>

              <h2>Departments Overview</h2>

              <p>
                A quick look at the department records currently displayed.
              </p>
            </div>

            <span className="doctor-live-badge department-live-badge">
              <span />
              LIVE DATA
            </span>
          </div>

          {/* STATISTICS */}
          <section className="doctor-stats-grid department-stats-grid">
            <div className="doctor-stat-card department-stat-card stat-blue">
              <div className="doctor-stat-icon department-stat-icon">
                <Building2 size={21} />
              </div>

              <div className="doctor-stat-info department-stat-info">
                <span>Departments Displayed</span>
                <strong>{loading ? '—' : departments.length}</strong>
                <small>Records on this page</small>
              </div>
            </div>

            <div className="doctor-stat-card department-stat-card stat-green">
              <div className="doctor-stat-icon department-stat-icon">
                <CalendarDays size={21} />
              </div>

              <div className="doctor-stat-info department-stat-info">
                <span>Current Page</span>
                <strong>{loading ? '—' : currentPage}</strong>
                <small>Selected directory page</small>
              </div>
            </div>

            <div className="doctor-stat-card department-stat-card stat-orange">
              <div className="doctor-stat-icon department-stat-icon">
                <Layers3 size={21} />
              </div>

              <div className="doctor-stat-info department-stat-info">
                <span>Available Pages</span>
                <strong>{loading ? '—' : totalPages}</strong>
                <small>Total pagination pages</small>
              </div>
            </div>

            <div className="doctor-stat-card department-stat-card stat-purple department-latest-stat">
              <div className="doctor-stat-icon department-stat-icon">
                <Activity size={21} />
              </div>

              <div className="doctor-stat-info department-stat-info">
                <span>Latest Department</span>

                <strong title={latestDepartment?.name || ''}>
                  {loading ? '—' : latestDepartment?.name || 'No records'}
                </strong>

                <small>
                  {loading
                    ? 'Loading department data'
                    : latestDepartment
                      ? `Created ${formatDate(latestDepartment.createdAt)}`
                      : 'No dated records on this page'}
                </small>
              </div>
            </div>
          </section>

          {/* OVERVIEW PANELS */}
          <section className="doctor-overview-grid department-overview-grid">
            {/* LATEST DEPARTMENT */}
            <div className="doctor-overview-card department-overview-card department-latest-panel">
              <div className="doctor-overview-card-heading department-overview-card-heading">
                <div>
                  <h3>Latest Department</h3>
                  <p>Newest department on the current page</p>
                </div>

                <div className="department-overview-icon">
                  <Activity size={19} />
                </div>
              </div>

              {loading ? (
                <div className="department-latest-content">
                  <div className="department-latest-placeholder" />
                  <span>Loading department information...</span>
                </div>
              ) : latestDepartment ? (
                <div className="department-latest-content">
                  <div className="department-latest-main">
                    <div className="department-latest-icon">
                      <Building2 size={23} />
                    </div>

                    <div className="department-latest-details">
                      <strong>{latestDepartment.name}</strong>
                      <span>Department ID: {latestDepartment.id}</span>
                    </div>
                  </div>

                  <div className="department-latest-date">
                    <CalendarDays size={16} />
                    <span>
                      Created on {formatDate(latestDepartment.createdAt)}
                    </span>
                  </div>

                  <Link
                    to={`/admin/departments/details/${latestDepartment.id}`}
                    className="department-latest-link"
                  >
                    View Department Details
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              ) : (
                <div className="department-latest-empty">
                  <FolderOpen size={27} />
                  <strong>No department available</strong>
                  <span>
                    There are no dated department records on this page.
                  </span>
                </div>
              )}
            </div>

            {/* QUICK ACTIONS */}
            <div className="doctor-overview-card department-overview-card department-quick-actions">
              <div className="doctor-overview-card-heading department-overview-card-heading">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Shortcuts to manage your platform</p>
                </div>

                <div className="department-overview-icon">
                  <Sparkles size={19} />
                </div>
              </div>

              <Link to="/admin/departments/create">
                <span className="department-quick-icon">
                  <Plus size={17} />
                </span>

                <span>
                  <strong>Create Department</strong>
                  <small>Add a new department to the platform</small>
                </span>

                <ChevronRight size={17} />
              </Link>

              <Link to="/admin/doctors">
                <span className="department-quick-icon green">
                  <Stethoscope size={17} />
                </span>

                <span>
                  <strong>Manage Doctors</strong>
                  <small>View and manage doctor accounts</small>
                </span>

                <ChevronRight size={17} />
              </Link>

              <Link to="/admin/patients">
                <span className="department-quick-icon purple">
                  <Users size={17} />
                </span>

                <span>
                  <strong>Manage Patients</strong>
                  <small>View and manage patient accounts</small>
                </span>

                <ChevronRight size={17} />
              </Link>
            </div>
          </section>

          {/* DEPARTMENT DIRECTORY */}
          <section className="doctor-table-section department-table-section">
            <div className="doctor-table-heading department-table-heading">
              <div>
                <span className="doctor-section-eyebrow department-table-eyebrow">
                  DEPARTMENT DIRECTORY
                </span>

                <h2>All Departments</h2>

                <p>
                  Browse, search, view, and manage department records.
                </p>
              </div>

              <div className="department-search-box">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search departments..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="department-table-wrapper">
              <table className="department-table">
                <thead>
                  <tr>
                    <th>DEPARTMENT NAME</th>
                    <th>DESCRIPTION</th>
                    <th>CREATED AT</th>
                    <th className="department-actions-heading">ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4">
                        <div className="department-state">
                          <div className="department-loader" />
                          <strong>Loading departments...</strong>
                          <span>
                            Please wait while we fetch the latest data.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan="4">
                        <div className="department-state department-error-state">
                          <AlertCircle size={30} />
                          <strong>Unable to load departments</strong>
                          <span>{error}</span>
                        </div>
                      </td>
                    </tr>
                  ) : departments.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        <div className="department-state">
                          <FolderOpen size={32} />
                          <strong>No departments found</strong>
                          <span>
                            {searchTerm
                              ? 'Try another search term or clear your search.'
                              : 'There are no departments available on this page yet.'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    departments.map((department) => (
                      <tr key={department.id}>
                        <td>
                          <div className="department-name-wrapper">
                            <div className="department-row-icon">
                              <Building size={17} />
                            </div>

                            <span className="department-name-cell">
                              {department.name}
                            </span>
                          </div>
                        </td>

                        <td className="department-description-cell">
                          {department.description}
                        </td>

                        <td className="department-date-cell">
                          <span>
                            <CalendarDays size={13} />
                            {formatDate(department.createdAt)}
                          </span>
                        </td>

                        <td className="department-actions-cell">
                          <div className="doctor-actions">
                            <Link
                              to={`/admin/departments/details/${department.id}`}
                              className="doctor-action-button doctor-view-button"
                              title="View Department"
                              aria-label="View Department"
                            >
                              <Eye size={16} />
                            </Link>

                            <Link
                              to={`/admin/departments/edit/${department.id}`}
                              className="doctor-action-button doctor-edit-button"
                              title="Edit Department"
                              aria-label="Edit Department"
                            >
                              <Pencil size={15} />
                            </Link>

                            <Link
                              to={`/admin/departments/delete/${department.id}`}
                              className="doctor-action-button doctor-delete-button"
                              title="Delete Department"
                              aria-label="Delete Department"
                            >
                              <Trash2 size={15} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {!loading && !error && totalPages > 1 && (
              <div className="department-pagination">
                <button
                  className="department-page-button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <div className="department-page-numbers">
                  {pageNumbers.map((page) => (
                    <button
                      key={page}
                      className={`department-page-number ${
                        currentPage === page ? 'active' : ''
                      }`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  className="department-page-button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            )}

            {!loading && !error && (
              <div className="department-table-footer">
                <span>
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            )}
          </section>

          {/* BOTTOM INFO */}
          <section className="department-bottom-info">
            <div className="department-bottom-info-icon">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <strong>Keep Your Department Directory Updated</strong>
              <p>
                Accurate department names and descriptions help keep the
                healthcare platform organized and easier to navigate.
              </p>
            </div>

            <Link to="/admin/departments/create">
              Add Department <ArrowUpRight size={15} />
            </Link>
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

export default DepartmentList