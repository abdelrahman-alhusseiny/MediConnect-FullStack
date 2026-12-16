import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  History,
  Bell,
  UserRound,
  LogOut,
  HeartPulse,
  ChevronRight,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Venus,
  Mars,
  Pencil,
  Camera,
  ImageMinus,
  LockKeyhole,
  UserX,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  ShieldAlert,
  User,
  KeyRound,
  CalendarClock
} from 'lucide-react'
import './PatientProfile.css'

const patientLinks = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'Booking', path: '/patient/booking', icon: CalendarCheck },
  { label: 'Appointments', path: '/patient/appointments', icon: ClipboardList },
  { label: 'History', path: '/patient/history', icon: History },
  { label: 'Notifications', path: '/patient/notifications', icon: Bell },
  { label: 'My Profile', path: '/patient/profile', icon: UserRound }
]

const PROFILE_API = `/api/Patient/ProfileApi`

async function readResponse(response) {
  const text = await response.text()

  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

function getValue(object, ...keys) {
  for (const key of keys) {
    const value = object?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }

  return ''
}

function PatientProfile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [editForm, setEditForm] = useState({
    FullName: '',
    PhoneNumber: '',
    Address: '',
    Gender: '',
    DateOfBirth: ''
  })

  const [passwordForm, setPasswordForm] = useState({
    CurrentPassword: '',
    NewPassword: '',
    ConfirmPassword: ''
  })

  async function fetchProfile() {
    const response = await fetch(`${PROFILE_API}/GetProfile`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' }
    })

    const data = await readResponse(response)

    if (!response.ok || data?.success === false) {
      throw new Error(data?.message || 'Failed to load your profile.')
    }

    const result = data?.profile || data
    setProfile(result)
    return result
  }

  async function loadPage() {
    try {
      setLoading(true)
      setError('')
      const result = await fetchProfile()

      setEditForm({
        FullName: getValue(result, 'fullName', 'FullName'),
        PhoneNumber: getValue(result, 'phoneNumber', 'PhoneNumber'),
        Address: getValue(result, 'address', 'Address'),
        Gender: getValue(result, 'gender', 'Gender'),
        DateOfBirth: getValue(result, 'dateOfBirth', 'DateOfBirth')
          ? String(getValue(result, 'dateOfBirth', 'DateOfBirth')).slice(0, 10)
          : ''
      })
    } catch (err) {
      console.error('Patient Profile Error:', err)
      setError(err.message || 'Something went wrong while loading your profile.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPage()
    // Load the signed-in patient's profile once when this page mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setEditForm({
      FullName: getValue(profile, 'fullName', 'FullName'),
      PhoneNumber: getValue(profile, 'phoneNumber', 'PhoneNumber'),
      Address: getValue(profile, 'address', 'Address'),
      Gender: getValue(profile, 'gender', 'Gender'),
      DateOfBirth: getValue(profile, 'dateOfBirth', 'DateOfBirth')
        ? String(getValue(profile, 'dateOfBirth', 'DateOfBirth')).slice(0, 10)
        : ''
    })
    setImageFile(null)
    setImagePreview('')
    setActionError('')
    setSuccessMessage('')
    setEditOpen(true)
  }

  function handleEditChange(event) {
    const { name, value } = event.target
    setEditForm(previous => ({ ...previous, [name]: value }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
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
      formData.append('DateOfBirth', editForm.DateOfBirth)

      if (imageFile) {
        formData.append('ImageFile', imageFile)
      }

      const response = await fetch(`${PROFILE_API}/EditProfile`, {
        method: 'PUT',
        credentials: 'include',
        body: formData
      })

      const data = await readResponse(response)

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to update your profile.')
      }

      await fetchProfile()
      setEditOpen(false)
      setImageFile(null)
      setImagePreview('')
      showSuccess(data?.message || 'Your profile has been updated successfully.')
    } catch (err) {
      console.error('Edit Profile Error:', err)
      showError(err.message || 'Something went wrong while updating your profile.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteImage() {
    const confirmed = window.confirm('Are you sure you want to delete your profile image?')
    if (!confirmed) return

    try {
      setBusy(true)
      setActionError('')
      setSuccessMessage('')

      const response = await fetch(`${PROFILE_API}/DeleteProfileImage`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: '*/*' }
      })

      const data = await readResponse(response)

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to delete your profile image.')
      }

      await fetchProfile()
      showSuccess(data?.message || 'Profile image deleted successfully.')
    } catch (err) {
      console.error('Delete Profile Image Error:', err)
      showError(err.message || 'Something went wrong while deleting the image.')
    } finally {
      setBusy(false)
    }
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target
    setPasswordForm(previous => ({ ...previous, [name]: value }))
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()

    if (passwordForm.NewPassword !== passwordForm.ConfirmPassword) {
      showError('New password and confirmation do not match.')
      return
    }

    try {
      setBusy(true)
      setActionError('')
      setSuccessMessage('')

      const formData = new FormData()
      formData.append('CurrentPassword', passwordForm.CurrentPassword)
      formData.append('NewPassword', passwordForm.NewPassword)
      formData.append('ConfirmPassword', passwordForm.ConfirmPassword)

      const response = await fetch(`${PROFILE_API}/ChangeAccountPassword`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      })

      const data = await readResponse(response)

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to change your password.')
      }

      setPasswordOpen(false)
      setPasswordForm({ CurrentPassword: '', NewPassword: '', ConfirmPassword: '' })
      showSuccess(data?.message || 'Your password has been changed successfully.')
    } catch (err) {
      console.error('Change Password Error:', err)
      showError(err.message || 'Something went wrong while changing your password.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteAccount() {
    const firstConfirmation = window.confirm(
      'Are you sure you want to permanently delete your account? This action cannot be undone.'
    )

    if (!firstConfirmation) return

    const secondConfirmation = window.confirm(
      'Please confirm once more: all access to your MediConnect account will be removed.'
    )

    if (!secondConfirmation) return

    try {
      setBusy(true)
      setActionError('')

      const response = await fetch(`${PROFILE_API}/DeleteAccount`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: '*/*' }
      })

      const data = await readResponse(response)

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to delete your account.')
      }

      sessionStorage.removeItem('userRole')
      window.alert(data?.message || 'Your account has been deleted.')
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Delete Account Error:', err)
      showError(err.message || 'Something went wrong while deleting your account.')
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    const confirmed = window.confirm('Are you sure you want to log out?')
    if (!confirmed) return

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
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Logout Error:', err)
      window.alert(err.message || 'Something went wrong while logging out.')
    } finally {
      setLoggingOut(false)
    }
  }

  function closeEditModal() {
    if (busy) return
    setEditOpen(false)
    setImageFile(null)
    setImagePreview('')
  }

  function closePasswordModal() {
    if (busy) return
    setPasswordOpen(false)
    setPasswordForm({ CurrentPassword: '', NewPassword: '', ConfirmPassword: '' })
  }

  function formatDate(date, options = {}) {
    if (!date) return 'Not provided'

    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) return String(date)

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      ...options
    })
  }

  const rawImage = getValue(
    profile,
    'imageUrl',
    'ImageUrl',
    'displayImageUrl',
    'DisplayImageUrl',
    'profileImageUrl',
    'ProfileImageUrl'
  )

  const imageUrl = rawImage
    ? rawImage.startsWith('http')
      ? rawImage
      : `http://mediconnect3.runasp.net${rawImage.startsWith('/') ? '' : '/'}${rawImage}`
    : ''

  const hasCustomImage = Boolean(
    imageUrl && !imageUrl.toLowerCase().includes('default-patient-')
  )

  const fullName = getValue(profile, 'fullName', 'FullName') || 'Patient Name'
  const email = getValue(profile, 'email', 'Email') || 'Not available'
  const phone = getValue(profile, 'phoneNumber', 'PhoneNumber') || 'Not provided'
  const address = getValue(profile, 'address', 'Address') || 'Not provided'
  const gender = getValue(profile, 'gender', 'Gender') || 'Not provided'
  const dateOfBirth = getValue(profile, 'dateOfBirth', 'DateOfBirth')
  const memberSince = getValue(profile, 'createdAt', 'CreatedAt', 'memberSince', 'MemberSince')
  const isMale = String(gender).toLowerCase() === 'male'

  return (
    <div className="patient-page patient-profile-page">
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

        <div className="patient-sidebar-label">PATIENT WORKSPACE</div>

        <nav className="patient-sidebar-nav">
          {patientLinks.map(item => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`patient-side-link ${item.label === 'My Profile' ? 'active' : ''}`}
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
            {loggingOut ? <LoaderCircle size={16} className="profile-spin" /> : <LogOut size={16} />}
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
        <header className="patient-topbar">
          <div className="patient-breadcrumb">
            <Link to="/patient/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <span>My Profile</span>
          </div>

          <div className="patient-topbar-actions">
            <span>Patient Workspace</span>
            <div className="patient-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </header>

        <div className="patient-content">
          <div className="profile-container">
            <section className="profile-welcome">
              <div className="profile-welcome-copy">
                <div className="profile-title-icon">
                  <UserRound size={25} />
                </div>
                <div>
                  <span className="profile-eyebrow">MEDICONNECT PORTAL</span>
                  <h1>My Profile</h1>
                  <p>Manage your personal information and keep your account secure.</p>
                </div>
              </div>

              <div className="profile-security-note">
                <ShieldCheck size={17} />
                <span>Your information is secure</span>
              </div>
            </section>

            {(successMessage || actionError) && (
              <div className={`profile-alert ${actionError ? 'profile-alert-error' : 'profile-alert-success'}`}>
                {actionError ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                <span>{actionError || successMessage}</span>
                <button
                  type="button"
                  onClick={() => {
                    setActionError('')
                    setSuccessMessage('')
                  }}
                  aria-label="Dismiss message"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {loading ? (
              <div className="profile-state">
                <LoaderCircle size={42} className="profile-state-spinner" />
                <h3>Loading Your Profile...</h3>
                <p>Please wait while we retrieve your account information.</p>
              </div>
            ) : error ? (
              <div className="profile-state profile-state-error">
                <AlertCircle size={42} />
                <h3>Unable to Load Your Profile</h3>
                <p>{error}</p>
                <button type="button" onClick={loadPage}>
                  <LoaderCircle size={15} />
                  Try Again
                </button>
              </div>
            ) : profile ? (
              <>
                {/* PROFILE OVERVIEW */}
                <section className="profile-overview-card">
                  <div className="profile-overview-main">
                    <div className="profile-avatar-wrap">
                      <div className="profile-avatar">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={fullName}
                            onError={event => {
                              event.currentTarget.style.display = 'none'
                            }}
                          />
                        ) : (
                          <UserRound size={42} />
                        )}
                      </div>
                      <button
                        type="button"
                        className="profile-avatar-edit"
                        onClick={openEditForm}
                        title="Update profile photo"
                        aria-label="Update profile photo"
                      >
                        <Camera size={15} />
                      </button>
                    </div>

                    <div className="profile-overview-info">
                      <span className="profile-overview-label">PATIENT ACCOUNT</span>
                      <h2>{fullName}</h2>
                      <p><Mail size={15} /> {email}</p>
                      <div className="profile-member-since">
                        <CalendarDays size={14} />
                        <span>Member since {memberSince ? formatDate(memberSince) : 'Not available'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="profile-overview-actions">
                    <span className="profile-verified-badge">
                      <ShieldCheck size={15} /> Verified Account
                    </span>
                    <button type="button" className="profile-primary-btn" onClick={openEditForm}>
                      <Pencil size={15} /> Edit Profile
                    </button>
                  </div>
                </section>

                {/* PERSONAL INFORMATION */}
                <section className="profile-section-card">
                  <div className="profile-section-heading">
                    <div className="profile-section-heading-icon"><User size={18} /></div>
                    <div>
                      <span>YOUR DETAILS</span>
                      <h2>Personal Information</h2>
                    </div>
                  </div>

                  <div className="profile-information-grid">
                    <div className="profile-information-item">
                      <div className="profile-information-icon"><UserRound size={17} /></div>
                      <div><span>Full Name</span><strong>{fullName}</strong></div>
                    </div>
                    <div className="profile-information-item">
                      <div className="profile-information-icon"><Mail size={17} /></div>
                      <div><span>Email Address</span><strong>{email}</strong></div>
                    </div>
                    <div className="profile-information-item">
                      <div className="profile-information-icon"><Phone size={17} /></div>
                      <div><span>Phone Number</span><strong>{phone}</strong></div>
                    </div>
                    <div className="profile-information-item">
                      <div className="profile-information-icon"><MapPin size={17} /></div>
                      <div><span>Address</span><strong>{address}</strong></div>
                    </div>
                    <div className="profile-information-item">
                      <div className="profile-information-icon">{isMale ? <Mars size={17} /> : <Venus size={17} />}</div>
                      <div><span>Gender</span><strong>{gender}</strong></div>
                    </div>
                    <div className="profile-information-item">
                      <div className="profile-information-icon"><CalendarClock size={17} /></div>
                      <div><span>Date of Birth</span><strong>{dateOfBirth ? formatDate(dateOfBirth, { month: 'long' }) : 'Not provided'}</strong></div>
                    </div>
                  </div>
                </section>

                {/* ACCOUNT MANAGEMENT */}
                <section className="profile-section-card profile-management-card">
                  <div className="profile-section-heading">
                    <div className="profile-section-heading-icon"><LockKeyhole size={18} /></div>
                    <div>
                      <span>ACCOUNT PREFERENCES</span>
                      <h2>Account Management</h2>
                    </div>
                  </div>

                  <div className="profile-management-list">
                    <div className="profile-management-row">
                      <div className="profile-management-icon"><Pencil size={18} /></div>
                      <div className="profile-management-copy">
                        <strong>Edit Personal Information</strong>
                        <span>Update your name, phone number, address, and profile photo.</span>
                      </div>
                      <button type="button" className="profile-outline-btn" onClick={openEditForm}>
                        Edit Details <ChevronRight size={15} />
                      </button>
                    </div>

                    <div className="profile-management-row">
                      <div className="profile-management-icon"><ImageMinus size={18} /></div>
                      <div className="profile-management-copy">
                        <strong>Profile Image</strong>
                        <span>{hasCustomImage ? 'Remove your current profile photo.' : 'You are currently using the default profile image.'}</span>
                      </div>
                      <button
                        type="button"
                        className="profile-outline-btn profile-remove-image-btn"
                        onClick={handleDeleteImage}
                        disabled={!hasCustomImage || busy}
                      >
                        {busy ? <LoaderCircle size={15} className="profile-spin" /> : <ImageMinus size={15} />}
                        Remove Image
                      </button>
                    </div>

                    <div className="profile-management-row">
                      <div className="profile-management-icon"><KeyRound size={18} /></div>
                      <div className="profile-management-copy">
                        <strong>Change Password</strong>
                        <span>Choose a strong password to protect your account.</span>
                      </div>
                      <button
                        type="button"
                        className="profile-outline-btn"
                        onClick={() => {
                          setActionError('')
                          setSuccessMessage('')
                          setPasswordOpen(true)
                        }}
                      >
                        Change Password <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                </section>

                {/* DANGER ZONE */}
                <section className="profile-danger-card">
                  <div className="profile-danger-icon"><ShieldAlert size={21} /></div>
                  <div className="profile-danger-copy">
                    <span>PERMANENT ACTION</span>
                    <h2>Delete Account</h2>
                    <p>Deleting your account is permanent. You will lose access to your MediConnect account and its associated information.</p>
                  </div>
                  <button type="button" className="profile-delete-btn" onClick={handleDeleteAccount} disabled={busy}>
                    <UserX size={16} /> Delete Account
                  </button>
                </section>
              </>
            ) : null}
          </div>
        </div>

        {/* FOOTER */}
        <footer className="patient-footer">
          <div className="patient-footer-brand">
            <HeartPulse size={18} />
            <strong>MEDICONNECT</strong>
          </div>
          <p>Made By Alhusseiny ♥</p>
          <span>© 2026 MediConnect. All rights reserved.</span>
        </footer>
      </main>

      {/* EDIT PROFILE MODAL */}
      {editOpen && (
        <div className="profile-modal-overlay" onClick={closeEditModal}>
          <section className="profile-modal" onClick={event => event.stopPropagation()}>
            <div className="profile-modal-header">
              <div className="profile-modal-title-wrap">
                <div className="profile-modal-title-icon"><Pencil size={19} /></div>
                <div>
                  <span>PERSONAL DETAILS</span>
                  <h2>Edit Profile</h2>
                </div>
              </div>
              <button type="button" className="profile-modal-close" onClick={closeEditModal} aria-label="Close edit profile">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="profile-modal-form">
              <div className="profile-modal-body">
                <div className="profile-upload-row">
                  <div className="profile-upload-preview">
                    {imagePreview || imageUrl ? (
                      <img src={imagePreview || imageUrl} alt="Profile preview" />
                    ) : (
                      <UserRound size={32} />
                    )}
                  </div>
                  <div className="profile-upload-copy">
                    <strong>Profile Photo</strong>
                    <span>Choose a clear image for your patient account.</span>
                    <label className="profile-upload-btn">
                      <Camera size={14} /> Choose Image
                      <input type="file" accept="image/*" onChange={handleImageChange} />
                    </label>
                    {imageFile && <small>{imageFile.name}</small>}
                  </div>
                </div>

                <div className="profile-form-grid">
                  <label className="profile-form-field profile-form-wide">
                    <span>Full Name</span>
                    <input
                      type="text"
                      name="FullName"
                      value={editForm.FullName}
                      onChange={handleEditChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </label>

                  <label className="profile-form-field">
                    <span>Phone Number</span>
                    <input
                      type="tel"
                      name="PhoneNumber"
                      value={editForm.PhoneNumber}
                      onChange={handleEditChange}
                      placeholder="Enter your phone number"
                    />
                  </label>

                  <label className="profile-form-field">
                    <span>Gender</span>
                    <select name="Gender" value={editForm.Gender} onChange={handleEditChange}>
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </label>

                  <label className="profile-form-field">
                    <span>Date of Birth</span>
                    <input
                      type="date"
                      name="DateOfBirth"
                      value={editForm.DateOfBirth}
                      onChange={handleEditChange}
                    />
                  </label>

                  <label className="profile-form-field">
                    <span>Address</span>
                    <input
                      type="text"
                      name="Address"
                      value={editForm.Address}
                      onChange={handleEditChange}
                      placeholder="Enter your address"
                    />
                  </label>
                </div>
              </div>

              <div className="profile-modal-footer">
                <button type="button" className="profile-modal-cancel" onClick={closeEditModal} disabled={busy}>Cancel</button>
                <button type="submit" className="profile-modal-submit" disabled={busy}>
                  {busy ? <LoaderCircle size={16} className="profile-spin" /> : <Save size={16} />}
                  {busy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {passwordOpen && (
        <div className="profile-modal-overlay" onClick={closePasswordModal}>
          <section className="profile-modal profile-password-modal" onClick={event => event.stopPropagation()}>
            <div className="profile-modal-header">
              <div className="profile-modal-title-wrap">
                <div className="profile-modal-title-icon"><LockKeyhole size={19} /></div>
                <div>
                  <span>ACCOUNT SECURITY</span>
                  <h2>Change Password</h2>
                </div>
              </div>
              <button type="button" className="profile-modal-close" onClick={closePasswordModal} aria-label="Close change password">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="profile-modal-form">
              <div className="profile-modal-body">
                <div className="profile-password-note">
                  <ShieldCheck size={18} />
                  <span>Use a strong password that you do not use on other websites.</span>
                </div>

                <div className="profile-password-fields">
                  <label className="profile-form-field">
                    <span>Current Password</span>
                    <input
                      type="password"
                      name="CurrentPassword"
                      value={passwordForm.CurrentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      required
                    />
                  </label>
                  <label className="profile-form-field">
                    <span>New Password</span>
                    <input
                      type="password"
                      name="NewPassword"
                      value={passwordForm.NewPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      required
                    />
                  </label>
                  <label className="profile-form-field">
                    <span>Confirm New Password</span>
                    <input
                      type="password"
                      name="ConfirmPassword"
                      value={passwordForm.ConfirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="profile-modal-footer">
                <button type="button" className="profile-modal-cancel" onClick={closePasswordModal} disabled={busy}>Cancel</button>
                <button type="submit" className="profile-modal-submit" disabled={busy}>
                  {busy ? <LoaderCircle size={16} className="profile-spin" /> : <LockKeyhole size={16} />}
                  {busy ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default PatientProfile