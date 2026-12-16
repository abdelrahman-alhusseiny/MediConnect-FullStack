
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Building2,
  LogOut,
  ShieldCheck,
  HeartPulse,
  ArrowLeft,
  Save,
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  Image as ImageIcon,
  Trash2,
  Upload,
  Mail,
  ChevronRight,
  PencilLine,
  FileText
} from 'lucide-react'

import './EditDoctor.css'

function EditDoctor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [doctor, setDoctor] = useState(null)
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingImage, setDeletingImage] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')

  const API_BASE_URL = 'http://mediconnect3.runasp.net'

  const fetchDoctor = async () => {
    const response = await fetch(
      `/api/Admin/DoctorApi/GetDoctor/${id}`,
      { credentials: 'include' }
    )

    if (!response.ok) {
      throw new Error(`Failed to load doctor. Status: ${response.status}`)
    }

    const data = await response.json()
    setDoctor(data)
  }

  const fetchAllDepartments = async () => {
    let currentPage = 1
    let totalPages = 1
    let allDepartments = []

    while (currentPage <= totalPages) {
      const response = await fetch(
        `/api/Admin/DepartmentApi/GetAllDepartments?searchString=&currentSort=&currentPage=${currentPage}`,
        { credentials: 'include' }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to load departments. Status: ${response.status}`
        )
      }

      const data = await response.json()

      allDepartments = [
        ...allDepartments,
        ...(data.departments || [])
      ]

      totalPages = data.totalPages || 1
      currentPage += 1
    }

    setDepartments(allDepartments)
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError('')

        await Promise.all([
          fetchDoctor(),
          fetchAllDepartments()
        ])
      } catch (err) {
        console.error('Edit Doctor Loading Error:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl('')
      return
    }

    const imageUrl = URL.createObjectURL(selectedImage)
    setPreviewUrl(imageUrl)

    return () => {
      URL.revokeObjectURL(imageUrl)
    }
  }, [selectedImage])

  const handleLogout = async () => {
    try {
      await fetch(`/api/Identity/AccountApi/Logout`, {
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

  const currentImage = doctor?.displayImageUrl
    ? doctor.displayImageUrl.startsWith('http')
      ? doctor.displayImageUrl
      : `${API_BASE_URL}${doctor.displayImageUrl}`
    : ''

  const displayedImage = previewUrl || currentImage

  const hasCustomImage =
    doctor?.displayImageUrl &&
    !doctor.displayImageUrl.toLowerCase().includes('default')

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (file) {
      setSelectedImage(file)
      setError('')
    }
  }

  const handleDeleteImage = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this doctor image?'
    )

    if (!confirmed) return

    try {
      setDeletingImage(true)
      setError('')

      const response = await fetch(
        `/api/Admin/DoctorApi/DeleteDoctorImage/${id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      )

      const result = await response.text()

      if (!response.ok) {
        throw new Error(
          `Image deletion failed. Status: ${response.status}. ${result}`
        )
      }

      const doctorResponse = await fetch(
        `/api/Admin/DoctorApi/GetDoctor/${id}`,
        { credentials: 'include' }
      )

      if (!doctorResponse.ok) {
        throw new Error(
          'Image deleted, but doctor information could not be refreshed.'
        )
      }

      const updatedDoctor = await doctorResponse.json()

      setDoctor(updatedDoctor)
      setSelectedImage(null)

      const imageInput = document.getElementById('imageFile')
      if (imageInput) imageInput.value = ''

      alert('Doctor image deleted successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingImage(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const form = event.currentTarget

    if (!form.elements.DateOfBirth.value) {
      setError('Please enter the date of birth.')
      return
    }

    if (!form.elements.DepartmentId.value) {
      setError('Please select a department.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const formData = new FormData()

      formData.append('FullName', form.elements.FullName.value)
      formData.append('PhoneNumber', form.elements.PhoneNumber.value)
      formData.append('Address', form.elements.Address.value)
      formData.append('Gender', form.elements.Gender.value)

      formData.append(
        'DateOfBirth',
        new Date(
          `${form.elements.DateOfBirth.value}T00:00:00`
        ).toISOString()
      )

      formData.append('DepartmentId', form.elements.DepartmentId.value)
      formData.append('AboutMe', form.elements.AboutMe.value || '')

      if (selectedImage) {
        formData.append('ImageFile', selectedImage)
      }

      const response = await fetch(
        `/api/Admin/DoctorApi/EditDoctor/${id}`,
        {
          method: 'PUT',
          credentials: 'include',
          body: formData
        }
      )

      const result = await response.text()

      if (!response.ok) {
        throw new Error(
          `Update failed. Status: ${response.status}. ${result}`
        )
      }

      const doctorResponse = await fetch(
        `/api/Admin/DoctorApi/GetDoctor/${id}`,
        { credentials: 'include' }
      )

      if (doctorResponse.ok) {
        const updatedDoctor = await doctorResponse.json()
        setDoctor(updatedDoctor)
      }

      setSelectedImage(null)

      if (form.elements.ImageFile) {
        form.elements.ImageFile.value = ''
      }

      alert('Doctor updated successfully!')
      navigate('/admin/doctors')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const selectedDepartmentId =
    doctor?.departmentId ??
    departments.find(
      (department) => department.name === doctor?.departmentName
    )?.id ??
    ''

  return (
    <div className="admin-page patient-admin-page patient-details-admin-page edit-doctor-admin-page">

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
            <span>Edit Doctor</span>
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
        <div className="admin-content patient-content patient-details-content edit-doctor-content">

          <div className="pd-page-heading edit-doctor-heading">

            <div>
              <span className="pd-eyebrow">
                DOCTOR MANAGEMENT
              </span>

              <h1>Edit Doctor</h1>

              <p>
                Update doctor details, professional information and profile image.
              </p>
            </div>

            <Link to="/admin/doctors" className="pd-back-button">
              <ArrowLeft size={17} />
              Back to Doctors
            </Link>

          </div>

          {loading ? (
            <section className="edit-doctor-state-card">
              <div className="edit-doctor-loader" />
              <h3>Loading doctor information</h3>
              <p>
                Please wait while we retrieve the doctor record.
              </p>
            </section>
          ) : error && !doctor ? (
            <section className="edit-doctor-state-card edit-doctor-state-error">

              <div className="edit-doctor-state-icon">
                <Stethoscope size={25} />
              </div>

              <h3>Unable to load doctor</h3>
              <p>{error}</p>

              <Link
                to="/admin/doctors"
                className="edit-doctor-state-link"
              >
                Return to Doctors
              </Link>

            </section>
          ) : doctor ? (

            <form
              className="edit-doctor-form"
              onSubmit={handleSubmit}
            >

              {/* PERSONAL INFORMATION */}
              <section className="edit-doctor-panel">

                <div className="edit-doctor-panel-heading">

                  <div className="edit-doctor-panel-icon">
                    <PencilLine size={20} />
                  </div>

                  <div>
                    <h2>Doctor Information</h2>
                    <p>
                      Edit the doctor details below. Doctor ID: #{id}
                    </p>
                  </div>

                </div>

                <div className="edit-doctor-section-heading">

                  <div className="edit-doctor-section-icon">
                    <UserRound size={18} />
                  </div>

                  <div>
                    <h3>Personal Information</h3>
                    <p>
                      Basic information associated with this doctor.
                    </p>
                  </div>

                </div>

                <div className="edit-doctor-fields-grid">

                  <div className="edit-doctor-field">
                    <label htmlFor="fullName">Full Name</label>

                    <div className="edit-doctor-input-wrap">
                      <UserRound size={17} />

                      <input
                        id="fullName"
                        name="FullName"
                        type="text"
                        defaultValue={doctor.fullName || ''}
                        placeholder="Enter doctor's full name"
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-doctor-field">
                    <label htmlFor="phoneNumber">Phone Number</label>

                    <div className="edit-doctor-input-wrap">
                      <Phone size={17} />

                      <input
                        id="phoneNumber"
                        name="PhoneNumber"
                        type="tel"
                        defaultValue={doctor.phoneNumber || ''}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-doctor-field">
                    <label htmlFor="address">Address</label>

                    <div className="edit-doctor-input-wrap">
                      <MapPin size={17} />

                      <input
                        id="address"
                        name="Address"
                        type="text"
                        defaultValue={doctor.address || ''}
                        placeholder="Enter doctor's address"
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-doctor-field">
                    <label htmlFor="gender">Gender</label>

                    <div className="edit-doctor-input-wrap edit-doctor-select-wrap">
                      <UserRound size={17} />

                      <select
                        id="gender"
                        name="Gender"
                        defaultValue={doctor.gender || ''}
                        required
                      >
                        <option value="" disabled>
                          Select gender
                        </option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                  </div>

                  <div className="edit-doctor-field">
                    <label htmlFor="dateOfBirth">Date of Birth</label>

                    <div className="edit-doctor-input-wrap">
                      <CalendarDays size={17} />

                      <input
                        id="dateOfBirth"
                        name="DateOfBirth"
                        type="date"
                        defaultValue={
                          doctor.dateOfBirth?.split('T')[0] || ''
                        }
                        required
                      />
                    </div>
                  </div>

                </div>
              </section>

              {/* PROFESSIONAL INFORMATION */}
              <section className="edit-doctor-panel">

                <div className="edit-doctor-section-heading">

                  <div className="edit-doctor-section-icon">
                    <Stethoscope size={18} />
                  </div>

                  <div>
                    <h3>Professional Information</h3>
                    <p>
                      Manage the doctor's department and professional profile.
                    </p>
                  </div>

                </div>

                <div className="edit-doctor-fields-grid">

                  <div className="edit-doctor-field">
                    <label htmlFor="departmentId">Department</label>

                    <div className="edit-doctor-input-wrap edit-doctor-select-wrap">
                      <Building2 size={17} />

                      <select
                        id="departmentId"
                        name="DepartmentId"
                        defaultValue={selectedDepartmentId}
                        required
                      >
                        <option value="" disabled>
                          Select department
                        </option>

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
                  </div>

                  <div className="edit-doctor-field edit-doctor-full-width">
                    <label htmlFor="aboutMe">About Doctor</label>

                    <div className="edit-doctor-textarea-wrap">
                      <FileText size={17} />

                      <textarea
                        id="aboutMe"
                        name="AboutMe"
                        rows="5"
                        defaultValue={doctor.aboutMe || ''}
                        placeholder="Write professional information about the doctor..."
                      />
                    </div>
                  </div>

                </div>
              </section>

              {/* PROFILE IMAGE */}
              <section className="edit-doctor-panel edit-doctor-image-panel">

                <div className="edit-doctor-section-heading">

                  <div className="edit-doctor-section-icon">
                    <ImageIcon size={18} />
                  </div>

                  <div>
                    <h3>Profile Image</h3>
                    <p>
                      Manage the image displayed on the doctor profile.
                    </p>
                  </div>

                </div>

                <div className="edit-doctor-image-content">

                  <div className="edit-doctor-image-preview">

                    {displayedImage ? (
                      <img
                        src={displayedImage}
                        alt="Doctor profile preview"
                        className="edit-doctor-preview-img"
                      />
                    ) : (
                      <div className="edit-doctor-no-image">
                        <UserRound size={42} />
                        <span>No image available</span>
                      </div>
                    )}

                  </div>

                  <div className="edit-doctor-image-details">

                    <h4>Doctor profile photo</h4>

                    <p>
                      Choose a new image to update the doctor's profile
                      picture. You can preview it before saving your changes.
                    </p>

                    <div className="edit-doctor-image-actions">

                      <label
                        htmlFor="imageFile"
                        className="edit-doctor-upload-label"
                      >
                        <Upload size={17} />
                        Choose New Image
                      </label>

                      <input
                        id="imageFile"
                        name="ImageFile"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                      />

                      {hasCustomImage && (
                        <button
                          type="button"
                          onClick={handleDeleteImage}
                          disabled={deletingImage}
                          className="edit-doctor-delete-image"
                        >
                          <Trash2 size={16} />

                          {deletingImage
                            ? 'Deleting...'
                            : 'Delete Current Image'}
                        </button>
                      )}

                    </div>

                    {selectedImage && (
                      <div className="edit-doctor-selected-file">
                        <span className="edit-doctor-file-dot" />
                        <span>{selectedImage.name}</span>
                      </div>
                    )}

                    <small>
                      Supported image formats depend on your browser
                      and server validation.
                    </small>

                  </div>
                </div>
              </section>

              {/* ERROR */}
              {error && (
                <div className="edit-doctor-form-error">
                  <ShieldCheck size={17} />
                  <span>{error}</span>
                </div>
              )}

              {/* ACTIONS */}
              <div className="edit-doctor-actions">

                <Link
                  to="/admin/doctors"
                  className="edit-doctor-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  className="edit-doctor-submit"
                  disabled={saving}
                >
                  <Save size={18} />
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>

              </div>

            </form>

          ) : null}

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

export default EditDoctor
