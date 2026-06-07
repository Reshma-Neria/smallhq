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
      onMessage('You are successfully logged in.')
      if (typeof onSuccess === 'function') {
        onSuccess(user)
      }
    } catch (requestError) {
      onError(requestError.message)
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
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
  )
}

export default SignIn
