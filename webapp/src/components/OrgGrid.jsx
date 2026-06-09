export default function OrgGrid({ organizations }) {
  if (!organizations || organizations.length === 0) {
    return (
      <div className="empty-state">
        <i className="fas fa-building" aria-hidden="true"></i>
        <h3>No Organizations Yet</h3>
        <p>Create your first organization to get started.</p>
      </div>
    )
  }

  return (
    <section className="org-grid">
      {organizations.map((organization) => (
        <article className="org-card" key={organization.id}>
          <h3>{organization.name}</h3>
          <p>
            {organization.type} | Role: {organization.role}
          </p>
        </article>
      ))}
    </section>
  )
}
