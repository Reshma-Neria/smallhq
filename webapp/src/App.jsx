import { useEffect, useRef, useState } from 'react'
import SignIn from './components/SignIn'
import SignUp from './components/SignUp'
import AuthService from './services/AuthService'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import OrgGrid from './components/OrgGrid'
import CreateOrganization from './components/CreateOrganization'
import './App.css'
import './styles.css'

const initialOrganization = {
  name: '',
  type: 'company',
}

function App() {
  const initialRoute = window.location.pathname === '/dashboard' ? '/dashboard' : '/auth'
  const [activePage, setActivePage] = useState('signup')
  const [dashboardPage, setDashboardPage] = useState('organizations')
  const [route, setRoute] = useState(initialRoute)
  const [currentUser, setCurrentUser] = useState(null)
  const [organizations, setOrganizations] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOrganizationSubmitting, setIsOrganizationSubmitting] = useState(false)
  const [isLoadingOrganizations, setIsLoadingOrganizations] = useState(false)
  const [isSessionLoading, setIsSessionLoading] = useState(true)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [organizationForm, setOrganizationForm] = useState(initialOrganization)

  const profileMenuRef = useRef(null)

  const isSignup = activePage === 'signup'
  const isOrganizationsPage = dashboardPage === 'organizations'
  const isDashboardRoute = route === '/dashboard'

  function navigate(path) {
    window.history.pushState({}, '', path)
    setRoute(path)
  }

  useEffect(() => {
    if (message === '') {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setMessage('')
    }, 3000)

    return () => window.clearTimeout(timeoutId)
  }, [message])

  useEffect(() => {
    let isActive = true

    async function loadSessionUser() {
      try {
        const user = await AuthService.getCurrentUser()

        if (isActive) {
          setCurrentUser(user)
        }
      } catch {
        if (isActive) {
          setCurrentUser(null)
        }
      } finally {
        if (isActive) {
          setIsSessionLoading(false)
        }
      }
    }

    loadSessionUser()

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    function handlePopState() {
      setRoute(window.location.pathname)
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  useEffect(() => {
    if (currentUser === null || route !== '/dashboard') {
      return
    }

    let isActive = true

    async function loadOrganizations() {
      setIsLoadingOrganizations(true)

      try {
        const response = await AuthService.getOrganizations()

        if (isActive) {
          setOrganizations(response.organizations)
        }
      } catch (requestError) {
        if (isActive) {
          setError(requestError.message)
        }
      } finally {
        if (isActive) {
          setIsLoadingOrganizations(false)
        }
      }
    }

    loadOrganizations()

    return () => {
      isActive = false
    }
  }, [currentUser, route])

  useEffect(() => {
    if (!isSessionLoading && currentUser === null && isDashboardRoute) {
      setTimeout(() => {
        navigate('/auth')
        setActivePage('login')
      }, 0)
    }

    if (currentUser !== null && !isDashboardRoute) {
      setTimeout(() => navigate('/dashboard'), 0)
    }
  }, [currentUser, isDashboardRoute, isSessionLoading])

  useEffect(() => {
    function handleDocumentMouseDown(event) {
      if (profileMenuRef.current !== null && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleDocumentMouseDown)

    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown)
    }
  }, [])

  function switchPage(page) {
    setActivePage(page)
    setError('')
    setMessage('')
  }

  function updateOrganizationField(event) {
    setOrganizationForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleOrganizationCreate(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsOrganizationSubmitting(true)

    try {
      const response = await AuthService.createOrganization(organizationForm)
      setOrganizations((currentOrganizations) => [response.organization, ...currentOrganizations])
      setOrganizationForm(initialOrganization)
      setDashboardPage('organizations')
      setMessage(`Organization ${response.organization.name} was created.`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsOrganizationSubmitting(false)
    }
  }

  async function handleSignOut() {
    setError('')

    try {
      await AuthService.signOut()
      setCurrentUser(null)
      setOrganizations([])
      setDashboardPage('organizations')
      setIsProfileMenuOpen(false)
      navigate('/auth')
      setActivePage('login')
      setMessage('You have been signed out.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (isSessionLoading) {
    return <main className="auth-shell"><p className="intro-copy">Loading session...</p></main>
  }

  if (currentUser !== null && isDashboardRoute) {
    return (
      <div className="dashboard-app layout">
        <Sidebar
          isOrganizationsPage={isOrganizationsPage}
          setDashboardPage={setDashboardPage}
          navigate={navigate}
          profileMenuRef={profileMenuRef}
          isProfileMenuOpen={isProfileMenuOpen}
          setIsProfileMenuOpen={setIsProfileMenuOpen}
          currentUser={currentUser}
          handleSignOut={handleSignOut}
        />

        <main className="main-content">
          <Topbar isOrganizationsPage={isOrganizationsPage} />

          {isOrganizationsPage ? (
            <section>
              {isLoadingOrganizations ? <p className="topbar-copy">Loading organizations...</p> : null}

              <OrgGrid organizations={organizations} />
            </section>
          ) : (
            <CreateOrganization
              organizationForm={organizationForm}
              updateOrganizationField={updateOrganizationField}
              handleOrganizationCreate={handleOrganizationCreate}
              isOrganizationSubmitting={isOrganizationSubmitting}
            />
          )}

          {message && <p className="notice success">{message}</p>}
          {error && <p className="notice error">{error}</p>}
        </main>
      </div>
    )
  }

  return (
    <main className="auth-shell">
      <header className="intro-panel">
        <p className="eyebrow">SmallHQ</p>
        <h1>{isSignup ? 'Create your account' : 'Sign in to your account'}</h1>
        <p className="intro-copy">
          {isSignup
            ? 'Set up your workspace profile with your name, email, and password.'
            : 'Use the email and password you signed up with to start a session.'}
        </p>
      </header>

      <section className="auth-panel" aria-label="Authentication form">
        <div className="tabs" role="tablist" aria-label="Authentication pages">
          <button
            type="button"
            className={isSignup ? 'active' : ''}
            onClick={() => switchPage('signup')}
          >
            Sign up
          </button>
          <button
            type="button"
            className={!isSignup ? 'active' : ''}
            onClick={() => switchPage('login')}
          >
            Login
          </button>
        </div>

        {isSignup ? (
          <SignUp
            isSubmitting={isSubmitting}
            onError={setError}
            onMessage={setMessage}
            onSubmittingChange={setIsSubmitting}
            onSuccess={() => setActivePage('login')}
          />
        ) : (
          <SignIn
            isSubmitting={isSubmitting}
            onError={setError}
            onMessage={setMessage}
            onSubmittingChange={setIsSubmitting}
            onSuccess={(user) => {
              setCurrentUser(user)
              setDashboardPage('organizations')
              navigate('/dashboard')
            }}
          />
        )}

        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
      </section>
    </main>
  )
}

export default App