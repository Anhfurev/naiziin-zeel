"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowUpRight, ArrowDownLeft } from "lucide-react"
import type { User } from "@/lib/types"

interface AddLoanModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  users: User[]
  currentUserId: string
  onAddLoan: (borrowerId: string, lenderId: string, amount: number, note?: string) => void
}

export function AddLoanModal({
  open,
  onOpenChange,
  users,
  currentUserId,
  onAddLoan,
}: AddLoanModalProps) {
  const [type, setType] = useState<"giving" | "borrowing" | "">("")
  const [otherId, setOtherId] = useState("")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!type) {
      setError("Мөнгө өгч байгаа эсвэл авч байгаагаа сонгоно уу")
      return
    }

    if (!otherId) {
      setError("Хэнтэй гүйлгээ хийж байгаагаа сонгоно уу")
      return
    }

    const amountNum = parseFloat(amount)
    if (isNaN(amountNum) || amountNum <= 0) {
      setError("Зөв мөнгөн дүн оруулна уу")
      return
    }

    // If giving money, current user is lender, other is borrower
    // If borrowing money, current user is borrower, other is lender
    if (type === "giving") {
      onAddLoan(otherId, currentUserId, amountNum, note || undefined)
    } else {
      onAddLoan(currentUserId, otherId, amountNum, note || undefined)
    }

    resetForm()
    onOpenChange(false)
  }

  const resetForm = () => {
    setType("")
    setOtherId("")
    setAmount("")
    setNote("")
    setError("")
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) resetForm()
      onOpenChange(isOpen)
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Зээл нэмэх</DialogTitle>
          <DialogDescription>
            Та мөнгө өгч байна уу эсвэл авч байна уу?
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType("giving")}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                type === "giving"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <ArrowUpRight className="h-8 w-8 mb-2" />
              <span className="font-medium">Мөнгө өгөх</span>
              <span className="text-xs text-muted-foreground mt-1">Би зээлж өгч байна</span>
            </button>
            <button
              type="button"
              onClick={() => setType("borrowing")}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                type === "borrowing"
                  ? "border-destructive bg-destructive/10 text-destructive"
                  : "border-border hover:border-destructive/50"
              }`}
            >
              <ArrowDownLeft className="h-8 w-8 mb-2" />
              <span className="font-medium">Мөнгө авах</span>
              <span className="text-xs text-muted-foreground mt-1">Би зээлж авч байна</span>
            </button>
          </div>

          {/* Other Person Selection */}
          <div className="space-y-2">
            <Label htmlFor="other">
              {type === "giving" ? "Хэнд өгөх вэ?" : type === "borrowing" ? "Хэнээс авах вэ?" : "Хэнтэй?"}
            </Label>
            <Select value={otherId} onValueChange={setOtherId}>
              <SelectTrigger id="other">
                <SelectValue placeholder="Найзаа сонгоно уу" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Мөнгөн дүн (₮)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              className="text-lg"
            />
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note">Тэмдэглэл (заавал биш)</Label>
            <Input
              id="note"
              type="text"
              placeholder="Жишээ: Хоолны мөнгө"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Болих
            </Button>
            <Button type="submit">Хадгалах</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
