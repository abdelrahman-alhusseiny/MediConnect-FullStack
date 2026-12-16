import { useEffect, useRef, useState } from 'react'
import './DoctorClinics.css'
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
  Plus,
  Search,
  MapPin,
  Phone,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  RefreshCw,
  HeartPulse,
  ChevronRight as BreadcrumbArrow,
  Stethoscope,
  Activity,
  ShieldCheck,
  ArrowRight,
  CalendarPlus,
  MapPinned
} from 'lucide-react'

function DoctorClinics() {
  const navigate = useNavigate()
  const searchTimeout = useRef(null)

  const [clinics, setClinics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchString, setSearchString] = useState('')
  const [currentSort, setCurrentSort] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [selectedClinic, setSelectedClinic] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const doctorLinks = [
    { label: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    { label: 'Clinics', path: '/doctor/clinics', icon: Building2 },
    { label: 'Schedules', path: '/doctor/schedules', icon: CalendarDays },
    { label: 'Appointments', path: '/doctor/appointments', icon: CalendarCheck },
    { label: 'History', path: '/doctor/history', icon: History },
    { label: 'Reviews', path: '/doctor/reviews', icon: MessageSquare },
    { label: 'Notifications', path: '/doctor/notifications', icon: Bell },
    { label: 'My Profile', path: '/doctor/profile', icon: UserRound }
  ]

  async function fetchClinics(
    page = currentPage,
    search = searchString,
    sort = currentSort
  ) {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams()
      params.append('currentPage', page)

      if (search.trim()) params.append('searchString', search.trim())
      if (sort) params.append('currentSort', sort)

      const response = await fetch(
        `/api/Doctor/ClinicApi/GetAllClinics?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to load clinics.')
      }

      const data = await response.json()

      setClinics(data.clinics || [])
      setCurrentPage(data.currentPage || page)
      setTotalPages(data.totalPages || 0)
    } catch (err) {
      console.error('Clinics Error:', err)
      setError(err.message || 'Something went wrong while loading clinics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClinics(1, '', '')

    return () => clearTimeout(searchTimeout.current)
  }, [])

  // Statistics are calculated from the clinics returned by the API
  // for the currently displayed page.
  const uniqueLocations = new Set(
    clinics
      .map((clinic) => clinic.address?.trim().toLowerCase())
      .filter(Boolean)
  ).size

  const clinicsWithPhone = clinics.filter(
    (clinic) => Boolean(clinic.phoneNumber?.trim())
  ).length

  const clinicsWithPrice = clinics
    .map((clinic) => Number(clinic.consultationPrice))
    .filter((price, index) => {
      const rawPrice = clinics[index]?.consultationPrice
      return rawPrice !== null &&
        rawPrice !== undefined &&
        rawPrice !== '' &&
        Number.isFinite(price)
    })

  const averagePrice = clinicsWithPrice.length
    ? clinicsWithPrice.reduce((total, price) => total + price, 0) /
      clinicsWithPrice.length
    : null

  function handleSearchChange(value) {
    setSearchString(value)
    setCurrentPage(1)

    clearTimeout(searchTimeout.current)

    searchTimeout.current = setTimeout(() => {
      fetchClinics(1, value, currentSort)
    }, 350)
  }

  function handleSearch(event) {
    event.preventDefault()
    clearTimeout(searchTimeout.current)
    setCurrentPage(1)
    fetchClinics(1, searchString, currentSort)
  }

  function handleSort(value) {
    clearTimeout(searchTimeout.current)
    setCurrentSort(value)
    setCurrentPage(1)
    fetchClinics(1, searchString, value)
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages) return

    clearTimeout(searchTimeout.current)
    setCurrentPage(page)
    fetchClinics(page, searchString, currentSort)
  }

  async function handleDelete(clinic) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${clinic.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      setDeletingId(clinic.id)

      const response = await fetch(
        `/api/Doctor/ClinicApi/DeleteClinic/${clinic.id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to delete clinic.')
      }

      alert('Clinic deleted successfully!')

      if (selectedClinic?.id === clinic.id) {
        setSelectedClinic(null)
      }

      await fetchClinics(currentPage, searchString, currentSort)
    } catch (err) {
      console.error('Delete Clinic Error:', err)
      alert(err.message || 'Something went wrong!')
    } finally {
      setDeletingId(null)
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

  function formatDate(date) {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="doctor-clinics-page">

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

        <div className="doctor-sidebar-label">DOCTOR WORKSPACE</div>

        <nav className="doctor-sidebar-nav">
          {doctorLinks.map((item) => {
            const Icon = item.icon
            const isActive = item.path === '/doctor/clinics'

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

        <div className="doctor-sidebar-bottom">
          <button
            type="button"
            className="doctor-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>{loggingOut ? 'Logging Out...' : 'Logout'}</span>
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

        {/* TOPBAR - kept unchanged */}
        <div className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Workspace</Link>
            <BreadcrumbArrow size={13} />
            <span>Clinics</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>
            <div className="doctor-topbar-avatar">
              <Stethoscope size={18} />
            </div>
          </div>
        </div>

        <div className="doctor-content">

          {/* PAGE HEADER */}
          <section className="clinics-welcome">
            <div className="clinics-welcome-content">
              <div className="clinics-eyebrow">
                <Activity size={13} />
                CLINIC MANAGEMENT
              </div>

              <h1>
                Manage Your <span>Clinics</span>
              </h1>

              <p>
                Keep your professional locations organized. View clinic
                information, manage consultation prices, and update
                your clinic details whenever needed.
              </p>

              <div className="clinics-welcome-note">
                <ShieldCheck size={17} />
                <span>
                  All your registered clinics in one organized workspace.
                </span>
              </div>
            </div>

            <div className="clinics-welcome-visual">
              <div className="clinics-visual-circle circle-one" />
              <div className="clinics-visual-circle circle-two" />

              <div className="clinics-visual-card">
                <div className="clinics-visual-icon">
                  <Building2 size={43} strokeWidth={1.7} />
                </div>

                <div className="clinics-visual-line line-one" />
                <div className="clinics-visual-line line-two" />

                <div className="clinics-visual-badge">
                  <MapPinned size={15} />
                  My Clinics
                </div>
              </div>
            </div>
          </section>

          {/* SIX LIVE STATISTICS */}
          <section className="clinics-stats">

            <div className="clinic-stat-card">
              <div className="clinic-stat-icon">
                <Building2 size={23} />
              </div>
              <div className="clinic-stat-info">
                <span>REGISTERED CLINICS</span>
                <h3>{loading ? '...' : clinics.length}</h3>
                <small>Clinics on this page</small>
              </div>
            </div>

            <div className="clinic-stat-card">
              <div className="clinic-stat-icon secondary">
                <MapPin size={23} />
              </div>
              <div className="clinic-stat-info">
                <span>UNIQUE LOCATIONS</span>
                <h3>{loading ? '...' : uniqueLocations}</h3>
                <small>Different addresses on this page</small>
              </div>
            </div>

            <div className="clinic-stat-card">
              <div className="clinic-stat-icon third">
                <Phone size={22} />
              </div>
              <div className="clinic-stat-info">
                <span>PHONE CONTACTS</span>
                <h3>{loading ? '...' : clinicsWithPhone}</h3>
                <small>Clinics with a phone number</small>
              </div>
            </div>

            <div className="clinic-stat-card">
              <div className="clinic-stat-icon fourth">
                <DollarSign size={23} />
              </div>
              <div className="clinic-stat-info">
                <span>PRICED CLINICS</span>
                <h3>{loading ? '...' : clinicsWithPrice.length}</h3>
                <small>Clinics with a consultation fee</small>
              </div>
            </div>

            <div className="clinic-stat-card">
              <div className="clinic-stat-icon fifth">
                <Activity size={23} />
              </div>
              <div className="clinic-stat-info">
                <span>AVERAGE CONSULTATION</span>
                <h3>
                  {loading
                    ? '...'
                    : averagePrice === null
                      ? '—'
                      : `${averagePrice.toLocaleString('en-US', {
                          maximumFractionDigits: 2
                        })} EGP`}
                </h3>
                <small>Average fee on this page</small>
              </div>
            </div>

            <div className="clinic-stat-card">
              <div className="clinic-stat-icon sixth">
                <CalendarPlus size={23} />
              </div>
              <div className="clinic-stat-info">
                <span>CURRENT PAGE</span>
                <h3>
                  {loading
                    ? '...'
                    : `${currentPage} / ${totalPages || 1}`}
                </h3>
                <small>Page position in clinic results</small>
              </div>
            </div>

          </section>

          {/* CLINIC MANAGEMENT */}
          <section className="clinics-content">
            <div className="clinics-section-heading">
              <div>
                <span className="clinics-section-eyebrow">
                  YOUR PROFESSIONAL LOCATIONS
                </span>
                <h2>My Clinics</h2>
                <p>View, search, and manage your registered clinics.</p>
              </div>

              <div className="clinics-heading-actions">
                <button
                  type="button"
                  className="refresh-clinics-btn"
                  onClick={() => fetchClinics(currentPage, searchString, currentSort)}
                  disabled={loading}
                >
                  <RefreshCw
                    size={16}
                    className={loading ? 'refresh-spinning' : ''}
                  />
                  REFRESH
                </button>

                <Link to="/doctor/clinics/create" className="add-clinic-btn">
                  <Plus size={17} />
                  ADD NEW CLINIC
                </Link>
              </div>
            </div>

            {/* SEARCH & SORT */}
            <div className="clinics-toolbar">
              <form className="clinic-search" onSubmit={handleSearch}>
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search clinics by name..."
                  value={searchString}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />

                {searchString && (
                  <button
                    type="button"
                    className="clinic-clear-search"
                    onClick={() => {
                      clearTimeout(searchTimeout.current)
                      setSearchString('')
                      setCurrentPage(1)
                      fetchClinics(1, '', currentSort)
                    }}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}

                <button type="submit" className="clinic-search-submit">
                  SEARCH
                </button>
              </form>

              <div className="clinic-sort">
                <ArrowUpDown size={17} />
                <select
                  value={currentSort}
                  onChange={(e) => handleSort(e.target.value)}
                >
                  <option value="">Default Sorting</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="created">Newest First</option>
                </select>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="clinics-error">
                <div>
                  <strong>Unable to load clinics</strong>
                  <p>{error}</p>
                </div>

                <button
                  type="button"
                  onClick={() => fetchClinics(currentPage, searchString, currentSort)}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* LOADING / EMPTY / RESULTS */}
            {loading ? (
              <div className="clinics-loading">
                <div className="clinics-spinner" />
                <h3>Loading your clinics</h3>
                <p>Please wait while we retrieve your clinic information.</p>
              </div>
            ) : !error && clinics.length === 0 ? (
              <div className="clinics-empty">
                <div className="clinics-empty-icon">
                  <Building2 size={40} />
                </div>

                <span className="clinics-empty-eyebrow">
                  NO CLINIC RECORDS
                </span>

                <h3>
                  {searchString ? 'No Matching Clinics' : 'No Clinics Found'}
                </h3>

                <p>
                  {searchString
                    ? 'We could not find any clinics matching your search. Try another clinic name.'
                    : "You haven't added any clinics yet. Start by creating your first clinic."}
                </p>

                {searchString ? (
                  <button
                    type="button"
                    className="add-clinic-btn"
                    onClick={() => {
                      clearTimeout(searchTimeout.current)
                      setSearchString('')
                      setCurrentPage(1)
                      fetchClinics(1, '', currentSort)
                    }}
                  >
                    <RefreshCw size={17} />
                    CLEAR SEARCH
                  </button>
                ) : (
                  <Link to="/doctor/clinics/create" className="add-clinic-btn">
                    <Plus size={18} />
                    CREATE YOUR FIRST CLINIC
                  </Link>
                )}
              </div>
            ) : !error && (
              <>
                <div className="clinics-results-heading">
                  <div>
                    <span>CLINIC DIRECTORY</span>
                    <strong>
                      {clinics.length} {clinics.length === 1 ? 'Clinic' : 'Clinics'}
                    </strong>
                  </div>

                  <span className="clinics-page-indicator">
                    PAGE {currentPage}{totalPages > 0 ? ` OF ${totalPages}` : ''}
                  </span>
                </div>

                {/* CLINIC CARDS */}
                <div className="clinics-grid">
                  {clinics.map((clinic) => (
                    <article className="clinic-card" key={clinic.id}>
                      <div className="clinic-card-header">
                        <div className="clinic-card-icon">
                          <Building2 size={24} />
                        </div>
                        <span className="clinic-id">CLINIC #{clinic.id}</span>
                      </div>

                      <div className="clinic-card-main">
                        <span className="clinic-card-subtitle">
                          REGISTERED LOCATION
                        </span>

                        <h3>{clinic.name}</h3>

                        <div className="clinic-info-row">
                          <MapPin size={16} />
                          <span>{clinic.address || 'Address not available'}</span>
                        </div>

                        <div className="clinic-info-row">
                          <Phone size={16} />
                          <span>{clinic.phoneNumber || 'Phone not available'}</span>
                        </div>
                      </div>

                      <div className="clinic-price">
                        <div>
                          <span>CONSULTATION PRICE</span>
                          <strong>
                            {clinic.consultationPrice ?? '—'}
                            <small>EGP</small>
                          </strong>
                        </div>

                        <div className="clinic-price-icon">
                          <DollarSign size={19} />
                        </div>
                      </div>

                      <div className="clinic-created">
                        <CalendarDays size={14} />
                        Created on {formatDate(clinic.createdAt)}
                      </div>

                      <div className="clinic-card-actions">
                        <button
                          type="button"
                          className="clinic-view-btn"
                          onClick={() => setSelectedClinic(clinic)}
                        >
                          <Eye size={15} />
                          DETAILS
                        </button>

                        <button
                          type="button"
                          className="clinic-edit-btn"
                          onClick={() => navigate(`/doctor/clinics/edit/${clinic.id}`)}
                        >
                          <Edit size={15} />
                          EDIT
                        </button>

                        <button
                          type="button"
                          className="clinic-delete-btn"
                          onClick={() => handleDelete(clinic)}
                          disabled={deletingId === clinic.id}
                        >
                          <Trash2 size={15} />
                          {deletingId === clinic.id ? 'DELETING' : 'DELETE'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {/* PAGINATION */}
                {totalPages > 1 && (
                  <div className="clinics-pagination">
                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1 || loading}
                    >
                      <ChevronLeft size={18} />
                      PREVIOUS
                    </button>

                    <div className="clinic-page-number">
                      <span>Page</span>
                      <strong>{currentPage}</strong>
                      <span>of</span>
                      <strong>{totalPages}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages || loading}
                    >
                      NEXT
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* BOTTOM NOTE */}
          <section className="clinics-bottom-note">
            <div className="clinics-bottom-note-icon">
              <HeartPulse size={21} />
            </div>

            <div>
              <h3>Your clinics, organized in one place</h3>
              <p>
                Keep your clinic locations, contact information, and
                consultation prices up to date.
              </p>
            </div>

            <Link
              to="/doctor/clinics/create"
              className="clinics-bottom-note-link"
            >
              Add Clinic
              <ArrowRight size={16} />
            </Link>
          </section>
        </div>

        {/* FOOTER - kept unchanged */}
        <footer className="doctor-footer">
          <div className="doctor-footer-brand">
            <HeartPulse size={17} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>
          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>
      </main>

      {/* CLINIC DETAILS MODAL */}
      {selectedClinic && (
        <div
          className="clinic-modal-overlay"
          onClick={() => setSelectedClinic(null)}
        >
          <div
            className="clinic-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="clinic-modal-close"
              onClick={() => setSelectedClinic(null)}
              aria-label="Close details"
            >
              ×
            </button>

            <div className="clinic-modal-header">
              <div className="clinic-modal-icon">
                <Building2 size={28} />
              </div>

              <div>
                <span className="clinic-modal-eyebrow">
                  CLINIC INFORMATION
                </span>
                <h2>{selectedClinic.name}</h2>
              </div>
            </div>

            <div className="clinic-modal-divider" />

            <div className="clinic-modal-info">
              <div>
                <MapPin size={19} />
                <div>
                  <small>CLINIC ADDRESS</small>
                  <span>
                    {selectedClinic.address || 'Address not available'}
                  </span>
                </div>
              </div>

              <div>
                <Phone size={19} />
                <div>
                  <small>PHONE NUMBER</small>
                  <span>
                    {selectedClinic.phoneNumber || 'Phone not available'}
                  </span>
                </div>
              </div>

              <div>
                <DollarSign size={19} />
                <div>
                  <small>CONSULTATION PRICE</small>
                  <span>
                    {selectedClinic.consultationPrice ?? '—'} EGP
                  </span>
                </div>
              </div>

              <div>
                <Building2 size={19} />
                <div>
                  <small>CLINIC IDENTIFICATION</small>
                  <span>Clinic ID: {selectedClinic.id}</span>
                </div>
              </div>
            </div>

            <div className="clinic-modal-date">
              <CalendarDays size={15} />
              Created on {formatDate(selectedClinic.createdAt)}
            </div>

            <div className="clinic-modal-actions">
              <button
                type="button"
                className="clinic-modal-edit"
                onClick={() => {
                  const id = selectedClinic.id
                  navigate(`/doctor/clinics/edit/${id}`)
                }}
              >
                <Edit size={16} />
                EDIT CLINIC
              </button>

              <button
                type="button"
                className="clinic-modal-close-action"
                onClick={() => setSelectedClinic(null)}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DoctorClinics