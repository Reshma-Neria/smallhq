import { useState } from 'react'
import AuthService from '../services/AuthService'

const initialSignup = {
  name: '',
  email: '',
  password: '',
}

function SignUp({ isSubmitting, onError, onMessage, onSubmittingChange, onSuccess, onSignupSuccess }) {
  const [signupForm, setSignupForm] = useState(initialSignup)

  function updateSignupField(event) {
    setSignupForm({
      ...signupForm,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSignup(event) {
    event.preventDefault()
    onError('')
    onMessage('')
    onSubmittingChange(true)

    try {
      const user = await AuthService.signUp(signupForm)
      setSignupForm(initialSignup)
      onSignupSuccess(user)
    } catch (requestError) {
      onError(requestError.message)
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
    <form onSubmit={handleSignup} className="auth-form">
      <label className="auth-form-label">
        <span>Full Name</span>
        <input
          type="text"
          name="name"
          value={signupForm.name}
          onChange={updateSignupField}
          autoComplete="name"
          required
        />
      </label>
      <label className="auth-form-label">
        <span>Email Address</span>
        <input
          type="email"
          name="email"
          value={signupForm.email}
          onChange={updateSignupField}
          autoComplete="email"
          required
        />
      </label>
      <label className="auth-form-label">
        <span>Password</span>
        <input
          type="password"
          name="password"
          value={signupForm.password}
          onChange={updateSignupField}
          autoComplete="new-password"
          required
        />
      </label>
      <button type="submit" disabled={isSubmitting} className="auth-submit-button">
        {isSubmitting ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  )
}

export default SignUp
