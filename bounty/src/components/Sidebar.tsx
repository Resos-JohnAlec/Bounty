
import { NavLink, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'

function Sidebar() {
  const navigate = useNavigate()

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Sign out failed:', error.message)
      return
    }

    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <h1 className="sidebar-logo">Bounty</h1>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="sidebar-link">
          Dashboard
        </NavLink>

        <NavLink to="/accounts" className="sidebar-link">
          My Accounts
        </NavLink>

        <NavLink to="/categories" className="sidebar-link">
          Categories
        </NavLink>

        <NavLink to="/transactions" className="sidebar-link">
          Transaction History
        </NavLink>

      </nav>

      <button
        type="button"
        className="sidebar-signout"
        onClick={handleSignOut}
      >
        Sign Out
      </button>
    </aside>
  )
}

export default Sidebar
