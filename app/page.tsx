"use client"

import { useState, useEffect, useCallback } from "react"
import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"
import { Dashboard } from "@/components/dashboard"
import { AuthScreen } from "@/components/auth-screen"
import { Spinner } from "@/components/ui/spinner"
import type { User, Loan } from "@/lib/types"

const supabase = createClient()

async function fetchUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("id, name, created_at")
    .order("created_at", { ascending: true })

  if (error) throw error
  return data || []
}

async function fetchLoans(): Promise<Loan[]> {
  const { data, error } = await supabase
    .from("loans")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [authChecked, setAuthChecked] = useState(false)

  // Check for saved user on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem("currentUser")
      }
    }
    setAuthChecked(true)
  }, [])

  const {
    data: users = [],
    error: usersError,
    isLoading: usersLoading,
    mutate: mutateUsers,
  } = useSWR("users", fetchUsers, {
    refreshInterval: 5000,
  })

  const {
    data: loans = [],
    error: loansError,
    isLoading: loansLoading,
    mutate: mutateLoans,
  } = useSWR("loans", fetchLoans, {
    refreshInterval: 5000,
  })

  const isLoading = usersLoading || loansLoading
  const error = usersError || loansError

  const handleRefresh = useCallback(() => {
    mutateUsers()
    mutateLoans()
  }, [mutateUsers, mutateLoans])

  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user)
    mutateUsers()
  }, [mutateUsers])

  const handleLogout = useCallback(() => {
    localStorage.removeItem("currentUser")
    setCurrentUser(null)
  }, [])

  const handleAddLoan = useCallback(
    async (borrowerId: string, lenderId: string, amount: number, note?: string) => {
      const { error } = await supabase.from("loans").insert([
        {
          borrower_id: borrowerId,
          lender_id: lenderId,
          amount,
          note: note || null,
        },
      ])

      if (error) {
        console.error("Error adding loan:", error)
        return
      }

      mutateLoans()
    },
    [mutateLoans]
  )

  const hashPassword = async (password: string): Promise<string> => {
    const encoder = new TextEncoder()
    const data = encoder.encode(password)
    const hashBuffer = await crypto.subtle.digest("SHA-256", data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
  }

  const handleChangePassword = useCallback(
    async (name: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser) return { success: false, error: "Нэвтрээгүй байна" }

      // Minimal protection: only allow changing password for the logged-in user.
      if (name !== currentUser.name) {
        return { success: false, error: "Зөвхөн өөрийнхөө нэрээр солих боломжтой" }
      }

      const passwordHash = await hashPassword(newPassword)

      const { error } = await supabase
        .from("users")
        .update({ password_hash: passwordHash })
        .eq("id", currentUser.id)

      if (error) return { success: false, error: error.message }

      mutateUsers()
      return { success: true }
    },
    [currentUser, mutateUsers]
  )

  const handleDeleteLoan = useCallback(
    async (id: string, password: string): Promise<boolean> => {
      if (!currentUser) return false

      // Verify password
      const passwordHash = await hashPassword(password)
      const { data: user } = await supabase
        .from("users")
        .select("password_hash")
        .eq("id", currentUser.id)
        .single()

      if (!user || user.password_hash !== passwordHash) {
        return false
      }

      // Delete the loan
      const { error } = await supabase.from("loans").delete().eq("id", id)

      if (error) {
        console.error("Error deleting loan:", error)
        return false
      }

      mutateLoans()
      return true
    },
    [mutateLoans, currentUser]
  )

  // Setup realtime subscription
  useEffect(() => {
    const usersChannel = supabase
      .channel("users-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        () => {
          mutateUsers()
        }
      )
      .subscribe()

    const loansChannel = supabase
      .channel("loans-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "loans" },
        () => {
          mutateLoans()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(usersChannel)
      supabase.removeChannel(loansChannel)
    }
  }, [mutateUsers, mutateLoans])

  // Show loading while checking auth
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    )
  }

  // Show auth screen if not logged in
  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />
  }

  if (isLoading && users.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Spinner className="h-8 w-8 text-primary mx-auto" />
          <p className="text-muted-foreground">Ачаалж байна...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 p-4">
          <p className="text-destructive font-medium">Алдаа гарлаа</p>
          <p className="text-muted-foreground text-sm">{error.message}</p>
          <button
            onClick={handleRefresh}
            className="text-primary underline text-sm"
          >
            Дахин оролдох
          </button>
        </div>
      </div>
    )
  }

  return (
    <Dashboard
      currentUser={currentUser}
      users={users}
      loans={loans}
      onAddLoan={handleAddLoan}
      onDeleteLoan={handleDeleteLoan}
      onChangePassword={handleChangePassword}
      onRefresh={handleRefresh}
      onLogout={handleLogout}
      isLoading={isLoading}
    />
  )
}
