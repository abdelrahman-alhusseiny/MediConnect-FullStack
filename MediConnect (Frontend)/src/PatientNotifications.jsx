
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  History,
  Bell,
  UserRound,
  LogOut,
  Search,
  X,
  Trash2,
  CheckCircle,
  Clock,
  CreditCard,
  CalendarDays,
  Star,
  BellRing,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Inbox,
  HeartPulse
} from 'lucide-react'

import './PatientNotifications.css'

const API_URL = `/api/Patient/NotificationApi`

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound }
]

const notificationTypes = [
  'Appointment',
  'Payment',
  'System',
  'Health',
  'Account',
  'Review'
]

// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateString) {
  if (!dateString) return 'Date unavailable'

  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ==========================================
// NOTIFICATION ICON
// ==========================================

function getNotificationIcon(type) {
  switch (type) {
    case 'Payment':
      return <CreditCard size={21} />

    case 'Appointment':
      return <CalendarDays size={21} />

    case 'Review':
      return <Star size={21} />

    case 'Health':
      return <HeartPulse size={21} />

    case 'Account':
      return <UserRound size={21} />

    case 'System':
      return <AlertCircle size={21} />

    default:
      return <BellRing size={21} />
  }
}

// ==========================================
// NOTIFICATION TYPE CSS CLASS
// ==========================================

function getTypeClass(type) {
  const normalizedType = String(type || '').toLowerCase()

  switch (normalizedType) {
    case 'payment':
    case 'appointment':
    case 'review':
    case 'system':
    case 'health':
    case 'account':
      return normalizedType

    default:
      return 'general'
  }
}

// ==========================================
// FETCH ONE NOTIFICATION PAGE
// ==========================================

async function fetchNotificationPage(page) {
  const response = await fetch(
    `${API_URL}/GetAllNotifications?currentPage=${page}`,
    {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: '*/*'
      }
    }
  )

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'Your session has expired. Please login again.'
        : `Failed to load notifications page ${page}.`
    )
  }

  const data = await response.json()

  if (!data.success) {
    throw new Error(
      data.message || `Failed to load notifications page ${page}.`
    )
  }

  return data
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function PatientNotifications() {
  const navigate = useNavigate()

  // ==========================================
  // NOTIFICATIONS DATA
  // ==========================================

  const [allNotifications, setAllNotifications] = useState([])
  const [selectedNotification, setSelectedNotification] = useState(null)

  // ==========================================
  // FILTER STATES
  // ==========================================

  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [notificationType, setNotificationType] = useState('')
  const [currentSort, setCurrentSort] = useState('date_desc')

  // ==========================================
  // PAGINATION
  // ==========================================

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // ==========================================
  // GENERAL STATES
  // ==========================================

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const [deletingId, setDeletingId] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const [error, setError] = useState('')
  const [detailsError, setDetailsError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  // ==========================================
  // INSTANT SEARCH + FILTER + SORT
  // ==========================================

  const filteredNotifications = useMemo(() => {
    let result = [...allNotifications]

    // SEARCH ALL WORDS
    const query = searchInput.trim().toLowerCase()

    if (query) {
      const searchTerms = query
        .split(/\s+/)
        .filter(Boolean)

      result = result.filter(notification => {
        const searchableText = [
          notification.title,
          notification.message,
          notification.type,
          notification.status,
          notification.id,
          notification.createdAt
        ]
          .filter(value => value !== null && value !== undefined)
          .join(' ')
          .toLowerCase()

        // Every search word must exist in the notification
        return searchTerms.every(term =>
          searchableText.includes(term)
        )
      })
    }

    // STATUS FILTER
    if (statusFilter) {
      result = result.filter(
        notification => notification.status === statusFilter
      )
    }

    // NOTIFICATION TYPE FILTER
    if (notificationType) {
      result = result.filter(
        notification => notification.type === notificationType
      )
    }

    // SORT FILTER
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime() || 0
      const dateB = new Date(b.createdAt).getTime() || 0

      if (currentSort === 'date') {
        return dateA - dateB
      }

      return dateB - dateA
    })

    return result
  }, [
    allNotifications,
    searchInput,
    statusFilter,
    notificationType,
    currentSort
  ])

  // ==========================================
  // SEARCH STATE
  // ==========================================

  const isSearching = searchInput.trim().length > 0

  // ==========================================
  // LOCAL PAGINATION
  // ==========================================

  const totalItems = allNotifications.length

  const filteredTotalItems = filteredNotifications.length

  // During search, show all matching results on one view
  const totalPages = isSearching
    ? 1
    : Math.max(
        1,
        Math.ceil(filteredTotalItems / pageSize)
      )

  const notifications = useMemo(() => {
    // SHOW ALL MATCHING RESULTS WHILE SEARCHING
    if (searchInput.trim()) {
      return filteredNotifications
    }

    // NORMAL PAGINATION WHEN NOT SEARCHING
    const startIndex = (currentPage - 1) * pageSize

    return filteredNotifications.slice(
      startIndex,
      startIndex + pageSize
    )
  }, [
    filteredNotifications,
    currentPage,
    pageSize,
    searchInput
  ])

  const firstVisibleItem =
    filteredTotalItems === 0
      ? 0
      : isSearching
        ? 1
        : (currentPage - 1) * pageSize + 1

  const lastVisibleItem = isSearching
    ? filteredTotalItems
    : Math.min(
        currentPage * pageSize,
        filteredTotalItems
      )

  // ==========================================
  // STATISTICS
  // ==========================================

  const unreadCount = allNotifications.filter(
    notification => notification.status === 'Unreaded'
  ).length

  const readCount = allNotifications.filter(
    notification => notification.status === 'Readed'
  ).length

  // ==========================================
  // RESET TO FIRST PAGE WHEN FILTERS CHANGE
  // ==========================================

  useEffect(() => {
    setCurrentPage(1)
  }, [
    searchInput,
    statusFilter,
    notificationType,
    currentSort
  ])

  // ==========================================
  // FETCH ALL NOTIFICATIONS
  // ==========================================

  const fetchNotifications = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      // FETCH FIRST PAGE
      const firstPageData = await fetchNotificationPage(1)

      const serverTotalPages = Math.max(
        1,
        Number(firstPageData.totalPages) || 1
      )

      const firstPageNotifications = Array.isArray(
        firstPageData.notifications
      )
        ? firstPageData.notifications
        : []

      // DETERMINE PAGE SIZE FROM API RESPONSE
      const serverTotalItems = Number(firstPageData.totalItems) || 0

      const detectedPageSize =
        firstPageNotifications.length ||
        Math.ceil(serverTotalItems / serverTotalPages) ||
        6

      // FETCH ALL REMAINING PAGES
      const remainingPages = await Promise.all(
        Array.from(
          { length: serverTotalPages - 1 },
          (_, index) => fetchNotificationPage(index + 2)
        )
      )

      const fetchedNotifications = [
        ...firstPageNotifications,
        ...remainingPages.flatMap(page =>
          Array.isArray(page.notifications)
            ? page.notifications
            : []
        )
      ]

      // REMOVE DUPLICATES USING ID
      const uniqueNotifications = Array.from(
        new Map(
          fetchedNotifications.map((notification, index) => [
            notification.id ?? `notification-${index}`,
            notification
          ])
        ).values()
      )

      setAllNotifications(uniqueNotifications)
      setPageSize(Math.max(1, detectedPageSize))
      setCurrentPage(1)

    } catch (err) {
      console.error('Notifications Error:', err)

      setError(err.message || 'Something went wrong.')
      setAllNotifications([])
      setPageSize(6)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications, refreshKey])

  // ==========================================
  // KEEP CURRENT PAGE VALID
  // ==========================================

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  // ==========================================
  // OPEN NOTIFICATION DETAILS
  // ==========================================

  const handleOpenNotification = async id => {
    setDetailsOpen(true)
    setDetailsLoading(true)
    setDetailsError('')
    setSelectedNotification(null)

    try {
      const response = await fetch(
        `${API_URL}/GetNotification/${id}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      if (!response.ok) {
        throw new Error('Could not load notification details.')
      }

      const data = await response.json()

      if (!data.success || !data.notification) {
        throw new Error(
          data.message || 'Notification not found.'
        )
      }

      const notification = {
        ...data.notification,
        status: 'Readed'
      }

      setSelectedNotification(notification)

      // UPDATE STATUS IN THE FULL NOTIFICATIONS LIST
      setAllNotifications(previous =>
        previous.map(item =>
          item.id === id
            ? { ...item, status: 'Readed' }
            : item
        )
      )

    } catch (err) {
      console.error('Notification Details Error:', err)

      setDetailsError(
        err.message || 'Something went wrong.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  // ==========================================
  // DELETE NOTIFICATION
  // ==========================================

  const handleDeleteNotification = async id => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this notification?'
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')
    setDetailsError('')

    try {
      const response = await fetch(
        `${API_URL}/DiscardNotification/${id}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: '*/*'
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete notification.')
      }

      const contentType =
        response.headers.get('content-type') || ''

      if (contentType.includes('application/json')) {
        const data = await response.json()

        if (data.success === false) {
          throw new Error(
            data.message || 'Failed to delete notification.'
          )
        }
      }

      setAllNotifications(previous =>
        previous.filter(item => item.id !== id)
      )

      if (selectedNotification?.id === id) {
        setSelectedNotification(null)
        setDetailsOpen(false)
      }

      // MOVE TO PREVIOUS PAGE IF NECESSARY
      if (notifications.length === 1 && currentPage > 1) {
        setCurrentPage(previous => previous - 1)
      }

    } catch (err) {
      console.error('Delete Notification Error:', err)

      const message = err.message || 'Something went wrong.'

      if (selectedNotification?.id === id) {
        setDetailsError(message)
      } else {
        setError(message)
      }
    } finally {
      setDeletingId(null)
    }
  }

  // ==========================================
  // STATUS FILTER
  // ==========================================

  const handleStatusChange = value => {
    setStatusFilter(value)
    setSelectedNotification(null)
    setDetailsOpen(false)
  }

  // ==========================================
  // TYPE FILTER
  // ==========================================

  const handleTypeChange = value => {
    setNotificationType(value)
    setSelectedNotification(null)
    setDetailsOpen(false)
  }

  // ==========================================
  // SORT FILTER
  // ==========================================

  const handleSortChange = value => {
    setCurrentSort(value)
  }

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const handleResetFilters = () => {
    setSearchInput('')
    setStatusFilter('')
    setNotificationType('')
    setCurrentSort('date_desc')
    setCurrentPage(1)

    setSelectedNotification(null)
    setDetailsOpen(false)

    setDetailsError('')
    setError('')
  }

  // ==========================================
  // LOGOUT
  // ==========================================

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

  // ==========================================
  // CLOSE DETAILS
  // ==========================================

  const closeDetails = () => {
    setSelectedNotification(null)
    setDetailsOpen(false)
    setDetailsError('')
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  const handlePreviousPage = () => {
    setCurrentPage(previous => Math.max(1, previous - 1))
  }

  const handleNextPage = () => {
    setCurrentPage(previous =>
      Math.min(totalPages, previous + 1)
    )
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="patient-page patient-notifications-page">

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
          {patientLinks.map(item => {
            const Icon = item.icon

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`patient-side-link ${
                  item.label === 'Notifications' ? 'active' : ''
                }`}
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
            <LogOut size={16} />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>

          <div className="patient-sidebar-status">
            <span className="patient-status-dot"></span>
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="patient-main">

        {/* TOPBAR */}
        <header className="patient-topbar">
          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <span>Notifications</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>

            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="patient-content">
          <div className="notifications-container">

            {/* WELCOME */}
            <section className="notifications-welcome">
              <div className="notifications-welcome-top">

                <div className="notifications-welcome-content">
                  <div className="notifications-title-icon">
                    <BellRing size={25} />
                  </div>

                  <div>
                    <span className="notifications-eyebrow">
                      MEDICONNECT PORTAL
                    </span>

                    <h1>Notifications</h1>
                  </div>
                </div>

                <div className="notifications-total">
                  <Bell size={18} />
                  <span>{totalItems} Total Notifications</span>
                </div>

              </div>

              <p>
                Stay updated with your appointments, payments, and reviews.
                Review your latest notifications and manage them easily.
              </p>
            </section>

            {/* SUMMARY CARDS */}
            <section className="notifications-summary">

              <article className="notification-summary-card">
                <div className="notification-summary-icon total">
                  <Bell size={21} />
                </div>

                <div className="notification-summary-info">
                  <span>Total Notifications</span>
                  <strong>{totalItems}</strong>
                  <small>Across all pages</small>
                </div>
              </article>

              <article className="notification-summary-card notification-summary-featured">
                <div className="notification-summary-icon unread">
                  <BellRing size={21} />
                </div>

                <div className="notification-summary-info">
                  <span>Unread Notifications</span>
                  <strong>{unreadCount}</strong>
                  <small>Across all pages</small>
                </div>
              </article>

              <article className="notification-summary-card">
                <div className="notification-summary-icon read">
                  <CheckCircle size={21} />
                </div>

                <div className="notification-summary-info">
                  <span>Read Notifications</span>
                  <strong>{readCount}</strong>
                  <small>Across all pages</small>
                </div>
              </article>

            </section>

            {/* NOTIFICATIONS CONTENT */}
            <section className="notifications-content">

              {/* SECTION HEADING */}
              <div className="notifications-section-heading">
                <div>
                  <span>YOUR NOTIFICATION CENTER</span>
                  <h2>Your Notifications</h2>
                  <p>
                    Showing {filteredTotalItems} matching notification
                    {filteredTotalItems === 1 ? '' : 's'}.
                  </p>
                </div>

                {/* HEADER ACTIONS */}
                <div className="notifications-header-actions">

                  <button
                    type="button"
                    className="notifications-refresh-button"
                    onClick={() => setRefreshKey(previous => previous + 1)}
                    disabled={loading}
                  >
                    <RefreshCw
                      size={16}
                      className={loading ? 'spinning' : ''}
                    />
                    Refresh
                  </button>

                  <button
                    type="button"
                    className="notifications-reset-button"
                    onClick={handleResetFilters}
                    disabled={loading}
                  >
                    <X size={15} />
                    Reset Filters
                  </button>

                </div>
              </div>

              {/* FILTERS */}
              <div className="notifications-filters">

                {/* SEARCH */}
                <div className="notifications-search">
                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search notifications..."
                    value={searchInput}
                    onChange={event => setSearchInput(event.target.value)}
                  />

                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput('')}
                      aria-label="Clear search"
                      title="Clear search"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                {/* STATUS FILTER */}
                <div className="notification-filter">
                  <label htmlFor="notification-status">
                    Notification Status
                  </label>

                  <select
                    id="notification-status"
                    value={statusFilter}
                    onChange={event =>
                      handleStatusChange(event.target.value)
                    }
                  >
                    <option value="">All Notifications</option>
                    <option value="Unreaded">Unread</option>
                    <option value="Readed">Read</option>
                  </select>
                </div>

                {/* TYPE FILTER */}
                <div className="notification-filter">
                  <label htmlFor="notification-type">
                    Notification Type
                  </label>

                  <select
                    id="notification-type"
                    value={notificationType}
                    onChange={event =>
                      handleTypeChange(event.target.value)
                    }
                  >
                    <option value="">All Types</option>

                    {notificationTypes.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SORT */}
                <div className="notification-filter">
                  <label htmlFor="notification-sort">
                    Sort By
                  </label>

                  <select
                    id="notification-sort"
                    value={currentSort}
                    onChange={event =>
                      handleSortChange(event.target.value)
                    }
                  >
                    <option value="date_desc">Newest First</option>
                    <option value="date">Oldest First</option>
                  </select>
                </div>

              </div>

              {/* ERROR */}
              {error && (
                <div className="notifications-error">
                  <AlertCircle size={19} />
                  <span>{error}</span>
                </div>
              )}

              {/* NOTIFICATIONS LIST */}
              <div className="notifications-list">

                {loading ? (
                  <div className="notifications-state">
                    <div className="notifications-loader"></div>
                    <h3>Loading Notifications...</h3>
                    <p>
                      Please wait while we retrieve your notifications.
                    </p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="notifications-state notifications-empty">
                    <div className="notifications-empty-icon">
                      <Inbox size={38} />
                    </div>

                    <h3>No Notifications Found</h3>

                    <p>
                      There are no notifications matching your current
                      search or filters.
                    </p>

                    <button
                      type="button"
                      onClick={handleResetFilters}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  notifications.map(notification => (
                    <article
                      key={notification.id}
                      className={`notification-card ${
                        notification.status === 'Unreaded'
                          ? 'unread'
                          : 'read'
                      }`}
                    >

                      <button
                        type="button"
                        className={`notification-type-icon ${getTypeClass(
                          notification.type
                        )}`}
                        onClick={() =>
                          handleOpenNotification(notification.id)
                        }
                        aria-label="Open notification"
                      >
                        {getNotificationIcon(notification.type)}
                      </button>

                      <button
                        type="button"
                        className="notification-main"
                        onClick={() =>
                          handleOpenNotification(notification.id)
                        }
                      >
                        <div className="notification-card-top">

                          <div className="notification-title-wrapper">
                            <h3>{notification.title}</h3>

                            {notification.status === 'Unreaded' && (
                              <span className="notification-unread-dot"></span>
                            )}
                          </div>

                          <span
                            className={`notification-status ${
                              notification.status === 'Unreaded'
                                ? 'status-unread'
                                : 'status-read'
                            }`}
                          >
                            {notification.status === 'Unreaded'
                              ? 'Unread'
                              : 'Read'}
                          </span>

                        </div>

                        <p className="notification-message">
                          {notification.message}
                        </p>

                        <div className="notification-card-meta">

                          <span
                            className={`notification-type-label ${getTypeClass(
                              notification.type
                            )}`}
                          >
                            {notification.type}
                          </span>

                          <span className="notification-date">
                            <Clock size={14} />
                            {formatDate(notification.createdAt)}
                          </span>

                        </div>
                      </button>

                      <button
                        type="button"
                        className="notification-delete-button"
                        onClick={() =>
                          handleDeleteNotification(notification.id)
                        }
                        disabled={deletingId === notification.id}
                        aria-label="Delete notification"
                        title="Delete notification"
                      >
                        {deletingId === notification.id ? (
                          <span className="notification-small-loader"></span>
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>

                    </article>
                  ))
                )}

              </div>

              {/* PAGINATION: HIDDEN DURING SEARCH */}
              {!loading && notifications.length > 0 && !isSearching && (
                <div className="notifications-pagination">

                  <span>
                    Showing {firstVisibleItem}-{lastVisibleItem} of{' '}
                    {filteredTotalItems} matching notifications
                  </span>

                  <div className="notifications-pagination-controls">

                    <button
                      type="button"
                      onClick={handlePreviousPage}
                      disabled={currentPage <= 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                      <span>Previous</span>
                    </button>

                    <span>
                      Page <strong>{currentPage}</strong> of{' '}
                      <strong>{totalPages}</strong>
                    </span>

                    <button
                      type="button"
                      onClick={handleNextPage}
                      disabled={currentPage >= totalPages}
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <ChevronRight size={17} />
                    </button>

                  </div>
                </div>
              )}

              {/* SEARCH RESULTS COUNT */}
              {!loading && isSearching && notifications.length > 0 && (
                <div className="notifications-pagination">
                  <span>
                    Showing all {filteredTotalItems} matching notifications
                  </span>
                </div>
              )}

            </section>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="patient-footer">
          <div className="patient-footer-brand">
            <HeartPulse size={18} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>

      </main>

      {/* NOTIFICATION DETAILS MODAL */}
      {detailsOpen && (
        <div
          className="notification-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="notification-modal"
            onClick={event => event.stopPropagation()}
          >

            <div className="notification-modal-header">
              <div className="notification-modal-heading">
                <div className="notification-modal-heading-icon">
                  <BellRing size={21} />
                </div>

                <div>
                  <span>MEDICONNECT PORTAL</span>
                  <h2>Notification Details</h2>
                  <p>Full information about this notification</p>
                </div>
              </div>

              <button
                type="button"
                className="notification-modal-close"
                onClick={closeDetails}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="notification-modal-body">

              {detailsLoading ? (
                <div className="notification-modal-state">
                  <div className="notifications-loader"></div>
                  <h3>Loading Notification...</h3>
                  <p>
                    Please wait while we retrieve the notification details.
                  </p>
                </div>
              ) : detailsError ? (
                <div className="notification-modal-state notification-modal-error">
                  <AlertCircle size={40} />
                  <h3>Unable to Load Notification</h3>
                  <p>{detailsError}</p>

                  <button
                    type="button"
                    onClick={closeDetails}
                  >
                    Close
                  </button>
                </div>
              ) : selectedNotification ? (
                <>

                  {/* NOTIFICATION TYPE */}
                  <div className="notification-modal-type">
                    <div
                      className={`notification-type-icon ${getTypeClass(
                        selectedNotification.type
                      )}`}
                    >
                      {getNotificationIcon(selectedNotification.type)}
                    </div>

                    <div>
                      <span>Notification Type</span>
                      <strong>{selectedNotification.type}</strong>
                    </div>

                    <span className="notification-modal-status">
                      <CheckCircle size={15} />
                      Read
                    </span>
                  </div>

                  {/* TITLE */}
                  <section className="notification-detail-item">
                    <span>Title</span>
                    <h3>{selectedNotification.title}</h3>
                  </section>

                  {/* MESSAGE */}
                  <section className="notification-detail-item">
                    <span>Message</span>
                    <p>{selectedNotification.message}</p>
                  </section>

                  {/* DATE AND STATUS */}
                  <div className="notification-detail-grid">

                    <section className="notification-detail-item">
                      <span>Date & Time</span>
                      <p>
                        <Clock size={15} />
                        {formatDate(selectedNotification.createdAt)}
                      </p>
                    </section>

                    <section className="notification-detail-item">
                      <span>Status</span>
                      <p className="notification-modal-read-status">
                        <CheckCircle size={16} />
                        Read
                      </p>
                    </section>

                  </div>

                  {/* MODAL ACTIONS */}
                  <div className="notification-modal-actions">

                    <button
                      type="button"
                      className="notification-modal-delete"
                      onClick={() =>
                        handleDeleteNotification(selectedNotification.id)
                      }
                      disabled={
                        deletingId === selectedNotification.id
                      }
                    >
                      {deletingId === selectedNotification.id ? (
                        <span className="notification-small-loader"></span>
                      ) : (
                        <Trash2 size={17} />
                      )}

                      {deletingId === selectedNotification.id
                        ? 'Deleting...'
                        : 'Delete Notification'}
                    </button>

                    <button
                      type="button"
                      className="notification-modal-done"
                      onClick={closeDetails}
                    >
                      Done
                    </button>

                  </div>

                </>
              ) : null}

            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default PatientNotifications
