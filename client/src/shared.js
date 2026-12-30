export const CATEGORIES = {
  income: ['Salary', 'Allowance', 'Freelance', 'Other'],
  expense: ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Education', 'Other'],
}
export const METHODS = ['Cash', 'UPI', 'Card', 'Bank transfer']

export const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)

// Today's date in the user's own timezone, as YYYY-MM-DD
export const today = () => new Date().toLocaleDateString('en-CA')

export const inputClass = 'rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-violet-500'
export const cardClass = 'rounded-2xl border border-slate-800 bg-slate-900 p-4'
