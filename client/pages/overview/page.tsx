"use client"

import { useEffect } from "react"
import { useAppStore } from "@/store"
import { getSocket } from "@/lib/socket"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { DollarSign, TrendingUp, Package, CalendarDays } from "lucide-react"

export default function OverviewPage() {
  const { state, dispatch, requestOverview } = useAppStore()
  const { overview, overviewLoading } = state

  useEffect(() => {
    if (overview) return
    requestOverview()

    const socket = getSocket()
    const handler = (data: typeof overview) => {
      if (data) dispatch({ type: "SET_OVERVIEW", data })
    }
    socket.on("server:overview_data", handler)
    return () => {
      socket.off("server:overview_data", handler)
    }
  }, [overview, requestOverview, dispatch])

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)

  const fmtNum = (n: number) =>
    new Intl.NumberFormat("en-US").format(n)

  const metrics = [
    { title: "Total Revenue", value: overview ? fmt(overview.totalRevenue) : null, icon: DollarSign },
    { title: "Total Profit", value: overview ? fmt(overview.totalProfit) : null, icon: TrendingUp },
    { title: "Units Sold", value: overview ? fmtNum(overview.totalUnits) : null, icon: Package },
    { title: "Weeks of Data", value: overview ? String(overview.weeksOfData) : null, icon: CalendarDays },
  ]

  return (
    <div className="flex flex-col w-full space-y-6 p-4 pt-0 min-h-0 flex-1">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
      </div>

      {/* Metric cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{m.title}</CardTitle>
              <m.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {overviewLoading || !m.value ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <div className="text-2xl font-bold">{m.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Profit margin badge */}
      {overview && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Profit Margin</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{overview.profitMarginPct}%</div>
          </CardContent>
        </Card>
      )}

      {/* Weekly trend chart */}
      <Card className="flex-1 min-h-[350px]">
        <CardHeader>
          <CardTitle>Weekly Revenue &amp; Profit</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          {overviewLoading || !overview ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.weeklyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v: string) => {
                    const d = new Date(v)
                    return `${d.getMonth() + 1}/${d.getDate()}`
                  }}
                  className="text-xs"
                />
                <YAxis
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                  className="text-xs"
                />
                <Tooltip
                  formatter={(value: number) => fmt(value)}
                  labelFormatter={(label: string) => {
                    const d = new Date(label)
                    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                  }}
                  contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }}
                />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
