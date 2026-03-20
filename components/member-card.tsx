"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TrendingDown, TrendingUp, Minus } from "lucide-react"

interface MemberCardProps {
  name: string
  netBalance: number
  isCurrentUser?: boolean
}

export function MemberCard({ name, netBalance, isCurrentUser }: MemberCardProps) {
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("mn-MN").format(Math.abs(amount)) + "₮"
  }

  const getStatusText = () => {
    if (netBalance > 0) {
      return `${formatAmount(netBalance)} авах`
    } else if (netBalance < 0) {
      return `${formatAmount(netBalance)} өгөх`
    }
    return "0₮"
  }

  const getStatusColor = () => {
    if (netBalance > 0) return "text-success"
    if (netBalance < 0) return "text-destructive"
    return "text-muted-foreground"
  }

  const getIcon = () => {
    if (netBalance > 0) return <TrendingUp className="h-5 w-5 text-success" />
    if (netBalance < 0) return <TrendingDown className="h-5 w-5 text-destructive" />
    return <Minus className="h-5 w-5 text-muted-foreground" />
  }

  return (
    <Card className={isCurrentUser ? "ring-2 ring-primary" : ""}>
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full font-semibold ${
            isCurrentUser ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
          }`}>
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-foreground">
              {name}
              {isCurrentUser && <span className="text-xs text-muted-foreground ml-2">(Та)</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {getIcon()}
          <span className={`font-semibold ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
