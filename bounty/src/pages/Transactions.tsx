
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import type { Transaction } from '../types/transaction'
import type { Account } from '../types/account'
import type { Category } from '../types/category'

type TransactionRow = Transaction & {
  accounts: { name: string } | null
  categories: { name: string } | null
}

function Transactions() {
  const [transactions, setTransactions] = useState<TransactionRow[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [typeFilter, setTypeFilter] = useState('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  async function loadTransactions() {
    setLoading(true)
    setError('')

    const [transactionsResult, accountsResult, categoriesResult] =
      await Promise.all([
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
          .order('created_at', { ascending: false }),

        supabase
          .from('accounts')
          .select('*')
          .order('name'),

        supabase
          .from('categories')
          .select('*')
          .order('name'),
      ])

    const firstError =
      transactionsResult.error ||
      accountsResult.error ||
      categoriesResult.error

    if (firstError) {
      setError(firstError.message)
      setTransactions([])
    } else {
      setTransactions(
        (transactionsResult.data ?? []) as unknown as TransactionRow[]
      )
      setAccounts((accountsResult.data ?? []) as Account[])
      setCategories((categoriesResult.data ?? []) as Category[])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadTransactions()
  }, [])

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

  const filteredTransactions = transactions.filter((transaction) => {
    if (typeFilter !== 'all' && transaction.type !== typeFilter) {
      return false
    }

    if (
      accountFilter !== 'all' &&
      transaction.account_id !== accountFilter
    ) {
      return false
    }

    if (
      categoryFilter !== 'all' &&
      transaction.category_id !== categoryFilter
    ) {
      return false
    }

    const transactionDate = transaction.transaction_date.split('T')[0]

    if (startDate && transactionDate < startDate) {
      return false
    }

    if (endDate && transactionDate > endDate) {
      return false
    }

    return true
  })

  function resetFilters() {
    setTypeFilter('all')
    setAccountFilter('all')
    setCategoryFilter('all')
    setStartDate('')
    setEndDate('')
  }

  return (
    <div className="transactions-page">
      <section className="transactions-heading">
        <h1>Transaction History</h1>
        <p>View and filter your recorded income and expenses.</p>
      </section>

      <section className="transaction-filters">
        <h2>Filters</h2>

        <div className="transaction-filter-grid">
          <label>
            Transaction Type
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          <label>
            Account
            <select
              value={accountFilter}
              onChange={(event) => setAccountFilter(event.target.value)}
            >
              <option value="all">All Accounts</option>
              {accounts.map((account) => (
                <option key={account.account_id} value={account.account_id}>
                  {account.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Category
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.type})
                </option>
              ))}
            </select>
          </label>

          <label>
            Start Date
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label>
            End Date
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
        </div>

        <button type="button" className="reset-filters" onClick={resetFilters}>
          Clear Filters
        </button>
      </section>

      <section className="transactions-list">
        <h2>Transactions ({filteredTransactions.length})</h2>

        {loading ? (
          <p>Loading transactions...</p>
        ) : error ? (
          <p role="alert">Unable to load transactions: {error}</p>
        ) : filteredTransactions.length === 0 ? (
          <p>No transactions match your filters.</p>
        ) : (
          <div className="transaction-table-wrapper">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.transaction_date)}</td>
                    <td>{transaction.description || '—'}</td>
                    <td>{transaction.categories?.name ?? 'Unknown'}</td>
                    <td>{transaction.accounts?.name ?? 'Unknown'}</td>
                    <td>
                      <span
                        className={`transaction-type ${transaction.type}`}
                      >
                        {transaction.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td className={`transaction-amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(Number(transaction.amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default Transactions
