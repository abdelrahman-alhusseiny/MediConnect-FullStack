
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  HeartPulse,
  Home,
  UserPlus,
  Stethoscope,
  LifeBuoy,
  ArrowRight,
  ChevronRight,
  Mail,
  Lock,
  LogIn,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react'
import './Login.css'

const LOGIN_API_URL = `/api/Identity/AccountApi/Login`

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(LOGIN_API_URL, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: '*/*'
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe
        })
      })

      const responseText = await response.text()
      let responseData = {}

      try {
        responseData = responseText ? JSON.parse(responseText) : {}
      } catch {
        responseData = { message: responseText }
      }

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
          responseData?.title ||
          'Invalid email or password.'
        )
      }

      const roles = responseData?.roles || []

      if (roles.includes('Admin')) {
        sessionStorage.setItem('userRole', 'Admin')
        navigate('/admin/dashboard')
      } else if (roles.includes('Doctor')) {
        sessionStorage.setItem('userRole', 'Doctor')
        navigate('/doctor/dashboard')
      } else if (roles.includes('Patient')) {
        sessionStorage.setItem('userRole', 'Patient')
        navigate('/patient/dashboard')
      } else {
        sessionStorage.removeItem('userRole')
        setError('Your account role could not be identified.')
      }
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        setError('Unable to connect to the server. Please try again.')
      } else {
        setError(err.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* SIDEBAR */}
      <aside className="rp-sidebar">
        <Link to="/" className="rp-brand">
          <div className="rp-brand-icon">
            <HeartPulse size={23} />
          </div>

          <div>
            <h2>MEDICONNECT</h2>
            <span>Healthcare Platform</span>
          </div>
        </Link>

        <div className="rp-sidebar-label">MAIN MENU</div>

        <nav className="rp-sidebar-nav">
          <Link to="/" className="rp-side-link">
            <Home size={18} />
            <span>Home</span>
          </Link>

          <Link to="/register-patient" className="rp-side-link">
            <UserPlus size={18} />
            <span>Patient Registration</span>
          </Link>

          <Link to="/register-doctor" className="rp-side-link">
            <Stethoscope size={18} />
            <span>Doctor Registration</span>
          </Link>
        </nav>

        <div className="rp-sidebar-help">
          <div className="rp-help-icon">
            <LifeBuoy size={19} />
          </div>

          <h3>Need Help?</h3>

          <p>
            Have questions about your account? We are here to help you.
          </p>

          <a href="mailto:support@mediconnect.com" className="rp-help-link">
            Contact Support <ArrowRight size={13} />
          </a>
        </div>

        <div className="rp-sidebar-bottom">
          <div className="rp-sidebar-status">
            <span className="rp-status-dot"></span>
            Secure Connection
          </div>

          <p>© 2026 MediConnect Platform</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="rp-main login-main">

        {/* TOPBAR */}
        <div className="rp-topbar">
          <div className="rp-breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} />
            <span>Login</span>
          </div>

          <div className="rp-topbar-actions">
            <span>Don't have an account?</span>

            <Link to="/register-patient" className="rp-login-btn">
              Create Account <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* LOGIN CONTENT */}
        <section className="login-content">

          <div className="login-heading">
            <div className="rp-eyebrow">
              <ShieldCheck size={13} />
              SECURE ACCOUNT ACCESS
            </div>

            <h1>
              Welcome <span>Back!</span>
            </h1>

            <p>
              Sign in to your MediConnect account and continue your healthcare journey.
            </p>
          </div>

          <div className="login-card">

            <div className="login-card-heading">
              <div className="login-card-icon">
                <LogIn size={22} />
              </div>

              <div>
                <h2>Sign In to Your Account</h2>
                <p>Enter your account details below</p>
              </div>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>

              <div className="rp-field">
                <label htmlFor="login-email">
                  Email Address <span>*</span>
                </label>

                <div className="rp-input-wrap">
                  <Mail size={17} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="rp-field">
                <label htmlFor="login-password">
                  Password <span>*</span>
                </label>

                <div className="rp-input-wrap rp-password-wrap">
                  <Lock size={17} />

                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="rp-toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="login-options">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <span className="login-forgot">
                  Forgot Password?
                </span>
              </div>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="rp-submit-btn login-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="rp-spinner"></span>
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In to Your Account
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

            </form>

            <div className="login-register">
              <span>Don't have an account?</span>
              <Link to="/register-patient">
                Register Now <ArrowRight size={14} />
              </Link>
            </div>

          </div>

          <div className="login-security">
            <div className="login-security-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3>Your Security Matters</h3>
              <p>
                Your information is protected through our secure authentication system.
              </p>
            </div>
          </div>

        </section>

        {/* FOOTER */}
        <footer className="rp-footer">
          <div className="rp-footer-brand">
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

export default Login
