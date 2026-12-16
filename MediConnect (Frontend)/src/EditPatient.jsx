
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
  PencilLine
} from 'lucide-react'

import './EditPatient.css'

function EditPatient() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingImage, setDeletingImage] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `/api/Admin/PatientApi/GetPatient/${id}`,
          {
            credentials: 'include'
          }
        )

        if (!response.ok) {
          throw new Error(`Failed to load patient. Status: ${response.status}`)
        }

        const data = await response.json()
        setPatient(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPatient()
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

  const currentImage = patient?.displayImageUrl
    ? patient.displayImageUrl.startsWith('http')
      ? patient.displayImageUrl
      : `http://mediconnect3.runasp.net${patient.displayImageUrl}`
    : ''

  const displayedImage = previewUrl || currentImage

  const hasCustomImage =
    patient?.displayImageUrl &&
    !patient.displayImageUrl.toLowerCase().includes('default-patient')

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (file) {
      setSelectedImage(file)
      setError('')
    }
  }

  const handleDeleteImage = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this patient image?'
    )

    if (!confirmed) return

    try {
      setDeletingImage(true)
      setError('')

      const response = await fetch(
        `/api/Admin/PatientApi/DeletePatientImage/${id}`,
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

      const patientResponse = await fetch(
        `/api/Admin/PatientApi/GetPatient/${id}`,
        {
          credentials: 'include'
        }
      )

      if (!patientResponse.ok) {
        throw new Error(
          'Image deleted, but patient information could not be refreshed.'
        )
      }

      const updatedPatient = await patientResponse.json()

      setPatient(updatedPatient)
      setSelectedImage(null)

      const imageInput = document.getElementById('imageFile')
      if (imageInput) imageInput.value = ''

      alert('Patient image deleted successfully!')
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

      if (selectedImage) {
        formData.append('ImageFile', selectedImage)
      }

      const response = await fetch(
        `/api/Admin/PatientApi/EditPatient/${id}`,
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

      const patientResponse = await fetch(
        `/api/Admin/PatientApi/GetPatient/${id}`,
        {
          credentials: 'include'
        }
      )

      if (patientResponse.ok) {
        const updatedPatient = await patientResponse.json()
        setPatient(updatedPatient)
      }

      setSelectedImage(null)

      if (form.elements.ImageFile) {
        form.elements.ImageFile.value = ''
      }

      alert('Patient updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-page patient-admin-page patient-details-admin-page edit-patient-admin-page">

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

          <Link
            to="/admin/patients"
            className="admin-side-link active"
          >
            <Users size={19} />
            <span>Patients</span>
          </Link>

          <Link to="/admin/doctors" className="admin-side-link">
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
            <Link to="/admin/patients">Patients</Link>
            <ChevronRight size={15} />
            <span>Edit Patient</span>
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
        <div className="admin-content patient-content patient-details-content edit-patient-content">

          <div className="pd-page-heading edit-patient-heading">

            <div>
              <span className="pd-eyebrow">
                PATIENT MANAGEMENT
              </span>

              <h1>Edit Patient</h1>

              <p>
                Update patient details, personal information and profile image.
              </p>
            </div>

            <Link to="/admin/patients" className="pd-back-button">
              <ArrowLeft size={17} />
              Back to Patients
            </Link>

          </div>

          {loading ? (
            <section className="edit-patient-state-card">
              <div className="edit-patient-loader" />
              <h3>Loading patient information</h3>
              <p>
                Please wait while we retrieve the patient record.
              </p>
            </section>
          ) : error && !patient ? (
            <section className="edit-patient-state-card edit-patient-state-error">

              <div className="edit-patient-state-icon">
                <Users size={25} />
              </div>

              <h3>Unable to load patient</h3>
              <p>{error}</p>

              <Link
                to="/admin/patients"
                className="edit-patient-state-link"
              >
                Return to Patients
              </Link>

            </section>
          ) : patient ? (

            <form
              className="edit-patient-form"
              onSubmit={handleSubmit}
            >

              {/* PERSONAL INFORMATION */}
              <section className="edit-patient-panel">

                <div className="edit-patient-panel-heading">

                  <div className="edit-patient-panel-icon">
                    <PencilLine size={20} />
                  </div>

                  <div>
                    <h2>Patient Information</h2>
                    <p>
                      Edit the patient details below. Patient ID: #{id}
                    </p>
                  </div>

                </div>

                <div className="edit-patient-section-heading">

                  <div className="edit-patient-section-icon">
                    <UserRound size={18} />
                  </div>

                  <div>
                    <h3>Personal Information</h3>
                    <p>
                      Basic information associated with this patient.
                    </p>
                  </div>

                </div>

                <div className="edit-patient-fields-grid">

                  <div className="edit-patient-field">
                    <label htmlFor="fullName">Full Name</label>

                    <div className="edit-patient-input-wrap">
                      <UserRound size={17} />

                      <input
                        id="fullName"
                        name="FullName"
                        type="text"
                        defaultValue={patient.fullName || ''}
                        placeholder="Enter patient's full name"
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-patient-field">
                    <label htmlFor="phoneNumber">Phone Number</label>

                    <div className="edit-patient-input-wrap">
                      <Phone size={17} />

                      <input
                        id="phoneNumber"
                        name="PhoneNumber"
                        type="tel"
                        defaultValue={patient.phoneNumber || ''}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-patient-field">
                    <label htmlFor="address">Address</label>

                    <div className="edit-patient-input-wrap">
                      <MapPin size={17} />

                      <input
                        id="address"
                        name="Address"
                        type="text"
                        defaultValue={patient.address || ''}
                        placeholder="Enter patient address"
                        required
                      />
                    </div>
                  </div>

                  <div className="edit-patient-field">
                    <label htmlFor="gender">Gender</label>

                    <div className="edit-patient-input-wrap edit-patient-select-wrap">
                      <UserRound size={17} />

                      <select
                        id="gender"
                        name="Gender"
                        defaultValue={patient.gender || ''}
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

                  <div className="edit-patient-field">
                    <label htmlFor="dateOfBirth">Date of Birth</label>

                    <div className="edit-patient-input-wrap">
                      <CalendarDays size={17} />

                      <input
                        id="dateOfBirth"
                        name="DateOfBirth"
                        type="date"
                        defaultValue={
                          patient.dateOfBirth?.split('T')[0] || ''
                        }
                        required
                      />
                    </div>
                  </div>

                </div>
              </section>

              {/* PROFILE IMAGE */}
              <section className="edit-patient-panel edit-patient-image-panel">

                <div className="edit-patient-section-heading">

                  <div className="edit-patient-section-icon">
                    <ImageIcon size={18} />
                  </div>

                  <div>
                    <h3>Profile Image</h3>
                    <p>
                      Manage the image displayed on the patient profile.
                    </p>
                  </div>

                </div>

                <div className="edit-patient-image-content">

                  <div className="edit-patient-image-preview">

                    {displayedImage ? (
                      <img
                        src={displayedImage}
                        alt="Patient profile preview"
                        className="edit-patient-preview-img"
                      />
                    ) : (
                      <div className="edit-patient-no-image">
                        <UserRound size={42} />
                        <span>No image available</span>
                      </div>
                    )}

                  </div>

                  <div className="edit-patient-image-details">

                    <h4>Patient profile photo</h4>

                    <p>
                      Choose a new image to update the patient's profile
                      picture. You can preview it before saving your changes.
                    </p>

                    <div className="edit-patient-image-actions">

                      <label
                        htmlFor="imageFile"
                        className="edit-patient-upload-label"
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
                          className="edit-patient-delete-image"
                        >
                          <Trash2 size={16} />

                          {deletingImage
                            ? 'Deleting...'
                            : 'Delete Current Image'}
                        </button>
                      )}

                    </div>

                    {selectedImage && (
                      <div className="edit-patient-selected-file">
                        <span className="edit-patient-file-dot" />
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
                <div className="edit-patient-form-error">
                  <ShieldCheck size={17} />
                  <span>{error}</span>
                </div>
              )}

              {/* ACTIONS */}
              <div className="edit-patient-actions">

                <Link
                  to="/admin/patients"
                  className="edit-patient-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  className="edit-patient-submit"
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

export default EditPatient
