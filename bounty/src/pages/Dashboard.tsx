
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import type { Account } from '../types/account'
import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'
import TransactionForm from '../components/TransactionForm'
import { Link } from 'react-router'

type TransactionRow = Transaction & {
  accounts: { name: string } | null
  categories: { name: string } | null
}

function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [transactions, setTransactions] = useState<TransactionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false)
  const [transactionType, setTransactionType] = useState<
    'income' | 'expense'
  >('expense')

  async function refreshDashboard() {
    setLoading(true)
    setError('')

    const [accountsResult, categoriesResult, transactionsResult] =
      await Promise.all([
        supabase
          .from('account_balances')
          .select('*')
          .order('name'),

        supabase
          .from('categories')
          .select('*')
          .order('name'),

        supabase
          .from('transactions')
          .select(`
            id,
            user_id,
            account_id,
            category_id,
            type,
            amount,
            description,
            transaction_date,
            created_at,
            accounts ( name ),
            categories ( name )
          `)
          .order('transaction_date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(5),
      ])

    if (
      accountsResult.error ||
      categoriesResult.error ||
      transactionsResult.error
    ) {
      setError(
        accountsResult.error?.message ||
          categoriesResult.error?.message ||
          transactionsResult.error?.message ||
          'Unable to load dashboard.'
      )
    } else {
      setAccounts((accountsResult.data ?? []) as Account[])
      setCategories((categoriesResult.data ?? []) as Category[])
      setTransactions(
        (transactionsResult.data ?? []) as unknown as TransactionRow[]
      )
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
    return Number(amount).toLocaleString('en-PH', {
      style: 'currency',
      currency: 'PHP',
    })
  }

  function formatDate(date: string) {
    const dateOnly = date.split('T')[0]
    const [year, month, day] = dateOnly.split('-').map(Number)

    return new Date(year, month - 1, day).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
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
                  <article className="dashboard-item" key={account.account_id}>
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
            <div className="recent-transactions-header">
              <h2>Recent Transactions</h2>
              <Link to="/transactions">View all</Link>
            </div>

            {transactions.length === 0 ? (
              <p>No transactions yet. Add income or an expense to get started.</p>
            ) : (
              <div className="recent-transactions-list">
                {transactions.map((transaction) => (
                  <article
                    className="recent-transaction-item"
                    key={transaction.id}
                  >
                    <div>
                      <h3>
                        {transaction.description ||
                          transaction.categories?.name ||
                          'Transaction'}
                      </h3>
                      <p>
                        {formatDate(transaction.transaction_date)}
                        {' · '}
                        {transaction.accounts?.name ?? 'Unknown account'}
                      </p>
                    </div>

                    <p className={`transaction-amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(Number(transaction.amount))}
                    </p>
                  </article>
                ))}
              </div>
            )}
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
