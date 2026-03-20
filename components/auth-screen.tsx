"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { User } from "@/lib/types"

interface AuthScreenProps {
  onLogin: (user: User) => void
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const supabase = createClient()

  const hashPassword = async (password: string): Promise<string> => {
    const encoder = new TextEncoder()
    const data = encoder.encode(password)
    const hashBuffer = await crypto.subtle.digest("SHA-256", data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const passwordHash = await hashPassword(password)

      if (isSignUp) {
        // Check if user exists
        const { data: existingUser } = await supabase
          .from("users")
          .select("*")
          .eq("name", name)
          .single()

        if (existingUser) {
          setError("Энэ нэр бүртгэгдсэн байна")
          setLoading(false)
          return
        }

        // Create new user
        const { data: newUser, error: insertError } = await supabase
          .from("users")
          .insert({ name, password_hash: passwordHash })
          .select()
          .single()

        if (insertError) {
          setError("Бүртгэл үүсгэхэд алдаа гарлаа")
          setLoading(false)
          return
        }

        localStorage.setItem("currentUser", JSON.stringify(newUser))
        onLogin(newUser)
      } else {
        // Login
        const { data: user, error: fetchError } = await supabase
          .from("users")
          .select("*")
          .eq("name", name)
          .single()

        if (fetchError || !user) {
          setError("Хэрэглэгч олдсонгүй")
          setLoading(false)
          return
        }

        if (user.password_hash !== passwordHash) {
          setError("Нууц үг буруу байна")
          setLoading(false)
          return
        }

        localStorage.setItem("currentUser", JSON.stringify(user))
        onLogin(user)
      }
    } catch {
      setError("Алдаа гарлаа")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            {isSignUp ? "Бүртгүүлэх" : "Нэвтрэх"}
          </CardTitle>
          <CardDescription>
            {isSignUp ? "Шинэ хаяг үүсгэх" : "Найзуудын зээлийн апп"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Нэр</label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Таны нэр"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Нууц үг</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Нууц үг"
                required
              />
            </div>
            {error && (
              <p className="text-destructive text-sm text-center">{error}</p>
            )}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Түр хүлээнэ үү..." : isSignUp ? "Бүртгүүлэх" : "Нэвтрэх"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsSignUp(!isSignUp)
                setError("")
              }}
              className="w-full"
            >
              {isSignUp ? "Нэвтрэх хуудас руу" : "Шинэ хаяг үүсгэх"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
