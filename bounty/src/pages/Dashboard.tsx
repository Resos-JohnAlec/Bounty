import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'

import type { Account } from '../types/account'
import type { Category } from '../types/category'

import AccountForm from '../components/AccountForm'
import EditAccountForm from '../components/EditAccountForm'
import CategoryForm from '../components/CategoryForm'
import EditCategoryForm from '../components/EditCategoryForm'


function Dashboard() {
  const navigate = useNavigate()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const [editingAccountId, setEditingAccountId] = useState<string | null>(null)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)

  function refreshAccounts() {
    setLoading(true)

    async function fetchAccounts() {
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

    fetchAccounts()
  }

  useEffect(() => {
    async function fetchAccounts() {
      const { data, error } = await supabase
        .from('account_balances')
        .select('*')
        .order('name')

      if (error) {
        setError(error.message)
      } else {
        setAccounts((data ?? []) as Account[])
      }

      setLoading(false)
    }

    fetchAccounts()
  }, [])

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Sign out failed:', error.message)
      return
    }

    navigate('/login', { replace: true })
  }

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.current_balance),
    0
  )

  async function handleDeleteAccount(account: Account) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${account.name}"?`
    )

    if (!confirmed) {
      return
    }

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

  function refreshCategories() {
    setCategoriesLoading(true)

    async function fetchCategories() {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('type')
        .order('name')

      if (error) {
        console.error('Unable to load categories:', error.message)
      } else {
        setCategories((data ?? []) as Category[])
      }

      setCategoriesLoading(false)
    }

    fetchCategories()
  }

  useEffect(() => {
    refreshCategories()
  }, [])

  async function handleDeleteCategory(category: Category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    )

    if (!confirmed) {
      return
    }

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', category.id)

    if (error) {
      window.alert(
        'Unable to delete this category. It may already be used by transactions.'
      )
      console.error('Delete category failed:', error.message)
      return
    }

    refreshCategories()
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
        <p>
          {totalBalance.toLocaleString('en-PH', {
            style: 'currency',
            currency: 'PHP',
          })}
        </p>
      </section>

      <section>
        <h2>Income</h2>
        <p>₱0.00</p>
      </section>

      <section>
        <h2>Expenses</h2>
        <p>₱0.00</p>
      </section>

      <AccountForm onAccountAdded={refreshAccounts} />

      <section>
        <h2>My Accounts</h2>

        {loading && <p>Loading accounts...</p>}

        {error && <p role="alert">Unable to load accounts: {error}</p>}

        {!loading && !error && accounts.length === 0 && (
          <p>No accounts yet. We'll add account creation next.</p>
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
                <button onClick={() => setEditingAccountId(account.account_id)}>
                  Edit
                </button>

                <button onClick={() => handleDeleteAccount(account)}>
                  Delete
                </button>
              </>
            )}
          </article>
        ))}
      </section>

      <CategoryForm onCategoryAdded={refreshCategories} />

      <section>
        <h2>My Categories</h2>

        {categoriesLoading && <p>Loading categories...</p>}

        {!categoriesLoading && categories.length === 0 && (
          <p>No categories yet. Add your first category above.</p>
        )}

        {!categoriesLoading && categories.length > 0 && (
          <>
            <h3>Income</h3>
            {categories
              .filter((category) => category.type === 'income')
              .map((category) => (
                <article key={category.id}>
                  {editingCategoryId === category.id ? (
                    <EditCategoryForm
                      category={category}
                      onCategoryUpdated={() => {
                        setEditingCategoryId(null)
                        refreshCategories()
                      }}
                      onCancel={() => setEditingCategoryId(null)}
                    />
                  ) : (
                    <>
                      <h4>{category.name}</h4>

                      <button
                        onClick={() => setEditingCategoryId(category.id)}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDeleteCategory(category)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </article>
              ))}

            <h3>Expenses</h3>
            {categories
              .filter((category) => category.type === 'expense')
              .map((category) => (
                <article key={category.id}>
                  {editingCategoryId === category.id ? (
                    <EditCategoryForm
                      category={category}
                      onCategoryUpdated={() => {
                        setEditingCategoryId(null)
                        refreshCategories()
                      }}
                      onCancel={() => setEditingCategoryId(null)}
                    />
                  ) : (
                    <>
                      <h4>{category.name}</h4>

                      <button
                        onClick={() => setEditingCategoryId(category.id)}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDeleteCategory(category)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </article>
              ))}
          </>
        )}
      </section>

      <section>
        <h2>Recent Transactions</h2>
        <p>Your latest income and expenses will appear here.</p>
      </section>
    </main>
  )
}

export default Dashboard