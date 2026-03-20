"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ArrowRight, Trash2, Lock } from "lucide-react"
import type { Loan, User } from "@/lib/types"

interface TransactionListProps {
  loans: Loan[]
  users: User[]
  currentUserId: string
  onDeleteLoan: (id: string, password: string) => Promise<boolean>
}

export function TransactionList({ loans, users, currentUserId, onDeleteLoan }: TransactionListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [loanToDelete, setLoanToDelete] = useState<Loan | null>(null)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)

  const getUserName = (id: string) => {
    return users.find((u) => u.id === id)?.name || "Устгагдсан"
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("mn-MN").format(amount) + "₮"
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("mn-MN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleDeleteClick = (loan: Loan) => {
    // Only the lender (person who gave money) can delete
    if (loan.lender_id !== currentUserId) {
      return
    }
    setDeleteId(loan.id)
    setLoanToDelete(loan)
    setPassword("")
    setError("")
  }

  const handleConfirmDelete = async () => {
    if (!deleteId || !password) {
      setError("Нууц үг оруулна уу")
      return
    }

    setIsDeleting(true)
    const success = await onDeleteLoan(deleteId, password)
    setIsDeleting(false)

    if (success) {
      setDeleteId(null)
      setLoanToDelete(null)
      setPassword("")
      setError("")
    } else {
      setError("Нууц үг буруу байна")
    }
  }

  if (loans.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          Танд одоогоор зээл байхгүй байна
        </CardContent>
      </Card>
    )
  }

  const sortedLoans = [...loans].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Таны зээлүүд</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {sortedLoans.map((loan) => {
            const isLender = loan.lender_id === currentUserId
            const isBorrower = loan.borrower_id === currentUserId
            
            return (
              <div
                key={loan.id}
                className={`flex items-center justify-between rounded-lg p-3 ${
                  isLender ? "bg-success/10 border border-success/20" : "bg-destructive/10 border border-destructive/20"
                }`}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-sm">
                    {isLender ? (
                      <>
                        <span className="font-medium text-foreground">Та</span>
                        <ArrowRight className="h-4 w-4 text-success" />
                        <span className="font-medium text-foreground">
                          {getUserName(loan.borrower_id)}
                        </span>
                        <span className="text-xs text-success">(өгсөн)</span>
                      </>
                    ) : (
                      <>
                        <span className="font-medium text-foreground">
                          {getUserName(loan.lender_id)}
                        </span>
                        <ArrowRight className="h-4 w-4 text-destructive" />
                        <span className="font-medium text-foreground">Та</span>
                        <span className="text-xs text-destructive">(авсан)</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${isLender ? "text-success" : "text-destructive"}`}>
                      {isLender ? "+" : "-"}{formatAmount(loan.amount)}
                    </span>
                    {loan.note && (
                      <span className="text-xs text-muted-foreground">
                        • {loan.note}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(loan.created_at)}
                  </span>
                </div>
                {isLender && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(loan)}
                    className="text-muted-foreground hover:text-destructive"
                    title="Устгах (зөвхөн мөнгө өгсөн хүн)"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                {isBorrower && !isLender && (
                  <div className="text-muted-foreground" title="Зөвхөн мөнгө өгсөн хүн устгах боломжтой">
                    <Lock className="h-4 w-4" />
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => {
        if (!open) {
          setDeleteId(null)
          setLoanToDelete(null)
          setPassword("")
          setError("")
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Устгахдаа итгэлтэй байна уу?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                {loanToDelete && (
                  <div className="mb-4">
                    <span className="font-medium">Та</span>
                    {" → "}
                    <span className="font-medium">{getUserName(loanToDelete.borrower_id)}</span>
                    {" "}
                    <span className="font-semibold text-primary">{formatAmount(loanToDelete.amount)}</span>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="delete-password">Нууц үгээ оруулна уу</Label>
                  <Input
                    id="delete-password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setError("")
                    }}
                    placeholder="Нууц үг"
                  />
                  {error && <p className="text-sm text-destructive">{error}</p>}
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Болих</AlertDialogCancel>
            <Button
              onClick={handleConfirmDelete}
              disabled={isDeleting || !password}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Устгаж байна..." : "Устгах"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
