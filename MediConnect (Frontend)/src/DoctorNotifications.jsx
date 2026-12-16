import { useEffect, useRef, useState } from 'react'
import './DoctorNotifications.css'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  CalendarCheck,
  History,
  MessageSquare,
  Bell,
  UserCircle,
  LogOut,
  Search,
  Clock,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  RefreshCw,
  X,
  Trash2,
  BellRing,
  Info,
  CalendarClock,
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  ShieldCheck,
  Mail,
  FileText,
  CreditCard
} from 'lucide-react'

const NOTIFICATION_TYPES = [
  'Appointment',
  'Payment',
  'System',
  'Health',
  'Account',
  'Review'
]

const NOTIFICATIONS_PAGE_SIZE_FALLBACK = 5

function normalizeValue(value) {
  return String(value ?? '').trim().toLowerCase()
}

function getNotificationTimestamp(notification) {
  if (!notification?.createdAt) return null

  const timestamp = new Date(notification.createdAt).getTime()
  return Number.isNaN(timestamp) ? null : timestamp
}

function sortNotifications(items, sortValue) {
  const sorted = [...items]

  switch (sortValue) {
    case 'date':
      return sorted.sort((a, b) => {
        const dateA = getNotificationTimestamp(a)
        const dateB = getNotificationTimestamp(b)

        if (dateA === null && dateB === null) return 0
        if (dateA === null) return 1
        if (dateB === null) return -1

        return dateA - dateB
      })

    case 'date_desc':
      return sorted.sort((a, b) => {
        const dateA = getNotificationTimestamp(a)
        const dateB = getNotificationTimestamp(b)

        if (dateA === null && dateB === null) return 0
        if (dateA === null) return 1
        if (dateB === null) return -1

        return dateB - dateA
      })

    case 'type':
      return sorted.sort((a, b) =>
        normalizeValue(a.type).localeCompare(
          normalizeValue(b.type),
          undefined,
          {
            sensitivity: 'base',
            numeric: true
          }
        )
      )

    case 'type_desc':
      return sorted.sort((a, b) =>
        normalizeValue(b.type).localeCompare(
          normalizeValue(a.type),
          undefined,
          {
            sensitivity: 'base',
            numeric: true
          }
        )
      )

    default:
      // Keep the order returned by the API when Default Sorting is selected.
      return sorted
  }
}

function DoctorNotifications() {
  const navigate = useNavigate()
  const searchTimeoutRef = useRef(null)
  const notificationsRequestIdRef = useRef(0)

  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [searchString, setSearchString] = useState('')
  const [typeStatus, setTypeStatus] = useState('')
  const [notificationType, setNotificationType] = useState('')
  const [currentSort, setCurrentSort] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [selectedNotification, setSelectedNotification] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const [deletingId, setDeletingId] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  function clearSearchTimeout() {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
      searchTimeoutRef.current = null
    }
  }

  async function fetchNotifications(
    page = 1,
    search = searchString,
    status = typeStatus,
    sort = currentSort,
    selectedType = notificationType
  ) {
    const requestId = ++notificationsRequestIdRef.current

    try {
      setLoading(true)
      setError('')
      setActionError('')

      const allNotifications = []
      let requestedPage = 1
      let apiTotalPages = 1
      let apiPageSize = 0

      /*
       * Search is sent to the API.
       * Status, notification type, and sorting are applied locally
       * to the complete search result set.
       */
      do {
        const params = new URLSearchParams()
        params.append('currentPage', String(requestedPage))

        if (search.trim()) {
          params.append('searchString', search.trim())
        }

        const response = await fetch(
          `/api/Doctor/NotificationApi/GetAllNotifications?${params.toString()}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: {
              Accept: '*/*'
            },
            cache: 'no-store'
          }
        )

        if (!response.ok) {
          const message = await response.text()
          throw new Error(message || 'Failed to load notifications.')
        }

        const data = await response.json()

        if (data.success === false) {
          throw new Error(data.message || 'Failed to load notifications.')
        }

        const pageNotifications = Array.isArray(data.notifications)
          ? data.notifications
          : []

        allNotifications.push(...pageNotifications)

        if (requestedPage === 1) {
          apiPageSize = pageNotifications.length
          apiTotalPages = Math.max(1, Number(data.totalPages) || 1)
        }

        requestedPage += 1
      } while (requestedPage <= apiTotalPages)

      // Ignore an older request if the user selected another filter.
      if (requestId !== notificationsRequestIdRef.current) return

      let filteredNotifications = [...allNotifications]

      // Filter by notification status.
      if (status) {
        const selectedStatus = normalizeValue(status)

        filteredNotifications = filteredNotifications.filter(
          notification =>
            normalizeValue(notification.status) === selectedStatus
        )
      }

      // Filter by notification type.
      if (selectedType) {
        const selectedTypeValue = normalizeValue(selectedType)

        filteredNotifications = filteredNotifications.filter(
          notification =>
            normalizeValue(notification.type) === selectedTypeValue
        )
      }

      // Sort the complete filtered result set.
      filteredNotifications = sortNotifications(
        filteredNotifications,
        sort
      )

      const pageSize = apiPageSize || NOTIFICATIONS_PAGE_SIZE_FALLBACK
      const filteredTotalItems = filteredNotifications.length

      const filteredTotalPages = Math.max(
        1,
        Math.ceil(filteredTotalItems / pageSize)
      )

      const safePage = Math.min(
        Math.max(Number(page) || 1, 1),
        filteredTotalPages
      )

      const startIndex = (safePage - 1) * pageSize

      const currentPageNotifications = filteredNotifications.slice(
        startIndex,
        startIndex + pageSize
      )

      setNotifications(currentPageNotifications)
      setCurrentPage(safePage)
      setTotalPages(filteredTotalPages)
      setTotalItems(filteredTotalItems)

    } catch (err) {
      if (requestId !== notificationsRequestIdRef.current) return

      console.error('Notifications Error:', err)

      setError(
        err.message ||
        'Something went wrong while loading notifications.'
      )

      setNotifications([])
      setTotalPages(1)
      setTotalItems(0)

    } finally {
      if (requestId === notificationsRequestIdRef.current) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchNotifications(1, '', '', '', '')

    return () => {
      clearSearchTimeout()
      notificationsRequestIdRef.current += 1
    }
  }, [])

  // ==============================
  // SEARCH
  // ==============================

  function handleSearchInputChange(value) {
    setSearchInput(value)
    clearSearchTimeout()

    searchTimeoutRef.current = setTimeout(() => {
      const trimmedValue = value.trim()

      setSearchString(trimmedValue)
      setCurrentPage(1)

      fetchNotifications(
        1,
        trimmedValue,
        typeStatus,
        currentSort,
        notificationType
      )

      searchTimeoutRef.current = null
    }, 350)
  }

  function handleSearch(event) {
    event.preventDefault()
    clearSearchTimeout()

    const value = searchInput.trim()

    setSearchString(value)
    setCurrentPage(1)

    fetchNotifications(
      1,
      value,
      typeStatus,
      currentSort,
      notificationType
    )
  }

  // ==============================
  // STATUS FILTER
  // ==============================

  function handleStatusChange(value) {
    clearSearchTimeout()

    const searchValue = searchInput.trim()

    setTypeStatus(value)
    setSearchString(searchValue)
    setCurrentPage(1)

    fetchNotifications(
      1,
      searchValue,
      value,
      currentSort,
      notificationType
    )
  }

  // ==============================
  // NOTIFICATION TYPE FILTER
  // ==============================

  function handleNotificationTypeChange(value) {
    clearSearchTimeout()

    const searchValue = searchInput.trim()

    setNotificationType(value)
    setSearchString(searchValue)
    setCurrentPage(1)

    fetchNotifications(
      1,
      searchValue,
      typeStatus,
      currentSort,
      value
    )
  }

  // ==============================
  // SORTING
  // ==============================

  function handleSortChange(value) {
    clearSearchTimeout()

    const searchValue = searchInput.trim()

    setCurrentSort(value)
    setSearchString(searchValue)
    setCurrentPage(1)

    fetchNotifications(
      1,
      searchValue,
      typeStatus,
      value,
      notificationType
    )
  }

  // ==============================
  // PAGINATION
  // ==============================

  function handlePageChange(page) {
    if (page < 1 || page > totalPages || loading) return

    clearSearchTimeout()
    setCurrentPage(page)

    fetchNotifications(
      page,
      searchString,
      typeStatus,
      currentSort,
      notificationType
    )
  }

  // ==============================
  // CLEAR SEARCH
  // ==============================

  function handleClearSearch() {
    clearSearchTimeout()

    setSearchInput('')
    setSearchString('')
    setCurrentPage(1)

    fetchNotifications(
      1,
      '',
      typeStatus,
      currentSort,
      notificationType
    )
  }

  // ==============================
  // RESET FILTERS
  // ==============================

  function handleResetFilters() {
    clearSearchTimeout()

    setSearchInput('')
    setSearchString('')
    setTypeStatus('')
    setNotificationType('')
    setCurrentSort('')
    setCurrentPage(1)

    fetchNotifications(1, '', '', '', '')
  }

  // ==============================
  // NOTIFICATION DETAILS
  // ==============================

  async function handleViewDetails(id) {
    try {
      setSelectedNotification(null)
      setDetailsLoading(true)
      setDetailsError('')

      const response = await fetch(
          `/api/Doctor/NotificationApi/GetNotification/${id}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      if (!response.ok) {
        const message = await response.text()

        throw new Error(
          message || 'Failed to load notification details.'
        )
      }

      const data = await response.json()

      if (data.success === false) {
        throw new Error(
          data.message || 'Failed to load notification details.'
        )
      }

      setSelectedNotification(data.notification || data)

    } catch (err) {
      console.error('Notification Details Error:', err)
      setDetailsError(err.message || 'Something went wrong!')

    } finally {
      setDetailsLoading(false)
    }
  }

  // ==============================
  // DELETE NOTIFICATION
  // ==============================

  async function handleDiscardNotification(notification) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${notification.title}"?`
    )

    if (!confirmed) return

    try {
      setDeletingId(notification.id)
      setActionError('')

      const response = await fetch(
        `/api/Doctor/NotificationApi/DiscardNotification/${notification.id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      if (!response.ok) {
        const message = await response.text()

        throw new Error(
          message || 'Failed to delete notification.'
        )
      }

      const data = await response.json()

      if (data.success === false) {
        throw new Error(
          data.message || 'Failed to delete notification.'
        )
      }

      if (selectedNotification?.id === notification.id) {
        setSelectedNotification(null)
      }

      const nextPage =
        notifications.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage

      setCurrentPage(nextPage)

      await fetchNotifications(
        nextPage,
        searchString,
        typeStatus,
        currentSort,
        notificationType
      )

    } catch (err) {
      console.error('Discard Notification Error:', err)

      setActionError(
        err.message || 'Something went wrong while deleting.'
      )

    } finally {
      setDeletingId(null)
    }
  }

  // ==============================
  // LOGOUT
  // ==============================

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

    } catch (err) {
      console.error('Logout Error:', err)
      alert(err.message || 'Something went wrong!')

    } finally {
      setLoggingOut(false)
    }
  }

  // ==============================
  // FORMAT DATE
  // ==============================

  function formatDate(date) {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // ==============================
  // FORMAT TIME
  // ==============================

  function formatTime(date) {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // ==============================
  // STATUS CLASS
  // ==============================

  function getStatusClass(status) {
    const normalized = (status || 'unknown').toLowerCase()

    if (normalized === 'readed') return 'read'
    if (normalized === 'unreaded') return 'unread'

    return 'unknown'
  }

  // ==============================
  // TYPE CLASS
  // ==============================

  function getTypeClass(type) {
    return (type || 'unknown').toLowerCase().replace(/\s+/g, '-')
  }

  // ==============================
  // TYPE ICON
  // ==============================

  function getTypeIcon(type) {
    switch ((type || '').toLowerCase()) {
      case 'appointment':
        return <CalendarCheck size={22} />

      case 'payment':
        return <CreditCard size={22} />

      case 'health':
        return <HeartPulse size={22} />

      case 'review':
        return <MessageSquare size={22} />

      case 'account':
        return <UserCircle size={22} />

      case 'system':
        return <Info size={22} />

      default:
        return <Bell size={22} />
    }
  }

  return (
    <div className="doctor-notifications-page">

      {/* SIDEBAR */}
      <aside className="doctor-sidebar">

        <Link to="/doctor/dashboard" className="doctor-brand">
          <span className="doctor-brand-icon">
            <HeartPulse size={23} />
          </span>

          <span className="doctor-brand-text">
            <h2>MEDICONNECT</h2>
            <span>DOCTOR PORTAL</span>
          </span>
        </Link>

        <span className="doctor-sidebar-label">MAIN MENU</span>

        <nav className="doctor-sidebar-nav">

          <Link to="/doctor/dashboard" className="doctor-side-link">
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </Link>

          <Link to="/doctor/clinics" className="doctor-side-link">
            <Building2 size={17} />
            <span>Clinics</span>
          </Link>

          <Link to="/doctor/schedules" className="doctor-side-link">
            <CalendarDays size={17} />
            <span>Schedules</span>
          </Link>

          <Link to="/doctor/appointments" className="doctor-side-link">
            <CalendarCheck size={17} />
            <span>Appointments</span>
          </Link>

          <Link to="/doctor/history" className="doctor-side-link">
            <History size={17} />
            <span>History</span>
          </Link>

          <Link to="/doctor/reviews" className="doctor-side-link">
            <MessageSquare size={17} />
            <span>Reviews</span>
          </Link>

          <Link
            to="/doctor/notifications"
            className="doctor-side-link active"
          >
            <Bell size={17} />
            <span>Notifications</span>
          </Link>

          <Link to="/doctor/profile" className="doctor-side-link">
            <UserCircle size={17} />
            <span>Profile</span>
          </Link>

        </nav>

        <div className="doctor-sidebar-bottom">

          <button
            type="button"
            className="doctor-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={15} />
            {loggingOut ? 'LOGGING OUT...' : 'LOG OUT'}
          </button>

          <div className="doctor-sidebar-status">
            <span className="doctor-status-dot"></span>
            <span>Doctor Portal Active</span>
          </div>

          <p>MEDICONNECT HEALTHCARE PLATFORM</p>

        </div>
      </aside>

      {/* MAIN */}
      <main className="doctor-main">

        {/* TOPBAR */}
        <header className="doctor-topbar">

          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">Dashboard</Link>
            <ChevronRight size={13} />
            <span>Notifications</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>

            <div className="doctor-topbar-avatar">
              <BellRing size={18} />
            </div>
          </div>

        </header>

        <div className="doctor-content">

          {/* WELCOME */}
<section className="notifications-welcome">

  <div className="notifications-welcome-content">

    <span className="notifications-eyebrow">
      <BellRing size={13} />
      MEDICONNECT PORTAL
    </span>

    <h1>
      Your Latest <span>Notifications</span>
    </h1>

    <p>
      Every update keeps you connected. Follow appointment changes,
      payment notices, patient feedback, and essential news from your
      clinic throughout the day.
    </p>

    <div className="notifications-welcome-note">
      <ShieldCheck size={17} />
      <span>
        Your latest updates keep your clinic moving forward.
      </span>
    </div>

  </div>

  <div className="notifications-welcome-visual">

    <div className="notifications-visual-circle circle-one"></div>
    <div className="notifications-visual-circle circle-two"></div>

    <div className="notifications-visual-card">
      <div className="notifications-visual-icon">
        <BellRing size={37} />
      </div>

      <div className="notifications-visual-line line-one"></div>
      <div className="notifications-visual-line line-two"></div>
    </div>

    <div className="notifications-visual-badge">
      <CheckCircle2 size={14} />
      Stay Updated
    </div>

  </div>

</section>
          {/* STATISTICS */}
          <section className="notifications-stats">

            <div className="notification-stat-card">

              <div className="notification-stat-icon">
                <Bell size={22} />
              </div>

              <div className="notification-stat-info">
                <span>TOTAL NOTIFICATIONS</span>
                <h3>{loading ? '...' : totalItems}</h3>
                <small>Notifications matching your current filters</small>
              </div>

            </div>

            <div className="notification-stat-card">

              <div className="notification-stat-icon secondary">
                <CalendarClock size={22} />
              </div>

              <div className="notification-stat-info">
                <span>CURRENT PAGE</span>

                <h3>
                  {loading ? '...' : `${currentPage} / ${totalPages || 1}`}
                </h3>

                <small>Current results page</small>
              </div>

            </div>

            <div className="notification-stat-card">

              <div className="notification-stat-icon third">
                <FileText size={22} />
              </div>

              <div className="notification-stat-info">
                <span>DISPLAYED HERE</span>
                <h3>{loading ? '...' : notifications.length}</h3>
                <small>Notifications on this page</small>
              </div>

            </div>

          </section>

          {/* NOTIFICATIONS CONTENT */}
          <section className="notifications-content">

            <div className="notifications-section-heading">

              <div>
                <span className="notifications-section-eyebrow">
                  YOUR UPDATES
                </span>

                <h2>All Notifications</h2>

                <p>
                  Review, search, and manage your latest notifications.
                </p>
              </div>

              <div className="notifications-heading-actions">

                <button
                  type="button"
                  className="notifications-refresh-btn"
                  onClick={() =>
                    fetchNotifications(
                      currentPage,
                      searchString,
                      typeStatus,
                      currentSort,
                      notificationType
                    )
                  }
                  disabled={loading}
                >
                  <RefreshCw
                    size={15}
                    className={
                      loading ? 'notifications-refresh-spinning' : ''
                    }
                  />
                  REFRESH
                </button>

              </div>

            </div>

            {/* TOOLBAR */}
            <form
              className="notifications-toolbar"
              onSubmit={handleSearch}
            >

              {/* SEARCH */}
              <div className="notification-filter-control notification-search-control">

                <Search size={16} />

                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) =>
                    handleSearchInputChange(e.target.value)
                  }
                  placeholder="Search notifications..."
                />

                {searchInput && (
                  <button
                    type="button"
                    className="notifications-clear-search"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}

                <button
                  type="submit"
                  className="notifications-inline-search"
                  disabled={loading}
                  aria-label="Search notifications"
                >
                  <Search size={15} />
                </button>

              </div>

              {/* STATUS FILTER */}
              <div className="notification-filter-control">

                <Bell size={16} />

                <select
                  value={typeStatus}
                  onChange={(e) =>
                    handleStatusChange(e.target.value)
                  }
                  disabled={loading}
                >
                  <option value="">All Statuses</option>
                  <option value="Unreaded">Unreaded</option>
                  <option value="Readed">Readed</option>
                </select>

              </div>

              {/* NOTIFICATION TYPE FILTER */}
              <div className="notification-filter-control">

                <Info size={16} />

                <select
                  value={notificationType}
                  onChange={(e) =>
                    handleNotificationTypeChange(e.target.value)
                  }
                  disabled={loading}
                >
                  <option value="">All Notification</option>

                  {NOTIFICATION_TYPES.map(type => (
                    <option value={type} key={type}>
                      {type}
                    </option>
                  ))}

                </select>

              </div>

              {/* SORTING */}
              <div className="notification-filter-control">

                <ArrowUpDown size={16} />

                <select
                  value={currentSort}
                  onChange={(e) =>
                    handleSortChange(e.target.value)
                  }
                  disabled={loading}
                >
                  <option value="">Default Sorting</option>
                  <option value="date">Date (Oldest First)</option>
                  <option value="date_desc">Date (Newest First)</option>
                  <option value="type">Type (A-Z)</option>
                  <option value="type_desc">Type (Z-A)</option>
                </select>

              </div>

            </form>

            {/* RESET FILTERS */}
            <div className="notifications-filter-actions">

              <button
                type="button"
                className="notifications-reset-btn"
                onClick={handleResetFilters}
                disabled={
                  !searchInput &&
                  !searchString &&
                  !typeStatus &&
                  !notificationType &&
                  !currentSort
                }
              >
                <X size={14} />
                RESET FILTERS
              </button>

            </div>

            {/* ACTION ERROR */}
            {actionError && (
              <div className="notifications-action-error">
                <AlertCircle size={17} />
                <span>{actionError}</span>
              </div>
            )}

            {/* ERROR */}
            {error && (
              <div className="notifications-error">

                <div>
                  <strong>Unable to Load Notifications</strong>
                  <p>{error}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    fetchNotifications(
                      currentPage,
                      searchString,
                      typeStatus,
                      currentSort,
                      notificationType
                    )
                  }
                >
                  Try Again
                </button>

              </div>
            )}

            {/* RESULTS HEADING */}
            {!error && (
              <div className="notifications-results-heading">

                <div>
                  <span>RESULTS</span>

                  <strong>
                    {loading
                      ? 'Loading...'
                      : `${totalItems} Notifications`}
                  </strong>
                </div>

                <span className="notifications-page-indicator">
                  PAGE {currentPage} OF {totalPages || 1}
                </span>

              </div>
            )}

            {/* LOADING */}
            {loading ? (
              <div className="notifications-loading">

                <div className="notifications-spinner"></div>

                <h3>Loading Notifications</h3>

                <p>
                  Please wait while we retrieve your latest updates.
                </p>

              </div>

            ) : !error && notifications.length === 0 ? (

              /* EMPTY STATE */
              <div className="notifications-empty">

                <div className="notifications-empty-icon">
                  <Bell size={35} />
                </div>

                <span className="notifications-empty-eyebrow">
                  NOTHING TO DISPLAY
                </span>

                <h3>No Notifications Found</h3>

                <p>
                  There are no notifications matching your current search or
                  filters. Try changing your search criteria.
                </p>

                <button
                  type="button"
                  className="notifications-reset-empty-btn"
                  onClick={handleResetFilters}
                >
                  <RefreshCw size={14} />
                  RESET FILTERS
                </button>

              </div>

            ) : !error && (

              /* NOTIFICATIONS LIST */
              <>

                <div className="notifications-list">

                  {notifications.map((notification) => (

                    <article
                      className={`notification-card ${getStatusClass(notification.status)}`}
                      key={notification.id}
                    >

                      <div
                        className={`notification-type-icon ${getTypeClass(notification.type)}`}
                      >
                        {getTypeIcon(notification.type)}
                      </div>

                      <div className="notification-main">

                        <div className="notification-card-heading">

                          <div className="notification-card-title">

                            <span
                              className={`notification-type-label ${getTypeClass(notification.type)}`}
                            >
                              {notification.type || 'Notification'}
                            </span>

                            <h3>
                              {notification.title || 'Untitled Notification'}
                            </h3>

                          </div>

                          <span
                            className={`notification-status ${getStatusClass(notification.status)}`}
                          >
                            {notification.status || 'Unknown'}
                          </span>

                        </div>

                        <p className="notification-message">
                          {notification.message || 'No message available.'}
                        </p>

                        <div className="notification-card-footer">

                          <span className="notification-date">
                            <Clock size={14} />

                            {formatDate(notification.createdAt)}

                            <span>·</span>

                            {formatTime(notification.createdAt)}
                          </span>

                          <div className="notification-actions">

                            <button
                              type="button"
                              className="notification-view-btn"
                              onClick={() =>
                                handleViewDetails(notification.id)
                              }
                              disabled={detailsLoading}
                            >
                              <Eye size={14} />
                              DETAILS
                            </button>

                            <button
                              type="button"
                              className="notification-delete-btn"
                              onClick={() =>
                                handleDiscardNotification(notification)
                              }
                              disabled={deletingId === notification.id}
                            >
                              <Trash2 size={14} />

                              {deletingId === notification.id
                                ? 'DELETING...'
                                : 'DELETE'}
                            </button>

                          </div>

                        </div>

                      </div>

                    </article>

                  ))}

                </div>

                {/* PAGINATION */}
                {totalPages > 1 && (

                  <div className="notifications-pagination">

                    <button
                      type="button"
                      onClick={() =>
                        handlePageChange(currentPage - 1)
                      }
                      disabled={currentPage <= 1 || loading}
                    >
                      <ChevronLeft size={17} />
                      PREVIOUS
                    </button>

                    <div className="notifications-page-number">
                      Page <strong>{currentPage}</strong> of{' '}
                      <strong>{totalPages}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handlePageChange(currentPage + 1)
                      }
                      disabled={currentPage >= totalPages || loading}
                    >
                      NEXT
                      <ChevronRight size={17} />
                    </button>

                  </div>

                )}

              </>

            )}

          </section>

          {/* BOTTOM NOTE */}
          <section className="notifications-bottom-note">

            <div className="notifications-bottom-note-icon">
              <Mail size={20} />
            </div>

            <div>
              <h3>Stay on Top of Your Updates</h3>

              <p>
                Check your notifications regularly to keep up with important
                account and clinic activity.
              </p>
            </div>

            <div className="notifications-bottom-note-badge">
              <ShieldCheck size={15} />
              <span>Stay Informed</span>
            </div>

          </section>

        </div>

        {/* FOOTER */}
        <footer className="doctor-footer">

          <div className="doctor-footer-brand">
            <HeartPulse size={17} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>
             © 2026 MediConnect. All rights reserved.
          </span>

        </footer>

      </main>

      {/* NOTIFICATION DETAILS MODAL */}
      {(detailsLoading || detailsError || selectedNotification) && (

        <div
          className="notifications-modal-overlay"
          onClick={() => {
            if (!detailsLoading) {
              setSelectedNotification(null)
              setDetailsError('')
            }
          }}
        >

          <div
            className="notifications-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              type="button"
              className="notifications-modal-close"
              onClick={() => {
                setSelectedNotification(null)
                setDetailsError('')
              }}
              disabled={detailsLoading}
              aria-label="Close notification details"
            >
              <X size={17} />
            </button>

            {/* MODAL LOADING */}
            {detailsLoading ? (

              <div className="notifications-modal-loading">

                <div className="notifications-spinner"></div>

                <p>Loading notification details...</p>

              </div>

            ) : detailsError ? (

              /* MODAL ERROR */
              <div className="notifications-modal-error">

                <div className="notifications-modal-error-icon">
                  <AlertCircle size={27} />
                </div>

                <span className="notifications-modal-eyebrow">
                  REQUEST FAILED
                </span>

                <h3>Unable to Load Details</h3>

                <p>{detailsError}</p>

                <button
                  type="button"
                  onClick={() => setDetailsError('')}
                >
                  CLOSE
                </button>

              </div>

            ) : selectedNotification && (

              /* MODAL DETAILS */
              <>

                <div className="notifications-modal-heading">

                  <div
                    className={`notifications-modal-icon ${getTypeClass(selectedNotification.type)}`}
                  >
                    {getTypeIcon(selectedNotification.type)}
                  </div>

                  <div>

                    <span className="notifications-modal-eyebrow">
                      NOTIFICATION DETAILS
                    </span>

                    <h2>
                      {selectedNotification.title || 'Notification'}
                    </h2>

                  </div>

                </div>

                {/* TYPE AND STATUS */}
                <div className="notifications-modal-status">

                  <div>
                    <span>TYPE</span>

                    <strong>
                      {selectedNotification.type || 'Not available'}
                    </strong>
                  </div>

                  <div>
                    <span>STATUS</span>

                    <strong
                      className={`notification-status ${getStatusClass(selectedNotification.status)}`}
                    >
                      {selectedNotification.status || 'Unknown'}
                    </strong>
                  </div>

                </div>

                {/* MESSAGE */}
                <div className="notifications-detail-section">

                  <h3>
                    <MessageSquare size={16} />
                    MESSAGE
                  </h3>

                  <p className="notifications-full-message">
                    {selectedNotification.message || 'No message available.'}
                  </p>

                </div>

                {/* DATE AND TIME */}
                <div className="notifications-detail-section">

                  <h3>
                    <Clock size={16} />
                    DATE AND TIME
                  </h3>

                  <div className="notifications-detail-grid">

                    <div>
                      <span>Date</span>

                      <strong>
                        {formatDate(selectedNotification.createdAt)}
                      </strong>
                    </div>

                    <div>
                      <span>Time</span>

                      <strong>
                        {formatTime(selectedNotification.createdAt)}
                      </strong>
                    </div>

                    <div>
                      <span>Notification ID</span>

                      <strong>
                        #{selectedNotification.id}
                      </strong>
                    </div>

                  </div>

                </div>

                {/* MODAL ACTIONS */}
                <div className="notifications-modal-actions">

                  <button
                    type="button"
                    className="notifications-modal-done"
                    onClick={() => setSelectedNotification(null)}
                  >
                    CLOSE DETAILS
                  </button>

                </div>

              </>

            )}

          </div>

        </div>

      )}

    </div>
  )
}

export default DoctorNotifications