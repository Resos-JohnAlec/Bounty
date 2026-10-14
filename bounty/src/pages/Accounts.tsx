
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'

import type { Account } from '../types/account'

import AccountForm from '../components/AccountForm'
import EditAccountForm from '../components/EditAccountForm'

function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null)

  async function refreshAccounts() {
    setLoading(true)

    const { data, error } = await supabase
      .from('account_balances')
      .select('*')
      .order('name')

    if (error) {
      setError(error.message)
    } else {
      setError('')
      setAccounts((data ?? []) as Account[])
    }

    setLoading(false)
  }

  useEffect(() => {
    refreshAccounts()
  }, [])

  async function handleDeleteAccount(account: Account) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${account.name}"?`
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', account.account_id)

    if (error) {
      window.alert(
        'Unable to delete this account. It may have existing transactions.'
      )
      console.error('Delete account failed:', error.message)
      return
    }

    refreshAccounts()
  }

  return (
    <main>
      <header>
        <h1>Bounty</h1>
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          {' | '}
          <Link to="/accounts">My Accounts</Link>
          {' | '}
          <Link to="/categories">Categories</Link>
        </nav>
      </header>

      <section>
        <h2>My Accounts</h2>
        <p>Manage your cash, e-wallets, and bank accounts.</p>
      </section>

      <AccountForm onAccountAdded={refreshAccounts} />

      <section>
        <h2>Your Accounts</h2>

        {loading && <p>Loading accounts...</p>}

        {error && (
          <p role="alert">Unable to load accounts: {error}</p>
        )}

        {!loading && !error && accounts.length === 0 && (
          <p>No accounts yet. Add your first account above.</p>
        )}

        {accounts.map((account) => (
          <article key={account.account_id}>
            <h3>{account.name}</h3>
            <p>Type: {account.account_type}</p>

            <p>
              Balance:{' '}
              {Number(account.current_balance).toLocaleString('en-PH', {
                style: 'currency',
                currency: 'PHP',
              })}
            </p>

            {editingAccountId === account.account_id ? (
              <EditAccountForm
                account={account}
                onAccountUpdated={() => {
                  setEditingAccountId(null)
                  refreshAccounts()
                }}
                onCancel={() => setEditingAccountId(null)}
              />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditingAccountId(account.account_id)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteAccount(account)}
                >
                  Delete
                </button>
              </>
            )}
          </article>
        ))}
      </section>
    </main>
  )
}

export default Accounts
