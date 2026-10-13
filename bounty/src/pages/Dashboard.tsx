import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router'

function Dashboard() {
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
    <main>
      <header>
        <h1>Bounty</h1>
        <button onClick={handleSignOut}>Sign Out</button>
      </header>

      <section>
        <h2>Dashboard</h2>
        <p>Welcome back to Bounty.</p>
      </section>

      <section>
        <h2>Total Balance</h2>
        <p>₱0.00</p>
      </section>

      <section>
        <h2>Income</h2>
        <p>₱0.00</p>
      </section>

      <section>
        <h2>Expenses</h2>
        <p>₱0.00</p>
      </section>

      <section>
        <h2>My Accounts</h2>
        <p>Your cash, e-wallet, and bank accounts will appear here.</p>
      </section>

      <section>
        <h2>Recent Transactions</h2>
        <p>Your latest income and expenses will appear here.</p>
      </section>
    </main>
  )
}

export default Dashboard