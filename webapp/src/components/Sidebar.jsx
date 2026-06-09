

export default function Sidebar({ isOrganizationsPage, setDashboardPage, navigate, profileMenuRef, isProfileMenuOpen, setIsProfileMenuOpen, currentUser, handleSignOut }) {
  return (
    <aside className="sidebar">
      <div>
        <div className="logo">
          <h2>WORKSPACE</h2>
        </div>

        <nav>
          <ul>
            <li className={isOrganizationsPage ? 'active' : ''}>
              <button
                type="button"
                className="sidebar-link"
                onClick={() => {
                  setDashboardPage('organizations')
                  navigate('/dashboard')
                }}
              >
                <i className="fas fa-building" aria-hidden="true"></i>
                Organizations
              </button>
            </li>

            <li className={!isOrganizationsPage ? 'active' : ''}>
              <button
                type="button"
                className="sidebar-link"
                onClick={() => {
                  setDashboardPage('create')
                  navigate('/dashboard')
                }}
              >
                <i className="fas fa-plus-circle" aria-hidden="true"></i>
                Create Organization
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <div className="sidebar-footer" ref={profileMenuRef}>
        <button
          className="profile-toggle"
          type="button"
          aria-haspopup="true"
          aria-expanded={isProfileMenuOpen}
          onClick={() => setIsProfileMenuOpen((currentValue) => !currentValue)}
        >
          <span className="profile-avatar">
            {currentUser &&
              currentUser.name
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase()}
          </span>

          <span className="profile-info">
            <strong>{currentUser && currentUser.name}</strong>
            <small>{currentUser && currentUser.email}</small>
          </span>

          <i className="fas fa-chevron-up" aria-hidden="true"></i>
        </button>

        <div className={`profile-menu${isProfileMenuOpen ? ' open' : ''}`} aria-hidden={!isProfileMenuOpen}>
          <button type="button" onClick={handleSignOut}>
            <i className="fas fa-sign-out-alt" aria-hidden="true"></i>
            Logout
          </button>
        </div>
      </div>
    </aside>
  )
}
