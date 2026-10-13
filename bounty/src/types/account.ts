export type Account = {
  account_id: string
  user_id: string
  name: string
  account_type: 'cash' | 'ewallet' | 'bank' | 'other'
  opening_balance: number
  current_balance: number
}