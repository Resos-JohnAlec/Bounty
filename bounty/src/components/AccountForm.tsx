import { useState } from 'react'
import { supabase } from '../lib/supabase'

type AccountFormProps = {
  onAccountAdded: () => void
}

function AccountForm({ onAccountAdded }: AccountFormProps) {
  const [name, setName] = useState('')
  const [accountType, setAccountType] = useState('cash')
  const [openingBalance, setOpeningBalance] = useState('0')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    const balance = Number(openingBalance)

    if (!Number.isFinite(balance) || balance < 0) {
      setMessage('Opening balance cannot be negative.')
      return
    }

    setLoading(true)

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Unable to identify your account. Please sign in again.')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('accounts').insert({
      user_id: user.id,
      name: name.trim(),
      account_type: accountType,
      opening_balance: balance,
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setName('')
    setAccountType('cash')
    setOpeningBalance('0')
    setMessage('Account created successfully!')
    onAccountAdded()
  }

  return (
    <section>
      <h2>Add Account</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="accountName">Account name</label>
          <input
            id="accountName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            required
          />
        </div>

        <div>
          <label htmlFor="accountType">Account type</label>
          <select
            id="accountType"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
          >
            <option value="cash">Cash</option>
            <option value="ewallet">E-wallet</option>
            <option value="bank">Bank</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="openingBalance">Opening balance (₱)</label>
          <input
            id="openingBalance"
            type="number"
            min="0"
            step="0.01"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Add Account'}
        </button>

        {message && <p role="status">{message}</p>}
      </form>
    </section>
  )
}

export default AccountForm