class AuthService {
  static async sendAuthRequest(path, formData) {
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

  static async request(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'include',
      ...options,
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong.')
    }

    return data
  }

  static signUp(formData) {
    return this.sendAuthRequest('/api/v1/auth/signup', formData)
  }

  static signIn(formData) {
    return this.sendAuthRequest('/api/v1/auth/sign-in', formData)
  }

  static me() {
    return this.request('/api/v1/auth/me')
  }

  static signOut() {
    return this.request('/api/v1/auth/sign-out', {
      method: 'POST',
    })
  }
}

export default AuthService
