"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Flame, Check, Plus, Trash2, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

type Habit = {
  id: number
  name: string
  streak: number
  completed: boolean
  target: number
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [newHabit, setNewHabit] = useState("")
  const [loading, setLoading] = useState(true)

  // 1. AMBIL DATA (READ)
  const fetchHabits = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .order('id', { ascending: true })
    
    if (error) console.log("Error:", error)
    if (data) setHabits(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchHabits()
  }, [])

  // 2. TAMBAH HABIT (CREATE)
  const addHabit = async () => {
    if (!newHabit) return

    const { error } = await supabase.from('habits').insert([
      { name: newHabit, streak: 0, completed: false, target: 7 }
    ])

    if (error) {
      alert("Gagal simpan!")
    } else {
      setNewHabit("")
      fetchHabits()
    }
  }

  // 3. TOGGLE STATUS & STREAK (UPDATE)
  const toggleHabit = async (id: number, currentCompleted: boolean, currentStreak: number) => {
    // Optimistic Update (Biar cepat di UI)
    const isNowCompleted = !currentCompleted
    const newStreak = isNowCompleted ? currentStreak + 1 : (currentStreak > 0 ? currentStreak - 1 : 0)

    setHabits(habits.map(h => h.id === id ? { ...h, completed: isNowCompleted, streak: newStreak } : h))

    // Update Database
    await supabase
      .from('habits')
      .update({ completed: isNowCompleted, streak: newStreak })
      .eq('id', id)
  }

  // 4. HAPUS HABIT (DELETE)
  const deleteHabit = async (id: number) => {
    setHabits(habits.filter(h => h.id !== id))
    await supabase.from('habits').delete().eq('id', id)
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Habit Tracker</h2>
        <p className="text-zinc-500">Bangun konsistensi harianmu. Keep the streak alive! 🔥</p>
      </div>

      {/* INPUT */}
      <Card>
        <CardContent className="p-4 flex gap-3">
          <Input 
            placeholder="Kebiasaan baru (contoh: Lari Pagi)" 
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
          />
          <Button onClick={addHabit} disabled={loading}>
            <Plus className="mr-2 h-4 w-4" /> {loading ? "Loading..." : "Add"}
          </Button>
        </CardContent>
      </Card>

      {/* LIST */}
      <div className="grid gap-4 md:grid-cols-2">
        {loading ? (
             <div className="col-span-2 text-center py-10 flex justify-center text-zinc-500 gap-2">
                <Loader2 className="animate-spin" /> Memuat habits...
             </div>
        ) : habits.length === 0 ? (
            <div className="col-span-2 text-center py-10 text-zinc-400">
                Belum ada kebiasaan. Tambah satu yuk!
            </div>
        ) : (
          habits.map((habit) => (
            <Card key={habit.id} className={`transition-all ${habit.completed ? "border-green-500 bg-green-50/30" : ""}`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">{habit.name}</CardTitle>
                <div className="flex items-center gap-1 text-orange-500 font-bold">
                  <Flame className="h-4 w-4 fill-orange-500" />
                  {habit.streak}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Button 
                    size="icon" 
                    variant={habit.completed ? "default" : "outline"}
                    className={`h-12 w-12 rounded-full ${habit.completed ? "bg-green-600 hover:bg-green-700" : ""}`}
                    onClick={() => toggleHabit(habit.id, habit.completed, habit.streak)}
                  >
                    <Check className="h-6 w-6" />
                  </Button>

                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>Status Hari Ini</span>
                      <span>{habit.completed ? "Selesai" : "Belum"}</span>
                    </div>
                    <Progress value={habit.completed ? 100 : (habit.streak % 7) * 15} className="h-2" />
                  </div>

                  <Button variant="ghost" size="icon" className="text-zinc-300 hover:text-red-500" onClick={() => deleteHabit(habit.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}