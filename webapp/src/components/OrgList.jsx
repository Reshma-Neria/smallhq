import { useMemo, useState } from 'react'

function OrgList({ organizations, loading, onRefresh, onCreateClick }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const term = query.toLowerCase().trim()
    if (!term) {
      return organizations
    }

    return organizations.filter((org) =>
      [org.name, org.slug || '', org.email || '', org.status || '']
        .join(' ')
        .toLowerCase()
        .includes(term)
    )
  }, [organizations, query])

  if (loading) {
    return <div className="org-empty-state">Loading organisations…</div>
  }

  return (
    <section aria-label="Organization list" className="org-list-section">
      <div className="org-list-toolbar">
        <div>
          <h2>Organisations</h2>
          <p>View and manage all organisations.</p>
        </div>

        <div className="org-list-actions">
          <label className="search-field">
            <span className="visually-hidden">Search organisations</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search organisations..."
              aria-label="Search organisations"
            />
          </label>
          <button type="button" className="secondary-button">
            Filter
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="org-empty-state org-empty-fallback">
          <div className="org-empty-icon">🏢</div>
          <h3>No organisations found.</h3>
          <p>Get started by creating your first organisation.</p>
          <button type="button" className="primary-button" onClick={onCreateClick}>
            Create Organisation
          </button>
        </div>
      ) : (
        <div className="org-table-wrapper">
          <table className="org-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Created On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((org) => (
                <tr key={org.id}>
                  <td>{org.name}</td>
                  <td>{org.email || '—'}</td>
                  <td>{new Date(org.created_at).toLocaleDateString()}</td>
                  <td>{org.status || 'Active'}</td>
                  <td>
                    <button type="button" className="table-action-button">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default OrgList
