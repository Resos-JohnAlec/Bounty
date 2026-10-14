import { useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Category } from '../types/category'

type EditCategoryFormProps = {
  category: Category
  onCategoryUpdated: () => void
  onCancel: () => void
}

function EditCategoryForm({
  category,
  onCategoryUpdated,
  onCancel,
}: EditCategoryFormProps) {
  const [name, setName] = useState(category.name)
  const [type, setType] = useState<'income' | 'expense'>(category.type)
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

    const { error } = await supabase
      .from('categories')
      .update({
        name: trimmedName,
        type,
      })
      .eq('id', category.id)

    setLoading(false)

    if (error) {
      if (error.code === '23505') {
        setMessage('A category with this name and type already exists.')
      } else {
        setMessage(error.message)
      }
      return
    }

    onCategoryUpdated()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor={`edit-category-name-${category.id}`}>
          Category name
        </label>
        <input
          id={`edit-category-name-${category.id}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          required
        />
      </div>

      <div>
        <label htmlFor={`edit-category-type-${category.id}`}>
          Category type
        </label>
        <select
          id={`edit-category-type-${category.id}`}
          value={type}
          onChange={(e) =>
            setType(e.target.value as 'income' | 'expense')
          }
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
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

export default EditCategoryForm