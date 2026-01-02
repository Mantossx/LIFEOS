"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Wallet, TrendingUp, TrendingDown, Plus, Trash2, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase" // Import Database

// Tipe data sesuai Database
type Transaction = {
  id: number
  description: string
  amount: number
  type: "income" | "expense"
  category: string
  date: string
}

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  // Form State
  const [newDesc, setNewDesc] = useState("")
  const [newAmount, setNewAmount] = useState("")
  const [newType, setNewType] = useState<"income" | "expense">("expense")

  // 1. AMBIL DATA (READ)
  const fetchTransactions = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false }) // Urutkan dari tanggal terbaru
    
    if (error) console.log("Error:", error)
    if (data) setTransactions(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  // Hitung Total Otomatis
  const totalIncome = transactions.filter(t => t.type === "income").reduce((acc, curr) => acc + curr.amount, 0)
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((acc, curr) => acc + curr.amount, 0)
  const balance = totalIncome - totalExpense

  // 2. TAMBAH DATA (CREATE)
  const addTransaction = async () => {
    if (!newDesc || !newAmount) return

    const { error } = await supabase.from('transactions').insert([
      {
        description: newDesc,
        amount: Number(newAmount),
        type: newType,
        category: "General",
        date: new Date().toISOString().split('T')[0] // Ambil tanggal hari ini
      }
    ])

    if (error) {
      alert("Gagal simpan!")
      console.log(error)
    } else {
      setNewDesc("")
      setNewAmount("")
      fetchTransactions() // Refresh data
    }
  }

  // 3. HAPUS DATA (DELETE)
  const deleteTransaction = async (id: number) => {
    // Optimistic Update (Hapus di layar dulu biar cepat)
    setTransactions(transactions.filter(t => t.id !== id))
    
    // Hapus di Database
    await supabase.from('transactions').delete().eq('id', id)
  }

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(amount)
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Financial Tracker</h2>
        <p className="text-zinc-500">Semua data keuanganmu tersimpan aman di Database. 💸</p>
      </div>

      {/* RINGKASAN SALDO */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Saldo</CardTitle>
            <Wallet className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : formatRupiah(balance)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Pemasukan</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{loading ? "..." : formatRupiah(totalIncome)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Pengeluaran</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{loading ? "..." : formatRupiah(totalExpense)}</div>
          </CardContent>
        </Card>
      </div>

      {/* INPUT & TABEL */}
      <div className="grid gap-8 md:grid-cols-3">
        
        {/* INPUT FORM */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Tambah Transaksi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Keterangan</label>
              <Input 
                placeholder="Contoh: Gaji / Makan" 
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Jumlah (Rp)</label>
              <Input 
                type="number" 
                placeholder="0" 
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipe</label>
              <Select onValueChange={(val: "income" | "expense") => setNewType(val)} defaultValue="expense">
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="expense">Pengeluaran (Expense)</SelectItem>
                  <SelectItem value="income">Pemasukan (Income)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={addTransaction} disabled={loading}>
              <Plus className="mr-2 h-4 w-4" /> {loading ? "Loading..." : "Simpan"}
            </Button>
          </CardContent>
        </Card>

        {/* TABEL HISTORY */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Riwayat Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead className="w-12.5"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-zinc-500">
                             <div className="flex justify-center items-center gap-2"><Loader2 className="animate-spin h-4 w-4"/> Memuat data...</div>
                        </TableCell>
                    </TableRow>
                ) : transactions.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-zinc-400">Belum ada transaksi.</TableCell>
                    </TableRow>
                ) : (
                  transactions.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>
                        <div className="font-medium">{t.description}</div>
                        <div className="text-xs text-zinc-500 capitalize">{t.category}</div>
                      </TableCell>
                      <TableCell>{t.date}</TableCell>
                      <TableCell className={`text-right font-medium ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {t.type === 'income' ? '+' : '-'} {formatRupiah(t.amount)}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-red-600" onClick={() => deleteTransaction(t.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}