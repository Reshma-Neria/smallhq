export default function Topbar({ isOrganizationsPage }) {
  return (
    <header className="topbar">
      <div>
        <h1>{isOrganizationsPage ? 'Organizations' : 'Create Organization'}</h1>
        <p>
          {isOrganizationsPage
            ? 'Your organizations and workspaces'
            : 'Create a new organization. You will be assigned as admin by default.'}
        </p>
      </div>
    </header>
  )
}
