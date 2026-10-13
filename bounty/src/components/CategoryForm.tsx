import { useState } from 'react'
import { supabase } from '../lib/supabase'

type CategoryFormProps = {
  onCategoryAdded: () => void
}

function CategoryForm({ onCategoryAdded }: CategoryFormProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    const trimmedName = name.trim()

    if (!trimmedName) {
      setMessage('Category name cannot be empty.')
      return
    }

    setLoading(true)

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Please sign in again.')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('categories').insert({
      user_id: user.id,
      name: trimmedName,
      type,
    })

    setLoading(false)

    if (error) {
      if (error.code === '23505') {
        setMessage('You already have a category with this name and type.')
      } else {
        setMessage(error.message)
      }
      return
    }

    setName('')
    setType('expense')
    setMessage('Category created successfully!')
    onCategoryAdded()
  }

  return (
    <section>
      <h2>Add Category</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="categoryName">Category name</label>
          <input
            id="categoryName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            placeholder="e.g. Food, Salary, Transportation"
            required
          />
        </div>

        <div>
          <label htmlFor="categoryType">Category type</label>
          <select
            id="categoryType"
            value={type}
            onChange={(e) =>
              setType(e.target.value as 'income' | 'expense')
            }
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating category...' : 'Add Category'}
        </button>

        {message && <p role="status">{message}</p>}
      </form>
    </section>
  )
}

export default CategoryForm