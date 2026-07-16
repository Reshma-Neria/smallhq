import { useState } from 'react'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  description: '',
  status: 'Active',
}

function OrgCreate({ onCreate, isSubmitting, onCancel }) {
  const [form, setForm] = useState(initialForm)

  function updateField(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    onCreate(form)
  }

  return (
    <section className="org-create-section" aria-label="Create organisation form">
      <div className="org-create-header">
        <button type="button" className="back-button" onClick={onCancel}>
          ← Back
        </button>
        <div>
          <h2>Create Organisation</h2>
          <p>Add a new organisation. You will be the admin by default.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="org-form-grid">
        <div className="field-pair">
          <label>
            Organisation Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={updateField}
              required
              placeholder="Enter organisation name"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              placeholder="Enter organisation email"
              required
            />
          </label>
        </div>

        <div className="field-pair">
          <label>
            Phone
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={updateField}
              placeholder="Enter phone number (optional)"
            />
          </label>
        </div>

        <div className="field-pair">
          <label>
            Address
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={updateField}
              placeholder="Enter address (optional)"
            />
          </label>
          <label>
            Status
            <select name="status" value={form.status} onChange={updateField}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>

        <label className="full-width">
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={updateField}
            placeholder="Enter description (optional)"
            rows={5}
          />
        </label>

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'Creating organisation…' : 'Create Organisation'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default OrgCreate
