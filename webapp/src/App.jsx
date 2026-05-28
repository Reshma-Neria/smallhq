import { useEffect, useState } from 'react'
import SignIn from './components/SignIn'
import SignUp from './components/SignUp'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('signup')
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
          <SignUp
            isSubmitting={isSubmitting}
            onError={setError}
            onMessage={setMessage}
            onSubmittingChange={setIsSubmitting}
          />
        ) : (
          <SignIn
            isSubmitting={isSubmitting}
            onError={setError}
            onMessage={setMessage}
            onSubmittingChange={setIsSubmitting}
          />
        )}

        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
      </section>
    </main>
  )
}

export default App
