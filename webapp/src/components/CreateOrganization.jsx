

export default function CreateOrganization({ organizationForm, updateOrganizationField, handleOrganizationCreate, isOrganizationSubmitting }) {
  return (
    <section className="create-page">
      <form className="create-form" onSubmit={handleOrganizationCreate}>
        <label>
          Organization Name
          <input
            type="text"
            name="name"
            value={organizationForm.name}
            onChange={updateOrganizationField}
            placeholder="Organization Name"
            required
          />
        </label>

        <label>
          Type
          <select name="type" value={organizationForm.type} onChange={updateOrganizationField}>
            <option value="company">Company</option>
            <option value="team">Team</option>
            <option value="project">Project</option>
          </select>
        </label>

        <button type="submit" disabled={isOrganizationSubmitting}>
          {isOrganizationSubmitting ? 'Creating organization...' : 'Create organization'}
        </button>
      </form>
    </section>
  )
}
