import { useState } from 'react'
import AuthService from '../services/AuthService'

const initialSignup = {
  name: '',
  email: '',
  password: '',
}

function SignUp({ isSubmitting, onError, onMessage, onSubmittingChange }) {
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
      await AuthService.signUp(signupForm)
      setSignupForm(initialSignup)
      onMessage('Your account was created successfully.')
    } catch (requestError) {
      onError(requestError.message)
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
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
  )
}

export default SignUp
