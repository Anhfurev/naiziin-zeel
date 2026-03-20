export interface User {
  id: string
  name: string
  created_at: string
}

export interface Loan {
  id: string
  borrower_id: string
  lender_id: string
  amount: number
  note: string | null
  created_at: string
}

export interface LoanWithNames extends Loan {
  borrower_name: string
  lender_name: string
}

export interface Balance {
  userId: string
  userName: string
  totalOwed: number
  totalLent: number
  netBalance: number
}
