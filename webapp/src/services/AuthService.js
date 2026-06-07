class AuthService {
  static basePath = '/api/v1'

  static async sendRequest(path, formData, method = 'POST') {
    const url = `${this.basePath}${path}`.replace(/\/\//g, '/')

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: formData ? JSON.stringify(formData) : undefined,
    })

    let data
    try {
      data = await response.json()
    } catch {
      // no JSON body
      data = {}
    }

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong.')
    }

    return data
  }

  static signUp(formData) {
    return this.sendRequest('/auth/signup', formData)
  }

  static signIn(formData) {
    return this.sendRequest('/auth/sign-in', formData)
  }

  static signOut() {
    return this.sendRequest('/auth/sign-out')
  }

  static getCurrentUser() {
    return this.sendRequest('/auth/me', null, 'GET')
  }

  static getOrganizations() {
    return this.sendRequest('/organizations', null, 'GET')
  }

  static createOrganization(formData) {
    return this.sendRequest('/organizations', formData)
  }
}

export default AuthService
