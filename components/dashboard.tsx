"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Plus, RefreshCw, LogOut, KeyRound } from "lucide-react"
import { MemberCard } from "@/components/member-card"
import { AddLoanModal } from "@/components/add-loan-modal"
import { TransactionList } from "@/components/transaction-list"
import { ChangePasswordModal } from "@/components/change-password-modal"
import type { User, Loan, Balance } from "@/lib/types"

interface DashboardProps {
  currentUser: User
  users: User[]
  loans: Loan[]
  onAddLoan: (borrowerId: string, lenderId: string, amount: number, note?: string) => void
  onDeleteLoan: (id: string, password: string) => Promise<boolean>
  onChangePassword: (name: string, newPassword: string) => Promise<{ success: boolean; error?: string }>
  onRefresh: () => void
  onLogout: () => void
  isLoading: boolean
}

export function Dashboard({
  currentUser,
  users,
  loans,
  onAddLoan,
  onDeleteLoan,
  onChangePassword,
  onRefresh,
  onLogout,
  isLoading,
}: DashboardProps) {
  const [loanModalOpen, setLoanModalOpen] = useState(false)
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)

  // Filter loans - only show loans where current user is involved
  const myLoans = useMemo(() => {
    return loans.filter(
      (loan) => loan.borrower_id === currentUser.id || loan.lender_id === currentUser.id
    )
  }, [loans, currentUser.id])

  // Calculate balances only for people the current user has loans with
  const balances = useMemo(() => {
    const balanceMap = new Map<string, Balance>()

    // Get all users the current user has loans with
    const relevantUserIds = new Set<string>()
    myLoans.forEach((loan) => {
      if (loan.borrower_id !== currentUser.id) relevantUserIds.add(loan.borrower_id)
      if (loan.lender_id !== currentUser.id) relevantUserIds.add(loan.lender_id)
    })

    // Initialize balances only for relevant users
    users.forEach((user) => {
      if (user.id === currentUser.id || relevantUserIds.has(user.id)) {
        balanceMap.set(user.id, {
          userId: user.id,
          userName: user.name,
          totalOwed: 0,
          totalLent: 0,
          netBalance: 0,
        })
      }
    })

    // Calculate from current user's perspective
    myLoans.forEach((loan) => {
      if (loan.lender_id === currentUser.id) {
        // Current user lent money
        const currentUserBalance = balanceMap.get(currentUser.id)
        const borrowerBalance = balanceMap.get(loan.borrower_id)
        if (currentUserBalance) {
          currentUserBalance.totalLent += loan.amount
          currentUserBalance.netBalance += loan.amount
        }
        if (borrowerBalance) {
          borrowerBalance.totalOwed += loan.amount
          borrowerBalance.netBalance -= loan.amount
        }
      } else if (loan.borrower_id === currentUser.id) {
        // Current user borrowed money
        const currentUserBalance = balanceMap.get(currentUser.id)
        const lenderBalance = balanceMap.get(loan.lender_id)
        if (currentUserBalance) {
          currentUserBalance.totalOwed += loan.amount
          currentUserBalance.netBalance -= loan.amount
        }
        if (lenderBalance) {
          lenderBalance.totalLent += loan.amount
          lenderBalance.netBalance += loan.amount
        }
      }
    })

    return Array.from(balanceMap.values()).sort((a, b) => {
      // Current user first
      if (a.userId === currentUser.id) return -1
      if (b.userId === currentUser.id) return 1
      return a.netBalance - b.netBalance
    })
  }, [users, myLoans, currentUser.id])

  // Other users for adding loans
  const otherUsers = users.filter((u) => u.id !== currentUser.id)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="container mx-auto max-w-lg px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground">Найзуудын Зээл</h1>
              <p className="text-sm text-muted-foreground">
                Сайн байна уу, <span className="font-medium text-primary">{currentUser.name}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setChangePasswordOpen(true)}
                title="Нууц үг солих"
              >
                <KeyRound className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onLogout}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-lg px-4 py-6 pb-24">
        <div className="space-y-6">
          {/* Summary Section */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Таны байдал</h2>
            <div className="space-y-3">
              {balances.length > 0 ? (
                balances.map((balance) => (
                  <MemberCard
                    key={balance.userId}
                    name={balance.userName}
                    netBalance={balance.netBalance}
                    isCurrentUser={balance.userId === currentUser.id}
                  />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Танд одоогоор зээл байхгүй байна.
                </div>
              )}
            </div>
          </section>

          {/* Transactions Section */}
          <section>
            <TransactionList
              loans={myLoans}
              users={users}
              currentUserId={currentUser.id}
              onDeleteLoan={onDeleteLoan}
            />
          </section>
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg"
          onClick={() => setLoanModalOpen(true)}
          disabled={otherUsers.length === 0}
          title="Зээл нэмэх"
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      {/* Modals */}
      <AddLoanModal
        open={loanModalOpen}
        onOpenChange={setLoanModalOpen}
        users={otherUsers}
        currentUserId={currentUser.id}
        onAddLoan={onAddLoan}
      />
      <ChangePasswordModal
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
        currentName={currentUser.name}
        onChangePassword={onChangePassword}
      />
    </div>
  )
}
