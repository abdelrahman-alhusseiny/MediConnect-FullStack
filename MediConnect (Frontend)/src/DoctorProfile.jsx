import { useEffect, useState } from 'react'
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
  HeartPulse,
  ChevronRight,
  Stethoscope,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  MapPin,
  BriefcaseMedical,
  Edit3,
  ImageMinus,
  LockKeyhole,
  UserX,
  X,
  Save,
  Camera,
  LoaderCircle,
  CalendarCheck2,
  BadgeCheck,
  FileText,
  KeyRound,
  Trash2,
  Clock3,
  Activity
} from 'lucide-react'

import './DoctorProfile.css'

const PROFILE_API = `/api/Doctor/ProfileApi/GetProfile`
const DEPARTMENTS_API = `/api/Admin/DepartmentApi/GetAllDepartments`

async function readResponse(response) {
  const text = await response.text()

  if (!text) return {}

  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

function DoctorProfile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [departments, setDepartments] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)

  const [imageFile, setImageFile] = useState(null)

  const [editForm, setEditForm] = useState({
    FullName: '',
    PhoneNumber: '',
    Address: '',
    Gender: '',
    DateOfBirth: '',
    DepartmentId: '',
    AboutMe: ''
  })

  const [passwordForm, setPasswordForm] = useState({
    CurrentPassword: '',
    NewPassword: '',
    ConfirmPassword: ''
  })

  async function fetchProfile() {
    const response = await fetch(PROFILE_API, {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json'
      }
    })

    const data = await readResponse(response)

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to load profile. Status: ${response.status}`
      )
    }

    setProfile(data)
    return data
  }

  async function fetchAllDepartments() {
    const firstResponse = await fetch(
      `${DEPARTMENTS_API}?currentPage=1`,
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json'
        }
      }
    )

    const firstData = await readResponse(firstResponse)

    if (!firstResponse.ok) {
      throw new Error(firstData.message || 'Failed to load departments.')
    }

    let allDepartments = firstData.departments || []
    const totalPages = Number(firstData.totalPages) || 1

    for (let page = 2; page <= totalPages; page += 1) {
      const response = await fetch(
        `${DEPARTMENTS_API}?currentPage=${page}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: 'application/json'
          }
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to load departments page ${page}.`
        )
      }

      allDepartments = [
        ...allDepartments,
        ...(data.departments || [])
      ]
    }

    setDepartments(allDepartments)
    return allDepartments
  }

  async function loadPage() {
    try {
      setLoading(true)
      setError('')

      const [profileData, departmentData] = await Promise.all([
        fetchProfile(),
        fetchAllDepartments()
      ])

      const matchingDepartment = departmentData.find(
        department =>
          department.name?.toLowerCase() ===
          profileData.departmentName?.toLowerCase()
      )

      setEditForm({
        FullName: profileData.fullName || '',
        PhoneNumber: profileData.phoneNumber || '',
        Address: profileData.address || '',
        Gender: profileData.gender || '',
        DateOfBirth: profileData.dateOfBirth
          ? profileData.dateOfBirth.substring(0, 10)
          : '',
        DepartmentId: matchingDepartment
          ? String(matchingDepartment.id)
          : '',
        AboutMe: profileData.aboutMe || ''
      })
    } catch (err) {
      console.error('Doctor Profile Error:', err)
      setError(
        err.message || 'Something went wrong while loading your profile.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPage()
  }, [])

  function showSuccess(message) {
    setSuccessMessage(message)
    setActionError('')
  }

  function showError(message) {
    setActionError(message)
    setSuccessMessage('')
  }

  function openEditForm() {
    if (!profile) return

    setActionError('')
    setSuccessMessage('')
    setImageFile(null)

    const matchingDepartment = departments.find(
      department =>
        department.name?.toLowerCase() ===
        profile.departmentName?.toLowerCase()
    )

    setEditForm({
      FullName: profile.fullName || '',
      PhoneNumber: profile.phoneNumber || '',
      Address: profile.address || '',
      Gender: profile.gender || '',
      DateOfBirth: profile.dateOfBirth
        ? profile.dateOfBirth.substring(0, 10)
        : '',
      DepartmentId: matchingDepartment
        ? String(matchingDepartment.id)
        : '',
      AboutMe: profile.aboutMe || ''
    })

    setEditOpen(true)
  }

  function handleEditChange(event) {
    const { name, value } = event.target

    setEditForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  async function handleEditSubmit(event) {
    event.preventDefault()

    try {
      setBusy(true)
      setActionError('')
      setSuccessMessage('')

      const formData = new FormData()

      formData.append('FullName', editForm.FullName)
      formData.append('PhoneNumber', editForm.PhoneNumber)
      formData.append('Address', editForm.Address)
      formData.append('Gender', editForm.Gender)

      formData.append(
        'DateOfBirth',
        new Date(`${editForm.DateOfBirth}T00:00:00`).toISOString()
      )

      formData.append('DepartmentId', editForm.DepartmentId)
      formData.append('AboutMe', editForm.AboutMe)

      if (imageFile) {
        formData.append('ImageFile', imageFile)
      }

      const response = await fetch(
        `/api/Doctor/ProfileApi/EditProfile`,
        {
          method: 'PUT',
          credentials: 'include',
          body: formData
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          data.message || `Update failed. Status: ${response.status}`
        )
      }

      await fetchProfile()

      setEditOpen(false)
      setImageFile(null)

      showSuccess(
        data.message || 'Your profile has been updated successfully.'
      )
    } catch (err) {
      console.error('Edit Profile Error:', err)
      showError(err.message || 'Could not update your profile.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteImage() {
    const confirmed = window.confirm(
      'Are you sure you want to delete your profile image?'
    )

    if (!confirmed) return

    try {
      setBusy(true)
      setActionError('')
      setSuccessMessage('')

      const response = await fetch(
        `/api/Doctor/ProfileApi/DeleteProfileImage`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: 'application/json'
          }
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          data.message || `Delete failed. Status: ${response.status}`
        )
      }

      await fetchProfile()

      showSuccess(
        data.message || 'Profile image deleted successfully.'
      )
    } catch (err) {
      console.error('Delete Image Error:', err)
      showError(err.message || 'Could not delete profile image.')
    } finally {
      setBusy(false)
    }
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target

    setPasswordForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()

    if (
      passwordForm.NewPassword !==
      passwordForm.ConfirmPassword
    ) {
      showError('New password and confirmation do not match.')
      return
    }

    try {
      setBusy(true)
      setActionError('')
      setSuccessMessage('')

      const formData = new FormData()

      formData.append(
        'CurrentPassword',
        passwordForm.CurrentPassword
      )

      formData.append(
        'NewPassword',
        passwordForm.NewPassword
      )

      formData.append(
        'ConfirmPassword',
        passwordForm.ConfirmPassword
      )

      const response = await fetch(
        `/api/Doctor/ProfileApi/ChangeAccountPassword`,
        {
          method: 'POST',
          credentials: 'include',
          body: formData
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          data.message ||
          `Password change failed. Status: ${response.status}`
        )
      }

      setPasswordOpen(false)

      setPasswordForm({
        CurrentPassword: '',
        NewPassword: '',
        ConfirmPassword: ''
      })

      showSuccess(
        data.message || 'Password changed successfully.'
      )
    } catch (err) {
      console.error('Change Password Error:', err)
      showError(err.message || 'Could not change your password.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      'WARNING: This action will permanently delete your doctor account. Are you sure you want to continue?'
    )

    if (!confirmed) return

    const finalConfirmation = window.confirm(
      'This action cannot be undone. Confirm account deletion?'
    )

    if (!finalConfirmation) return

    try {
      setBusy(true)
      setActionError('')

      const response = await fetch(
        `/api/Doctor/ProfileApi/DeleteAccount`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            Accept: 'application/json'
          }
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          data.message ||
          `Account deletion failed. Status: ${response.status}`
        )
      }

      sessionStorage.removeItem('userRole')

      alert(
        data.message || 'Your account has been deleted successfully.'
      )

      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Delete Account Error:', err)
      showError(err.message || 'Could not delete your account.')
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    const confirmed = window.confirm(
      'Are you sure you want to logout?'
    )

    if (!confirmed) return

    try {
      setBusy(true)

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
        const data = await readResponse(response)

        throw new Error(
          data.message || `Logout failed. Status: ${response.status}`
        )
      }

      sessionStorage.removeItem('userRole')
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Logout Error:', err)
      showError(err.message || 'Could not logout.')
    } finally {
      setBusy(false)
    }
  }

  const imageUrl = profile?.displayImageUrl
    ? profile.displayImageUrl.startsWith('http')
      ? profile.displayImageUrl
      : `http://mediconnect3.runasp.net${profile.displayImageUrl}`
    : ''

  const hasCustomImage = Boolean(
    imageUrl &&
    profile?.displayImageUrl &&
    !profile.displayImageUrl.includes('default-doctor-')
  )

  const birthDate = profile?.dateOfBirth
    ? new Date(profile.dateOfBirth).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : 'Not provided'

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : 'Not available'

  const navigationItems = [
    {
      label: 'Dashboard',
      path: '/doctor/dashboard',
      Icon: LayoutDashboard
    },
    {
      label: 'Clinics',
      path: '/doctor/clinics',
      Icon: Building2
    },
    {
      label: 'Schedules',
      path: '/doctor/schedules',
      Icon: CalendarDays
    },
    {
      label: 'Appointments',
      path: '/doctor/appointments',
      Icon: CalendarCheck
    },
    {
      label: 'History',
      path: '/doctor/history',
      Icon: History
    },
    {
      label: 'Reviews',
      path: '/doctor/reviews',
      Icon: MessageSquare
    },
    {
      label: 'Notifications',
      path: '/doctor/notifications',
      Icon: Bell
    },
    {
      label: 'My Profile',
      path: '/doctor/profile',
      Icon: UserCircle
    }
  ]

  return (
    <div className="doctor-profile-page">
      {/* SIDEBAR */}
      <aside className="doctor-sidebar">
        <Link
          to="/doctor/dashboard"
          className="doctor-brand"
        >
          <div className="doctor-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div className="doctor-brand-text">
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="doctor-sidebar-label">
          DOCTOR WORKSPACE
        </div>

        <nav className="doctor-sidebar-nav">
          {navigationItems.map(({ label, path, Icon }) => (
            <Link
              key={path}
              to={path}
              className={`doctor-side-link ${
                path === '/doctor/profile' ? 'active' : ''
              }`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="doctor-sidebar-bottom">
          <button
            className="doctor-logout"
            onClick={handleLogout}
            disabled={busy}
            type="button"
          >
            <LogOut size={16} />
            <span>{busy ? 'Please wait...' : 'Logout'}</span>
          </button>

          <div className="doctor-sidebar-status">
            <span className="doctor-status-dot"></span>
            <span>System Operational</span>
          </div>

          <p>© 2026 MediConnect</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="doctor-main">
        {/* TOPBAR */}
        <header className="doctor-topbar">
          <div className="doctor-breadcrumb">
            <Link to="/doctor/dashboard">
              Workspace
            </Link>

            <ChevronRight size={13} />

            <span>My Profile</span>
          </div>

          <div className="doctor-topbar-actions">
            <span>Doctor Workspace</span>

            <div className="doctor-topbar-avatar">
              <Stethoscope size={19} />
            </div>
          </div>
        </header>

        <div className="doctor-content">
          {loading ? (
            <div className="profile-state-card">
              <LoaderCircle
                className="profile-spinner"
                size={35}
              />

              <h2>Loading Your Profile</h2>

              <p>
                Please wait while we retrieve your professional
                information.
              </p>
            </div>
          ) : error ? (
            <div className="profile-state-card profile-state-error">
              <div className="profile-state-icon">
                <UserRound size={29} />
              </div>

              <span className="profile-section-eyebrow">
                PROFILE UNAVAILABLE
              </span>

              <h2>Unable to Load Your Profile</h2>

              <p>{error}</p>

              <button
                type="button"
                className="profile-primary-btn"
                onClick={loadPage}
                disabled={loading}
              >
                <Activity size={16} />
                Try Again
              </button>
            </div>
          ) : !profile ? (
            <div className="profile-state-card">
              <h2>No Profile Information Found</h2>
              <p>
                We could not find the information associated with
                this doctor account.
              </p>
            </div>
          ) : (
            <>
              {/* PAGE HEADING */}
              <section className="profile-page-heading">
                <div>
                  <span className="profile-page-eyebrow">
                    DOCTOR WORKSPACE
                  </span>

                  <h1>My Profile</h1>

                  <p>
                    Manage your personal information, professional
                    details, and account security in one place.
                  </p>
                </div>

                <div className="profile-heading-status">
                  <span className="profile-online-dot"></span>
                  Doctor Account
                </div>
              </section>

              {/* ALERTS */}
              {successMessage && (
                <div className="profile-alert profile-alert-success">
                  <div className="profile-alert-message">
                    <BadgeCheck size={18} />
                    <span>{successMessage}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSuccessMessage('')}
                    aria-label="Dismiss success message"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {actionError && (
                <div className="profile-alert profile-alert-error">
                  <div className="profile-alert-message">
                    <ShieldCheck size={18} />
                    <span>{actionError}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActionError('')}
                    aria-label="Dismiss error message"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* PROFILE HERO */}
              <section className="profile-hero-card">
                <div className="profile-hero-main">
                  <div className="profile-avatar">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={`${profile.fullName || 'Doctor'} profile`}
                      />
                    ) : (
                      <UserRound size={43} />
                    )}

                    <span className="profile-avatar-status"></span>
                  </div>

                  <div className="profile-hero-info">
                    <div className="profile-verified-label">
                      <ShieldCheck size={14} />
                      VERIFIED DOCTOR ACCOUNT
                    </div>

                    <h2>{profile.fullName || 'Doctor'}</h2>

                    <p className="profile-hero-department">
                      <BriefcaseMedical size={16} />
                      {profile.departmentName ||
                        'Department not assigned'}
                    </p>

                    <div className="profile-hero-meta">
                      <span>
                        <CalendarDays size={14} />
                        Member since {memberSince}
                      </span>

                      <span>
                        <Mail size={14} />
                        {profile.appUserEmail || 'Email not provided'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="profile-primary-btn profile-hero-edit"
                    onClick={openEditForm}
                    disabled={busy}
                  >
                    <Edit3 size={16} />
                    Edit Profile
                  </button>
                </div>

                <div className="profile-hero-footer">
                  <div>
                    <HeartPulse size={17} />
                    <span>
                      Your professional identity on MediConnect
                    </span>
                  </div>

                  <span className="profile-account-label">
                    Personal Account
                  </span>
                </div>
              </section>

              {/* PROFILE CONTENT GRID */}
              <div className="profile-layout-grid">
                {/* LEFT COLUMN */}
                <div className="profile-primary-column">
                  {/* PERSONAL INFORMATION */}
                  <section className="profile-panel">
                    <div className="profile-panel-heading">
                      <div className="profile-panel-heading-icon">
                        <UserRound size={19} />
                      </div>

                      <div>
                        <span className="profile-section-eyebrow">
                          YOUR DETAILS
                        </span>

                        <h2>Personal Information</h2>

                        <p>
                          Your contact details and personal information.
                        </p>
                      </div>

                      <button
                        type="button"
                        className="profile-icon-action"
                        onClick={openEditForm}
                        disabled={busy}
                        aria-label="Edit personal information"
                        title="Edit personal information"
                      >
                        <Edit3 size={16} />
                      </button>
                    </div>

                    <div className="profile-details-grid">
                      <div className="profile-detail">
                        <span className="profile-detail-icon">
                          <UserRound size={18} />
                        </span>

                        <div>
                          <label>Full Name</label>
                          <strong>
                            {profile.fullName || 'Not provided'}
                          </strong>
                        </div>
                      </div>

                      <div className="profile-detail">
                        <span className="profile-detail-icon">
                          <Mail size={18} />
                        </span>

                        <div>
                          <label>Email Address</label>
                          <strong>
                            {profile.appUserEmail || 'Not provided'}
                          </strong>
                        </div>
                      </div>

                      <div className="profile-detail">
                        <span className="profile-detail-icon">
                          <Phone size={18} />
                        </span>

                        <div>
                          <label>Phone Number</label>
                          <strong>
                            {profile.phoneNumber || 'Not provided'}
                          </strong>
                        </div>
                      </div>

                      <div className="profile-detail">
                        <span className="profile-detail-icon">
                          <MapPin size={18} />
                        </span>

                        <div>
                          <label>Address</label>
                          <strong>
                            {profile.address || 'Not provided'}
                          </strong>
                        </div>
                      </div>

                      <div className="profile-detail">
                        <span className="profile-detail-icon">
                          <UserCircle size={18} />
                        </span>

                        <div>
                          <label>Gender</label>
                          <strong>
                            {profile.gender || 'Not provided'}
                          </strong>
                        </div>
                      </div>

                      <div className="profile-detail">
                        <span className="profile-detail-icon">
                          <CalendarDays size={18} />
                        </span>

                        <div>
                          <label>Date of Birth</label>
                          <strong>{birthDate}</strong>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* ABOUT ME */}
                  <section className="profile-panel profile-about-panel">
                    <div className="profile-panel-heading">
                      <div className="profile-panel-heading-icon">
                        <FileText size={19} />
                      </div>

                      <div>
                        <span className="profile-section-eyebrow">
                          PROFESSIONAL INTRODUCTION
                        </span>

                        <h2>About Me</h2>

                        <p>
                          A short introduction about your professional
                          background.
                        </p>
                      </div>
                    </div>

                    {profile.aboutMe ? (
                      <p className="profile-about-text">
                        {profile.aboutMe}
                      </p>
                    ) : (
                      <div className="profile-about-empty">
                        <FileText size={20} />

                        <div>
                          <strong>No introduction added yet</strong>
                          <p>
                            Add a short professional introduction to
                            tell patients more about you.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={openEditForm}
                          disabled={busy}
                        >
                          Add Introduction
                        </button>
                      </div>
                    )}
                  </section>
                </div>

                {/* RIGHT COLUMN */}
                <aside className="profile-secondary-column">
                  {/* PROFESSIONAL INFORMATION */}
                  <section className="profile-panel profile-professional-panel">
                    <div className="profile-panel-heading">
                      <div className="profile-panel-heading-icon">
                        <BriefcaseMedical size={19} />
                      </div>

                      <div>
                        <span className="profile-section-eyebrow">
                          CAREER DETAILS
                        </span>

                        <h2>Professional Overview</h2>
                      </div>
                    </div>

                    <div className="profile-professional-card">
                      <div className="profile-professional-card-icon">
                        <Stethoscope size={21} />
                      </div>

                      <div>
                        <span>MEDICAL DEPARTMENT</span>

                        <strong>
                          {profile.departmentName ||
                            'Not assigned'}
                        </strong>
                      </div>
                    </div>

                    <div className="profile-professional-row">
                      <span>
                        <CalendarCheck2 size={16} />
                        Account created
                      </span>

                      <strong>{memberSince}</strong>
                    </div>

                    <div className="profile-professional-row">
                      <span>
                        <BadgeCheck size={16} />
                        Account type
                      </span>

                      <strong>Doctor</strong>
                    </div>

                    <button
                      type="button"
                      className="profile-outline-btn profile-full-btn"
                      onClick={openEditForm}
                      disabled={busy}
                    >
                      <Edit3 size={15} />
                      Update Professional Details
                    </button>
                  </section>

                  {/* ACCOUNT SECURITY */}
                  <section className="profile-panel profile-security-panel">
                    <div className="profile-panel-heading">
                      <div className="profile-panel-heading-icon">
                        <ShieldCheck size={19} />
                      </div>

                      <div>
                        <span className="profile-section-eyebrow">
                          ACCOUNT CONTROL
                        </span>

                        <h2>Security & Settings</h2>
                      </div>
                    </div>

                    <div className="profile-security-item">
                      <div className="profile-security-icon">
                        <LockKeyhole size={18} />
                      </div>

                      <div className="profile-security-info">
                        <strong>Password</strong>
                        <span>Keep your account secure</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPasswordOpen(true)
                          setActionError('')
                          setSuccessMessage('')
                        }}
                        disabled={busy}
                        aria-label="Change password"
                        title="Change password"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>

                    <div className="profile-security-item">
                      <div className="profile-security-icon">
                        <ImageMinus size={18} />
                      </div>

                      <div className="profile-security-info">
                        <strong>Profile Image</strong>
                        <span>
                          {hasCustomImage
                            ? 'Remove your uploaded image'
                            : 'Using the default image'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleDeleteImage}
                        disabled={busy || !hasCustomImage}
                        aria-label="Delete profile image"
                        title={
                          hasCustomImage
                            ? 'Delete profile image'
                            : 'No uploaded image to delete'
                        }
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>

                    <div className="profile-security-item">
                      <div className="profile-security-icon">
                        <Edit3 size={18} />
                      </div>

                      <div className="profile-security-info">
                        <strong>Personal Details</strong>
                        <span>Update your account information</span>
                      </div>

                      <button
                        type="button"
                        onClick={openEditForm}
                        disabled={busy}
                        aria-label="Edit personal details"
                        title="Edit personal details"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </section>
                </aside>
              </div>

              {/* DANGER ZONE */}
              <section className="profile-danger-panel">
                <div className="profile-danger-content">
                  <div className="profile-danger-icon">
                    <Trash2 size={20} />
                  </div>

                  <div>
                    <span className="profile-danger-eyebrow">
                      DANGER ZONE
                    </span>

                    <h3>Delete Doctor Account</h3>

                    <p>
                      Permanently delete your doctor account and its
                      associated access. This action cannot be undone.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="profile-danger-btn"
                  onClick={handleDeleteAccount}
                  disabled={busy}
                >
                  <UserX size={16} />
                  Delete Account
                </button>
              </section>
            </>
          )}
        </div>

        {/* FOOTER */}
        <footer className="doctor-footer">
          <div className="doctor-footer-brand">
            <HeartPulse size={18} />
            <strong>MEDICONNECT</strong>
          </div>

          <p>Connecting Patients With Better Healthcare</p>

          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>
      </main>

      {/* EDIT PROFILE MODAL */}
      {editOpen && (
        <div className="profile-modal-overlay">
          <div className="profile-modal profile-edit-modal">
            <div className="profile-modal-header">
              <div>
                <span>ACCOUNT SETTINGS</span>
                <h2>Edit Profile</h2>
                <p>
                  Keep your personal and professional details up to date.
                </p>
              </div>

              <button
                type="button"
                className="profile-modal-close"
                onClick={() => setEditOpen(false)}
                disabled={busy}
                aria-label="Close edit profile"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="profile-form-grid">
                <div className="profile-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="FullName"
                    value={editForm.FullName}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="PhoneNumber"
                    value={editForm.PhoneNumber}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    name="Address"
                    value={editForm.Address}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Gender</label>
                  <select
                    name="Gender"
                    value={editForm.Gender}
                    onChange={handleEditChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="profile-form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    name="DateOfBirth"
                    value={editForm.DateOfBirth}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Department</label>
                  <select
                    name="DepartmentId"
                    value={editForm.DepartmentId}
                    onChange={handleEditChange}
                    required
                  >
                    <option value="">Select Department</option>

                    {departments.map(department => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="profile-form-group profile-form-full">
                  <label>About Me</label>

                  <textarea
                    name="AboutMe"
                    value={editForm.AboutMe}
                    onChange={handleEditChange}
                    rows="4"
                    placeholder="Write a short professional introduction..."
                  />
                </div>

                <div className="profile-form-group profile-form-full">
                  <label>Profile Image</label>

                  <div className="profile-file-upload">
                    <Camera size={21} />

                    <div>
                      <strong>
                        {imageFile
                          ? imageFile.name
                          : 'Upload a new profile image'}
                      </strong>

                      <span>
                        Choose an image from your device.
                      </span>
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={event =>
                        setImageFile(
                          event.target.files?.[0] || null
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              {departments.length === 0 && (
                <p className="profile-form-warning">
                  No departments were loaded. Please reload the page
                  before updating your profile.
                </p>
              )}

              <div className="profile-modal-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={() => setEditOpen(false)}
                  disabled={busy}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-primary-btn"
                  disabled={busy || departments.length === 0}
                >
                  {busy ? (
                    <LoaderCircle
                      className="profile-spinner"
                      size={17}
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {busy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {passwordOpen && (
        <div className="profile-modal-overlay">
          <div className="profile-modal profile-password-modal">
            <div className="profile-modal-header">
              <div>
                <span>ACCOUNT SECURITY</span>
                <h2>Change Password</h2>
                <p>
                  Choose a new password to protect your account.
                </p>
              </div>

              <button
                type="button"
                className="profile-modal-close"
                onClick={() => setPasswordOpen(false)}
                disabled={busy}
                aria-label="Close change password"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="profile-form-group">
                <label>Current Password</label>

                <input
                  type="password"
                  name="CurrentPassword"
                  value={passwordForm.CurrentPassword}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="profile-form-group">
                <label>New Password</label>

                <input
                  type="password"
                  name="NewPassword"
                  value={passwordForm.NewPassword}
                  onChange={handlePasswordChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="profile-form-group">
                <label>Confirm New Password</label>

                <input
                  type="password"
                  name="ConfirmPassword"
                  value={passwordForm.ConfirmPassword}
                  onChange={handlePasswordChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="profile-password-hint">
                <KeyRound size={16} />
                <span>
                  Make sure your new password matches the confirmation.
                </span>
              </div>

              <div className="profile-modal-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={() => setPasswordOpen(false)}
                  disabled={busy}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-primary-btn"
                  disabled={busy}
                >
                  {busy ? (
                    <LoaderCircle
                      className="profile-spinner"
                      size={17}
                    />
                  ) : (
                    <LockKeyhole size={17} />
                  )}

                  {busy ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default DoctorProfile