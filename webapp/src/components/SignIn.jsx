import { useState } from 'react'
import AuthService from '../services/AuthService'

const initialLogin = {
  email: '',
  password: '',
}

function SignIn({ isSubmitting, onError, onMessage, onSubmittingChange, onSuccess }) {
  const [loginForm, setLoginForm] = useState(initialLogin)

  function updateLoginField(event) {
    setLoginForm({
      ...loginForm,
      [event.target.name]: event.target.value,
    })
  }

  async function handleLogin(event) {
    event.preventDefault()
    onError('')
    onMessage('')
    onSubmittingChange(true)

    try {
      const user = await AuthService.signIn(loginForm)
      setLoginForm(initialLogin)
      onSuccess(user)
    } catch (requestError) {
      onError(requestError.message)
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
    <form onSubmit={handleLogin} className="auth-form">
      <label className="auth-form-label">
        <span>Email Address</span>
        <input
          type="email"
          name="email"
          value={loginForm.email}
          onChange={updateLoginField}
          autoComplete="email"
          required
        />
      </label>
      <label className="auth-form-label">
        <span>Password</span>
        <input
          type="password"
          name="password"
          value={loginForm.password}
          onChange={updateLoginField}
          autoComplete="current-password"
          required
        />
      </label>
      <button type="submit" disabled={isSubmitting} className="auth-submit-button">
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  )
}

export default SignIn
