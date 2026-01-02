"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet, Activity, Flame, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"
// Import Komponen Grafik
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"

export default function Home() {
  const [name, setName] = useState("User")
  const [balance, setBalance] = useState(0)
  const [pendingTasks, setPendingTasks] = useState(0)
  const [totalStreak, setTotalStreak] = useState(0)
  const [loading, setLoading] = useState(true)
  
  // State Khusus Data Grafik
  const [chartData, setChartData] = useState<{name: string, amount: number, color: string}[]>([])

  const fetchDashboardData = async () => {
    setLoading(true)

    // 1. Profil
    const { data: profile } = await supabase.from('profile').select('name').limit(1).single()
    if (profile) setName(profile.name)

    // 2. Keuangan & Grafik
    const { data: transactions } = await supabase.from('transactions').select('*')
    if (transactions) {
      const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0)
      const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0)
      setBalance(income - expense)

      // Siapkan Data untuk Grafik (Pemasukan vs Pengeluaran)
      setChartData([
        { name: "Pemasukan", amount: income, color: "#22c55e" }, // Hijau
        { name: "Pengeluaran", amount: expense, color: "#ef4444" } // Merah
      ])
    }

    // 3. Tugas
    const { count } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('is_completed', false)
    if (count !== null) setPendingTasks(count)

    // 4. Streak
    const { data: habits } = await supabase.from('habits').select('streak')
    if (habits) {
      const total = habits.reduce((acc, curr) => acc + curr.streak, 0)
      setTotalStreak(total)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(amount)
  }

  // Komponen Tooltip Custom (Biar pas di-hover tulisannya rapi)
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border p-2 rounded shadow-sm text-sm">
          <p className="font-bold">{payload[0].payload.name}</p>
          <p className="text-zinc-500">{formatRupiah(payload[0].value)}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
            {loading ? "Selamat Pagi..." : `Selamat Pagi, ${name}!`}
        </h2>
        <p className="text-zinc-500">Life OS v1.0 • Overview Keuangan & Produktivitas.</p>
      </div>

      {/* BENTO GRID (KARTU ATAS) */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Card 1: Saldo */}
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Saldo</CardTitle>
            <Wallet className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {loading ? <Loader2 className="animate-spin" /> : <div className="text-2xl font-bold">{formatRupiah(balance)}</div>}
          </CardContent>
        </Card>

        {/* Card 2: Tugas */}
        <Card className="border-l-4 border-l-orange-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Tugas Pending</CardTitle>
            <Activity className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            {loading ? <Loader2 className="animate-spin" /> : <div className="text-2xl font-bold">{pendingTasks} Tugas</div>}
            <div className="mt-2"><Badge variant="secondary">Keep Pushing</Badge></div>
          </CardContent>
        </Card>

        {/* Card 3: Streak */}
        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Fire Streak</CardTitle>
            <Flame className="h-4 w-4 text-red-500 fill-red-500" />
          </CardHeader>
          <CardContent>
             {loading ? <Loader2 className="animate-spin" /> : <div className="text-2xl font-bold">{totalStreak} Hari</div>}
          </CardContent>
        </Card>
      </div>
      
      {/* AREA GRAFIK (CHART) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Cashflow Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
                <div className="h-62.5 w-full">
                    {loading ? (
                        <div className="h-full flex items-center justify-center text-zinc-400">Loading Chart...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis 
                                    dataKey="name" 
                                    stroke="#888888" 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                />
                                <YAxis
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) => `Rp${value/1000}k`} 
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
                                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </CardContent>
        </Card>

        {/* KARTU MOTIVASI KECIL DI SEBELAHNYA */}
        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Daily Motivation</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-50 flex flex-col justify-center items-center text-center p-4 border rounded-lg bg-zinc-50 border-dashed">
                    <p className="text-lg font-medium italic text-zinc-700">"The only way to do great work is to love what you do."</p>
                    <span className="text-sm text-zinc-500 mt-2">— Steve Jobs</span>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}