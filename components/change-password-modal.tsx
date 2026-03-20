"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ChangePasswordModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentName: string
  onChangePassword: (name: string, newPassword: string) => Promise<{ success: boolean; error?: string }>
}

export function ChangePasswordModal({
  open,
  onOpenChange,
  currentName,
  onChangePassword,
}: ChangePasswordModalProps) {
  const [name, setName] = useState(currentName)
  const [newPassword, setNewPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setName(currentName)
      setNewPassword("")
      setError("")
      setLoading(false)
    }
  }, [open, currentName])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const result = await onChangePassword(name, newPassword)
      if (!result.success) {
        setError(result.error || "Нууц үгээ солиход алдаа гарлаа")
        return
      }

      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Нууц үг солих</DialogTitle>
          <DialogDescription>Нэрээ оруулаад шинэ нууц үгээ тохируулна уу.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Нэр</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Таны нэр"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">Шинэ нууц үг</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value)
                setError("")
              }}
              placeholder="Нууц үг"
              required
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Болих
            </Button>
            <Button type="submit" disabled={loading || !newPassword}>
              {loading ? "Солигдож байна..." : "Хадгалах"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

