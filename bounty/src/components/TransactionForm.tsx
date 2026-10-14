
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Account } from '../types/account'
import type { Category } from '../types/category'

type TransactionFormProps = {
  initialType: 'income' | 'expense'
  onTransactionAdded: () => void
  onClose: () => void
}

function TransactionForm({
  initialType,
  onTransactionAdded,
  onClose,
}: TransactionFormProps) {
  const { session } = useAuth()

  const [accounts, setAccounts] = useState<Account[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [type, setType] = useState<'income' | 'expense'>(initialType)
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [transactionDate, setTransactionDate] = useState(
    new Date().toLocaleDateString('en-CA')
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadFormData() {
      const [accountResult, categoryResult] = await Promise.all([
        supabase
          .from('account_balances')
          .select('*')
          .order('name'),
        supabase
          .from('categories')
          .select('*')
          .order('name'),
      ])

      if (accountResult.error || categoryResult.error) {
        setError('Failed to load accounts or categories.')
      } else {
        setAccounts(accountResult.data ?? [])
        setCategories(categoryResult.data ?? [])
      }

      setLoading(false)
    }

    loadFormData()
  }, [])

  const filteredCategories = categories.filter(
    (category) => category.type === type
  )

  useEffect(() => {
    if (!filteredCategories.some((category) => category.id === categoryId)) {
      setCategoryId('')
    }
  }, [type, categories, categoryId, filteredCategories])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!session?.user.id) {
      setError('You must be signed in.')
      return
    }

    const parsedAmount = Number(amount)

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than zero.')
      return
    }

    if (!accountId || !categoryId) {
      setError('Please select an account and category.')
      return
    }

    setSaving(true)

    const { error: insertError } = await supabase
      .from('transactions')
      .insert({
        user_id: session.user.id,
        account_id: accountId,
        category_id: categoryId,
        type,
        amount: parsedAmount,
        description: description.trim() || null,
        transaction_date: new Date(
          `${transactionDate}T12:00:00`
        ).toISOString(),
      })

    setSaving(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    setAmount('')
    setAccountId('')
    setCategoryId('')
    setDescription('')
    setTransactionDate(new Date().toLocaleDateString('en-CA'))

    onTransactionAdded()
    onClose()
  }

  if (loading) {
    return (
      <div className="modal-overlay">
        <section className="transaction-modal">
          <p>Loading transaction form...</p>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="modal-overlay">
      <section
        className="transaction-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-modal-title"
      >
        <div className="modal-header">
          <h2 id="transaction-modal-title">Add Transaction</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="transaction-type">Transaction Type</label>
          <select
            id="transaction-type"
            value={type}
            onChange={(event) =>
              setType(event.target.value as 'income' | 'expense')
            }
            disabled={saving}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <label htmlFor="transaction-amount">Amount (₱)</label>
          <input
            id="transaction-amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Enter amount"
            required
            disabled={saving}
          />

          <label htmlFor="transaction-account">Account</label>
          <select
            id="transaction-account"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            required
            disabled={saving}
          >
            <option value="">Select an account</option>
            {accounts.map((account) => (
              <option key={account.account_id} value={account.account_id}>
                {account.name}
              </option>
            ))}
          </select>

          <label htmlFor="transaction-category">Category</label>
          <select
            id="transaction-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
            disabled={saving}
          >
            <option value="">Select a category</option>
            {filteredCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label htmlFor="transaction-description">
            Description (Optional)
          </label>
          <input
            id="transaction-description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="e.g. Lunch, allowance"
            disabled={saving}
          />

          <label htmlFor="transaction-date">Transaction Date</label>
          <input
            id="transaction-date"
            type="date"
            value={transactionDate}
            onChange={(event) => setTransactionDate(event.target.value)}
            required
            disabled={saving}
          />

          {error && <p role="alert">{error}</p>}

          {accounts.length === 0 && (
            <p>Create an account before adding a transaction.</p>
          )}

          {filteredCategories.length === 0 && (
            <p>Create a {type} category before adding this transaction.</p>
          )}

          <div className="transaction-form-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                accounts.length === 0 ||
                filteredCategories.length === 0
              }
            >
              {saving ? 'Saving...' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default TransactionForm
