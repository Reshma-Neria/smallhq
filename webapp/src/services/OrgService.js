class OrgService {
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

  static getOrgs() {
    return this.request('/api/v1/organizations')
      .then((data) => data.organizations)
  }

  static createOrg(formData) {
    return this.request('/api/v1/organizations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    }).then((data) => data.organization)
  }
}

export default OrgService
