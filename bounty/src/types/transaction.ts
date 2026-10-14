export type Transaction = {
    id: string
    user_id: string
    account_id: string
    category_id: string
    type: 'income' | 'expense'
    amount: number
    description: string | null
    transaction_date: string
    created_at: string
}