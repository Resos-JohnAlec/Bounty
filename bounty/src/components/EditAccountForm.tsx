import { useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Account } from '../types/account'

type EditAccountFormProps = {
  account: Account
  onAccountUpdated: () => void
  onCancel: () => void
}

function EditAccountForm({
  account,
  onAccountUpdated,
  onCancel,
}: EditAccountFormProps) {
  const [name, setName] = useState(account.name)
  const [accountType, setAccountType] = useState(account.account_type)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    if (!name.trim()) {
      setMessage('Account name cannot be empty.')
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from('accounts')
      .update({
        name: name.trim(),
        account_type: accountType,
      })
      .eq('id', account.account_id)

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    onAccountUpdated()
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Edit {account.name}</h3>

      <div>
        <label htmlFor={`edit-name-${account.account_id}`}>
          Account name
        </label>
        <input
          id={`edit-name-${account.account_id}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          required
        />
      </div>

      <div>
        <label htmlFor={`edit-type-${account.account_id}`}>
          Account type
        </label>
        <select
          id={`edit-type-${account.account_id}`}
          value={accountType}
          onChange={(e) => setAccountType(
            e.target.value as Account['account_type']
          )}
        >
          <option value="cash">Cash</option>
          <option value="ewallet">E-wallet</option>
          <option value="bank">Bank</option>
          <option value="other">Other</option>
        </select>
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
      <button type="button" onClick={onCancel} disabled={loading}>
        Cancel
      </button>

      {message && <p role="alert">{message}</p>}
    </form>
  )
}

export default EditAccountForm