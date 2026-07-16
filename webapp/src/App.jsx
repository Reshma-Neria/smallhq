import { useEffect, useState } from 'react'
import SignIn from './components/SignIn'
import SignUp from './components/SignUp'
import OrgList from './components/OrgList'
import OrgCreate from './components/OrgCreate'
import AuthService from './services/AuthService'
import OrgService from './services/OrgService'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('signup')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [organizations, setOrganizations] = useState([])
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false)

  const isSignup = activePage === 'signup'
  const isLogin = activePage === 'login'
  const isOrgList = activePage === 'orgs'
  const isOrgCreate = activePage === 'create'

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
    AuthService.me()
      .then((user) => {
        setCurrentUser(user)
        setActivePage('orgs')
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (currentUser && activePage === 'orgs') {
      loadOrganizations()
    }
  }, [currentUser, activePage])

  async function loadOrganizations() {
    setIsLoadingOrgs(true)
    setError('')

    try {
      const orgs = await OrgService.getOrgs()
      setOrganizations(orgs)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoadingOrgs(false)
    }
  }

  function switchPage(page) {
    setActivePage(page)
    setError('')
    setMessage('')
  }

  function handleSignupSuccess(user) {
    setActivePage('login')
    setMessage(`Account created! Please sign in with your credentials.`)
  }

  function handleAuthSuccess(user) {
    setCurrentUser(user)
    setActivePage('orgs')
    setMessage(`Welcome back, ${user.name}!`)
  }

  async function handleSignOut() {
    setError('')

    try {
      await AuthService.signOut()
      setCurrentUser(null)
      setOrganizations([])
      setActivePage('login')
      setMessage('You have been signed out.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function handleCreateOrganization(formData) {
    setIsSubmitting(true)
    setError('')

    try {
      const organization = await OrgService.createOrg(formData)
      setOrganizations((current) => [...current, organization])
      setMessage(`Organization "${organization.name}" created.`)
      setActivePage('orgs')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!currentUser) {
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
              className={isLogin ? 'active' : ''}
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
              onSignupSuccess={handleSignupSuccess}
            />
          ) : (
            <SignIn
              isSubmitting={isSubmitting}
              onError={setError}
              onMessage={setMessage}
              onSubmittingChange={setIsSubmitting}
              onSuccess={handleAuthSuccess}
            />
          )}

          {message && <p className="notice success">{message}</p>}
          {error && <p className="notice error">{error}</p>}
        </section>
      </main>
    )
  }

  const initials = currentUser?.name
    ? currentUser.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
    : 'SH'

  return (
    <main className="org-shell">
      <aside className="org-sidebar">
        <div className="sidebar-card">
          <div className="sidebar-section">
            <p className="sidebar-section-label">MAIN</p>
            <button
              type="button"
              className={`sidebar-link ${isOrgList ? 'active' : ''}`}
              onClick={() => switchPage('orgs')}
            >
              Organisations
            </button>
            <button type="button" className="sidebar-link" disabled>
              Dashboard
            </button>
            <button type="button" className="sidebar-link" disabled>
              Users
            </button>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-label">SETTINGS</p>
            <button type="button" className="sidebar-link" disabled>
              Profile
            </button>
            <button type="button" className="sidebar-link" onClick={handleSignOut}>
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="org-main">
        <header className="org-page-header">
          <div>
            <p className="eyebrow">Organisations</p>
            <h1>Organisations</h1>
            <p className="intro-copy">View and manage all organisations.</p>
          </div>
          <button className="primary-button" type="button" onClick={() => switchPage('create')}>
            + Create Organisation
          </button>
        </header>

        <div className="org-page-card">
          {isOrgList && (
            <OrgList
              organizations={organizations}
              loading={isLoadingOrgs}
              onRefresh={loadOrganizations}
              onCreateClick={() => switchPage('create')}
            />
          )}
          {isOrgCreate && (
            <OrgCreate
              isSubmitting={isSubmitting}
              onCreate={handleCreateOrganization}
              onCancel={() => switchPage('orgs')}
            />
          )}
        </div>

        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
      </div>
    </main>
  )
}

export default App
