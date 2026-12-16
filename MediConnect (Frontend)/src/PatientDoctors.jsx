import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  CalendarCheck,
  History,
  Bell,
  UserRound,
  LogOut,
  ArrowUpRight,
  Star,
  Stethoscope,
  SlidersHorizontal,
  RefreshCw,
  Users,
  X,
  HeartPulse,
  ChevronRight,
  Activity,
  ClipboardList
} from 'lucide-react'
import './PatientDoctors.css'

const API_BASE_URL = 'http://mediconnect3.runasp.net'

function PatientDoctors() {
  const navigate = useNavigate()

  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [searchString, setSearchString] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const patientLinks = [
    { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
    { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
    { label: 'History', path: '/patient/history', icon: History },
    { label: 'Notifications', path: '/patient/notifications', icon: Bell },
    { label: 'My Profile', path: '/patient/profile', icon: UserRound }
  ]

  useEffect(() => {
    fetchDoctors()
  }, [currentPage, searchString, departmentId])

  async function fetchDoctors() {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams()
      params.append('currentPage', currentPage)

      if (searchString.trim()) {
        params.append('searchString', searchString.trim())
      }

      if (departmentId) {
        params.append('departmentId', departmentId)
      }

      const response = await fetch(
        `/api/Patient/BookingApi/GetAllDoctors?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: '*/*' }
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to load doctors.')
      }

      const data = await response.json()

      setDoctors(Array.isArray(data.doctors) ? data.doctors : [])
      setTotalPages(data.totalPages || 1)
    } catch (err) {
      console.error('Get Doctors Error:', err)
      setError(err.message || 'Something went wrong while loading doctors.')
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDepartments()
  }, [])

 async function loadDepartments() {
  try {
    const allDepartments = [];

    // Get first page
    const firstResponse = await fetch(
      `/api/Admin/DepartmentApi/GetAllDepartments?currentPage=1`,
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: '*/*',
        },
      }
    );

    if (!firstResponse.ok) {
      throw new Error('Failed to load departments');
    }

    const firstData = await firstResponse.json();

    allDepartments.push(...(firstData.departments || []));

    const totalPages = Number(firstData.totalPages) || 1;

    // Get remaining pages
    for (let page = 2; page <= totalPages; page++) {
      const response = await fetch(
        `/api/Admin/DepartmentApi/GetAllDepartments?currentPage=${page}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to load departments page ${page}`);
      }

      const data = await response.json();

      allDepartments.push(...(data.departments || []));
    }

    // Remove duplicates using department ID
    const uniqueDepartments = Array.from(
      new Map(
        allDepartments.map((department) => [
          department.id,
          department,
        ])
      ).values()
    );

    setDepartments(uniqueDepartments);

  } catch (error) {
    console.error('Load Departments Error:', error);
  }
}

  function handleSearchChange(value) {
    setSearchString(value)
    setCurrentPage(1)
  }

  function handleDepartmentChange(value) {
    setDepartmentId(value)
    setCurrentPage(1)
  }

  function clearFilters() {
    setSearchString('')
    setDepartmentId('')
    setCurrentPage(1)
  }

  async function handleLogout() {
    try {
      setLoggingOut(true)

      const response = await fetch(
        `/api/Identity/AccountApi/Logout`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: '*/*' }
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

  function getDoctorImage(imageUrl) {
    if (!imageUrl) return ''
    if (imageUrl.startsWith('http')) return imageUrl
    return `${API_BASE_URL}${imageUrl}`
  }

  function renderStars(rating) {
    const value = Number(rating) || 0

    return (
      <div className="pd-rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={15}
            fill={star <= Math.round(value) ? '#f4b942' : 'none'}
            color={star <= Math.round(value) ? '#f4b942' : '#cbd5d9'}
          />
        ))}
      </div>
    )
  }

  // Statistics calculated from the doctors currently displayed
  const ratedDoctors = doctors.filter(
    (doctor) => Number(doctor.averageRating) > 0
  )

  const specialtiesCount = new Set(
    doctors
      .map((doctor) => doctor.departmentName)
      .filter(Boolean)
  ).size

  const averageRating = ratedDoctors.length
    ? ratedDoctors.reduce(
        (total, doctor) => total + Number(doctor.averageRating),
        0
      ) / ratedDoctors.length
    : 0

  const highestRating = ratedDoctors.length
    ? Math.max(...ratedDoctors.map((doctor) => Number(doctor.averageRating)))
    : 0

  const statistics = [
    {
      label: 'Doctors on Page',
      value: doctors.length,
      note: 'Currently displayed',
      icon: Users,
      type: 'count'
    },
    {
      label: 'Specialties',
      value: specialtiesCount,
      note: 'Represented on this page',
      icon: Stethoscope,
      type: 'count'
    },
    {
      label: 'Rated Doctors',
      value: ratedDoctors.length,
      note: 'Doctors with ratings',
      icon: Star,
      type: 'count'
    },
    {
      label: 'Without Rating',
      value: doctors.length - ratedDoctors.length,
      note: 'No rating available',
      icon: Activity,
      type: 'count'
    },
    {
      label: 'Average Rating',
      value: averageRating.toFixed(2),
      note: 'Out of 5.00',
      icon: Star,
      type: 'decimal'
    },
    {
      label: 'Highest Rating',
      value: highestRating.toFixed(2),
      note: 'Out of 5.00',
      icon: ArrowUpRight,
      type: 'decimal'
    }
  ]

  return (
    <div className="patient-doctors-page">

      {/* SIDEBAR */}
      <aside className="patient-sidebar">
        <Link to="/patient/dashboard" className="patient-brand">
          <div className="patient-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div className="patient-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="patient-sidebar-label">
          PATIENT WORKSPACE
        </div>

        <nav className="patient-sidebar-nav">
          {patientLinks.map((item) => {
            const Icon = item.icon
            const isActive = item.path === '/patient/booking'

            return (
              <Link
                to={item.path}
                key={item.path}
                className={`patient-side-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="patient-sidebar-bottom">
          <button
            type="button"
            className="patient-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot" />
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="patient-main">

        {/* TOPBAR */}
        <div className="patient-topbar">
          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={13} />
            <Link to="/patient/booking">Booking</Link>
            <ChevronRight size={13} />
            <span>Find Doctors</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>
            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="patient-content">

          {/* PAGE HEADING */}
          <section className="pd-page-heading">
            <div className="pd-heading-content">
              <div className="pd-heading-eyebrow">
                <Activity size={14} />
                MEDICONNECT BOOKING
              </div>

              <h1>Find Your Doctor</h1>

              <p>
                Find the right specialist for your healthcare needs.
                Explore doctors, compare ratings, and book your appointment.
              </p>
            </div>

            <div className="pd-heading-visual">
              <div className="pd-heading-visual-circle">
                <Stethoscope size={46} />
              </div>

              <div className="pd-heading-visual-small">
                <HeartPulse size={21} />
              </div>
            </div>
          </section>

          {/* SIX STATISTICS */}
          <section className="pd-statistics-grid">
            {statistics.map((stat) => {
              const Icon = stat.icon

              return (
                <div className="pd-stat-card" key={stat.label}>
                  <div className="pd-stat-top">
                    <div className="pd-stat-icon">
                      <Icon size={19} />
                    </div>

                    {stat.type === 'decimal' && (
                      <span className="pd-stat-decimal-badge">
                        / 5.00
                      </span>
                    )}
                  </div>

                  <div className="pd-stat-value">
                    {stat.value}
                  </div>

                  <h3>{stat.label}</h3>
                  <p>{stat.note}</p>
                </div>
              )
            })}
          </section>

          {/* DOCTORS SECTION */}
          <section className="pd-doctors-section">

            <div className="pd-section-heading">
              <div>
                <span className="pd-section-eyebrow">
                  OUR MEDICAL SPECIALISTS
                </span>

                <h2>Explore Doctors</h2>

                <p>
                  Choose the doctor who best suits your needs.
                </p>
              </div>

              <div className="pd-doctors-count">
                <div className="pd-count-icon">
                  <Users size={18} />
                </div>

                <div>
                  <strong>{doctors.length}</strong>
                  <span>Doctors Found</span>
                </div>
              </div>
            </div>

            {/* FILTERS */}
            <div className="pd-filters-card">
              <div className="pd-filters-heading">
                <div className="pd-filter-heading-icon">
                  <SlidersHorizontal size={17} />
                </div>

                <div>
                  <h3>Find Your Specialist</h3>
                  <p>Search by doctor name or medical department.</p>
                </div>
              </div>

              <div className="pd-filters">
                <div className="pd-search-box">
                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search doctor by name..."
                    value={searchString}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />

                  {searchString && (
                    <button
                      type="button"
                      className="pd-clear-search"
                      onClick={() => handleSearchChange('')}
                      title="Clear search"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <div className="pd-department-filter">
                  <SlidersHorizontal size={18} />

                  <select
                    value={departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                  >
                    <option value="">All Departments</option>

                    {departments.map((department) => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="pd-reset-btn"
                  onClick={clearFilters}
                >
                  <RefreshCw size={16} />
                  Reset Filters
                </button>
              </div>
            </div>

            {/* RESULTS HEADING */}
            <div className="pd-results-heading">
              <div>
                <h3>Available Doctors</h3>
                <p>Browse the doctors available on MediConnect.</p>
              </div>

              {(searchString || departmentId) && (
                <button
                  type="button"
                  className="pd-clear-filters"
                  onClick={clearFilters}
                >
                  <X size={14} />
                  Clear active filters
                </button>
              )}
            </div>

            {/* LOADING */}
            {loading && (
              <div className="pd-message">
                <div className="pd-spinner" />
                <h3>Loading Doctors...</h3>
                <p>
                  Please wait while we load the available doctors.
                </p>
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="pd-message pd-error">
                <div className="pd-message-icon">
                  <X size={25} />
                </div>

                <h3>Unable to Load Doctors</h3>
                <p>{error}</p>

                <button
                  type="button"
                  className="pd-retry-btn"
                  onClick={fetchDoctors}
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              </div>
            )}

            {/* EMPTY */}
            {!loading && !error && doctors.length === 0 && (
              <div className="pd-message pd-empty">
                <div className="pd-message-icon">
                  <Users size={27} />
                </div>

                <h3>No Doctors Found</h3>

                <p>
                  We couldn't find any doctors matching your search.
                  Try changing your search or department.
                </p>

                <button
                  type="button"
                  className="pd-retry-btn"
                  onClick={clearFilters}
                >
                  <RefreshCw size={15} />
                  Clear Filters
                </button>
              </div>
            )}

            {/* DOCTORS GRID */}
            {!loading && !error && doctors.length > 0 && (
              <div className="pd-doctors-grid">
                {doctors.map((doctor) => (
                  <article
                    className="pd-doctor-card"
                    key={doctor.doctorId}
                  >
                    <div className="pd-doctor-image-wrapper">
                      {doctor.displayImageUrl ? (
                        <img
                          src={getDoctorImage(doctor.displayImageUrl)}
                          alt={doctor.fullName}
                          className="pd-doctor-image"
                        />
                      ) : (
                        <div className="pd-doctor-image-placeholder">
                          <UserRound size={55} />
                        </div>
                      )}

                      <span className="pd-department-badge">
                        {doctor.departmentName}
                      </span>
                    </div>

                    <div className="pd-doctor-info">
                      <div className="pd-doctor-main-info">
                        <h3>{doctor.fullName}</h3>

                        <div className="pd-doctor-specialty">
                          <Stethoscope size={15} />
                          <span>{doctor.departmentName}</span>
                        </div>
                      </div>

                      <div className="pd-doctor-details">
                        <div>
                          <span className="pd-detail-label">AGE</span>
                          <strong>{doctor.age} Years</strong>
                        </div>

                        <div>
                          <span className="pd-detail-label">GENDER</span>
                          <strong>{doctor.gender}</strong>
                        </div>
                      </div>

                      <div className="pd-doctor-rating">
                        {renderStars(doctor.averageRating)}

                        <span>
                          {Number(doctor.averageRating || 0).toFixed(1)}
                          <small> / 5</small>
                        </span>
                      </div>

                      <Link
                        to={`/patient/booking/doctors/${doctor.doctorId}`}
                        className="pd-view-profile-btn"
                      >
                        View Profile
                        <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {!loading && !error && doctors.length > 0 && totalPages > 1 && (
              <div className="pd-pagination">
                <button
                  type="button"
                  className="pd-pagination-prev"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Previous
                </button>

                <div className="pd-page-numbers">
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={currentPage === page ? 'active' : ''}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pd-pagination-next"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Next
                </button>
              </div>
            )}

          </section>
        </div>

        {/* FOOTER */}
        <footer className="patient-footer">
          <div className="patient-footer-brand">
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

export default PatientDoctors