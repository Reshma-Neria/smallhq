import { useEffect, useState } from 'react'
import './App.css'

const initialSignup = {
  name: '',
  email: '',
  password: '',
}

const initialLogin = {
  email: '',
  password: '',
}

async function sendAuthRequest(path, formData) {
  const response = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(formData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong.')
  }

  return data
}

function App() {
  const [activePage, setActivePage] = useState('signup')
  const [signupForm, setSignupForm] = useState(initialSignup)
  const [loginForm, setLoginForm] = useState(initialLogin)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isSignup = activePage === 'signup'

  useEffect(() => {
    if (message === '') {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setMessage('')
    }, 3000)

    return () => window.clearTimeout(timeoutId)
  }, [message])

  function updateSignupField(event) {
    setSignupForm({
      ...signupForm,
      [event.target.name]: event.target.value,
    })
  }

  function updateLoginField(event) {
    setLoginForm({
      ...loginForm,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSignup(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsSubmitting(true)

    try {
      await sendAuthRequest('/api/v1/auth/signup', signupForm)
      setSignupForm(initialSignup)
      setMessage('Your account was created successfully.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsSubmitting(true)

    try {
      await sendAuthRequest('/api/v1/auth/sign-in', loginForm)
      setLoginForm(initialLogin)
      setMessage('You are successfully logged in.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function switchPage(page) {
    setActivePage(page)
    setError('')
    setMessage('')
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
          <form onSubmit={handleSignup}>
            <label>
              Name
              <input
                type="text"
                name="name"
                value={signupForm.name}
                onChange={updateSignupField}
                autoComplete="name"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={signupForm.email}
                onChange={updateSignupField}
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={signupForm.password}
                onChange={updateSignupField}
                autoComplete="new-password"
                required
              />
            </label>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={loginForm.email}
                onChange={updateLoginField}
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={updateLoginField}
                autoComplete="current-password"
                required
              />
            </label>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        )}

        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
      </section>
    </main>
  )
}

export default App
