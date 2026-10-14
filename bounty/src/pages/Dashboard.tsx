
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import type { Account } from '../types/account'
import type { Category } from '../types/category'
import TransactionForm from '../components/TransactionForm'

function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false)
  const [transactionType, setTransactionType] = useState<
    'income' | 'expense'
  >('expense')

  async function refreshDashboard() {
    setLoading(true)
    setError('')

    const [accountsResult, categoriesResult] = await Promise.all([
      supabase
        .from('account_balances')
        .select('*')
        .order('name'),

      supabase
        .from('categories')
        .select('*')
        .order('name'),
    ])

    if (accountsResult.error) {
      setError(accountsResult.error.message)
    } else if (categoriesResult.error) {
      setError(categoriesResult.error.message)
    } else {
      setAccounts((accountsResult.data ?? []) as Account[])
      setCategories((categoriesResult.data ?? []) as Category[])
    }

    setLoading(false)
  }

  useEffect(() => {
    refreshDashboard()
  }, [])

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.current_balance),
    0
  )

  function openTransactionModal(type: 'income' | 'expense') {
    setTransactionType(type)
    setIsTransactionModalOpen(true)
  }

  function formatCurrency(amount: number) {
    return amount.toLocaleString('en-PH', {
      style: 'currency',
      currency: 'PHP',
    })
  }

  const incomeCategories = categories.filter(
    (category) => category.type === 'income'
  )

  const expenseCategories = categories.filter(
    (category) => category.type === 'expense'
  )

  return (
    <div className="dashboard-page">
      <section className="dashboard-heading">
        <h1>Dashboard</h1>
        <p>Welcome back to Bounty.</p>
      </section>

      {error && <p role="alert">Unable to load dashboard: {error}</p>}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <section className="balance-card">
            <h2>Total Balance</h2>
            <p className="total-balance">
              {formatCurrency(totalBalance)}
            </p>

            <div className="transaction-actions">
              <button
                type="button"
                onClick={() => openTransactionModal('income')}
              >
                Add Income
              </button>

              <button
                type="button"
                onClick={() => openTransactionModal('expense')}
              >
                Add Expense
              </button>
            </div>
          </section>

          <section className="dashboard-section">
            <h2>My Accounts</h2>

            {accounts.length === 0 ? (
              <p>No accounts yet. Add an account from My Accounts.</p>
            ) : (
              <div className="dashboard-list">
                {accounts.map((account) => (
                  <article
                    className="dashboard-item"
                    key={account.account_id}
                  >
                    <h3>{account.name}</h3>
                    <p>{formatCurrency(Number(account.current_balance))}</p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="dashboard-section">
            <h2>Categories</h2>

            <h3>Expense Categories</h3>
            {expenseCategories.length === 0 ? (
              <p>No expense categories yet.</p>
            ) : (
              <div className="dashboard-list">
                {expenseCategories.map((category) => (
                  <article className="dashboard-item" key={category.id}>
                    {category.name}
                  </article>
                ))}
              </div>
            )}

            <h3>Income Categories</h3>
            {incomeCategories.length === 0 ? (
              <p>No income categories yet.</p>
            ) : (
              <div className="dashboard-list">
                {incomeCategories.map((category) => (
                  <article className="dashboard-item" key={category.id}>
                    {category.name}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="recent-transactions">
            <h2>Recent Transactions</h2>
            <p>Your latest income and expenses will appear here.</p>
          </section>
        </>
      )}

      {isTransactionModalOpen && (
        <TransactionForm
          initialType={transactionType}
          onTransactionAdded={refreshDashboard}
          onClose={() => setIsTransactionModalOpen(false)}
        />
      )}
    </div>
  )
}

export default Dashboard
