
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'

import type { Category } from '../types/category'

import CategoryForm from '../components/CategoryForm'
import EditCategoryForm from '../components/EditCategoryForm'

function Categories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)

  async function refreshCategories() {
    setLoading(true)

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

    setLoading(false)
  }

  useEffect(() => {
    refreshCategories()
  }, [])

  async function handleDeleteCategory(category: Category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    )

    if (!confirmed) return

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

  function renderCategoryList(type: 'income' | 'expense') {
    const filteredCategories = categories.filter(
      (category) => category.type === type
    )

    if (filteredCategories.length === 0) {
      return <p>No {type} categories yet.</p>
    }

    return filteredCategories.map((category) => (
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
            <h3>{category.name}</h3>

            <button
              type="button"
              onClick={() => setEditingCategoryId(category.id)}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => handleDeleteCategory(category)}
            >
              Delete
            </button>
          </>
        )}
      </article>
    ))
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
        <h2>Categories</h2>
        <p>Organize your income and expenses.</p>
      </section>

      <CategoryForm onCategoryAdded={refreshCategories} />

      <section>
        <h2>Income Categories</h2>
        {loading ? <p>Loading categories...</p> : renderCategoryList('income')}
      </section>

      <section>
        <h2>Expense Categories</h2>
        {loading ? <p>Loading categories...</p> : renderCategoryList('expense')}
      </section>
    </main>
  )
}

export default Categories
