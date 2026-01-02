"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase" // Import koneksi database
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Trash2, Plus, Loader2 } from "lucide-react"

// Tipe data sesuai kolom di Supabase
type Task = {
  id: number
  text: string
  is_completed: boolean // Sesuaikan dengan nama kolom di DB
  category: string
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState("")
  const [loading, setLoading] = useState(true)

  // 1. AMBIL DATA DARI DATABASE (READ)
  const fetchTasks = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('id', { ascending: false }) // Urutkan dari yang terbaru
    
    if (error) console.error('Error fetching tasks:', error)
    else setTasks(data || [])
    setLoading(false)
  }

  // Jalankan fetchTasks saat halaman pertama kali dibuka
  useEffect(() => {
    fetchTasks()
  }, [])

  // 2. TAMBAH DATA KE DATABASE (CREATE)
  const addTask = async () => {
    if (newTask.trim() === "") return

    // Simpan ke Supabase
    const { data, error } = await supabase
      .from('tasks')
      .insert([
        { 
          text: newTask, 
          is_completed: false, 
          category: 'General' 
        }
      ])
      .select()

    if (error) {
      console.error('Error adding task:', error)
    } else {
      // Update tampilan lokal biar langsung muncul
      if (data) setTasks([data[0], ...tasks])
      setNewTask("")
    }
  }

  // 3. UPDATE STATUS (CENTANG/UNCHECK)
  const toggleTask = async (id: number, currentStatus: boolean) => {
    // Update tampilan dulu biar cepat (Optimistic Update)
    setTasks(tasks.map(t => t.id === id ? { ...t, is_completed: !currentStatus } : t))

    // Update ke Database
    const { error } = await supabase
      .from('tasks')
      .update({ is_completed: !currentStatus })
      .eq('id', id)

    if (error) console.error('Error updating task:', error)
  }

  // 4. HAPUS DATA (DELETE)
  const deleteTask = async (id: number) => {
    // Hapus dari tampilan dulu
    setTasks(tasks.filter(t => t.id !== id))

    // Hapus dari Database
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (error) console.error('Error deleting task:', error)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tasks Manager</h2>
        <p className="text-zinc-500">Data tersimpan aman di Database Supabase ☁️</p>
      </div>

      {/* INPUT BAR */}
      <Card>
        <CardContent className="p-4 flex gap-3">
          <Input 
            placeholder="Mau ngapain hari ini?" 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            className="flex-1"
          />
          <Button onClick={addTask}>
            <Plus className="mr-2 h-4 w-4" /> Add
          </Button>
        </CardContent>
      </Card>

      {/* LOADING STATE */}
      {loading && (
        <div className="flex justify-center py-10 text-zinc-400">
          <Loader2 className="animate-spin h-6 w-6 mr-2" /> Memuat data...
        </div>
      )}

      {/* LIST TUGAS */}
      <div className="grid gap-4">
        {!loading && tasks.map((task) => (
          <div 
            key={task.id} 
            className={`flex items-center justify-between p-4 border rounded-lg bg-white shadow-sm transition-all ${task.is_completed ? "opacity-50 bg-zinc-50" : ""}`}
          >
            <div className="flex items-center gap-3">
              <Checkbox 
                checked={task.is_completed} 
                onCheckedChange={() => toggleTask(task.id, task.is_completed)}
              />
              <div className="space-y-1">
                <p className={`font-medium leading-none ${task.is_completed ? "line-through text-zinc-400" : ""}`}>
                  {task.text}
                </p>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="bg-zinc-100 px-2 py-0.5 rounded text-zinc-600 border">
                    {task.category}
                  </span>
                </div>
              </div>
            </div>
            
            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => deleteTask(task.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        {!loading && tasks.length === 0 && (
          <div className="text-center py-10 text-zinc-400">
            <p>Belum ada tugas. Tambahkan sekarang!</p>
          </div>
        )}
      </div>
    </div>
  )
}