"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, Bell, Shield, LogOut, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function SettingsPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // 1. AMBIL PROFIL (Cuma ambil baris pertama)
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true)
      const { data } = await supabase.from('profile').select('*').limit(1).single()
      
      if (data) {
        setName(data.name)
        setEmail(data.email)
      }
      setLoading(false)
    }
    fetchProfile()
  }, [])

  // 2. SIMPAN PERUBAHAN
  const saveProfile = async () => {
    setSaving(true)
    // Update semua baris (karena cuma ada 1 user, aman)
    // Trik: Kita update berdasarkan kondisi yg pasti benar, atau ambil ID kalau mau strict.
    // Tapi karena tabel profile cuma 1 baris, kita update row pertama yg ditemukan.
    
    // Cara aman: Update data dimana email TIDAK kosong (semua data)
    // Atau lebih simpel: Kita anggap user id=1 kalau kamu tadi insert row pertama
    const { error } = await supabase
      .from('profile')
      .update({ name, email })
      .gt('id', 0) // Update semua row yang ID > 0 (Semua row)

    if (error) {
      alert("Gagal update!")
      console.log(error)
    } else {
      alert("Profil berhasil disimpan!")
    }
    setSaving(false)
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-zinc-500">Kelola profil Database kamu.</p>
      </div>
      
      <Separator />

      {/* SECTION 1: PROFIL */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-zinc-500" />
            <CardTitle>Profil Pengguna</CardTitle>
          </div>
          <CardDescription>
            Data ini diambil langsung dari Supabase.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>DL</AvatarFallback>
                </Avatar>
                <Button variant="outline">Ubah Foto (Coming Soon)</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="name">Nama Lengkap</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
            </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
            <Button onClick={saveProfile} disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
        </CardFooter>
      </Card>

      {/* SECTION 2 & 3: (Sama seperti sebelumnya, UI Only dulu) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-zinc-500" />
            <CardTitle>Preferensi</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label className="text-base">Mode Gelap</Label>
                    <p className="text-sm text-zinc-500">Selalu aktif (Default).</p>
                </div>
                <Switch defaultChecked disabled />
            </div>
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-500" />
            <CardTitle className="text-red-600">Danger Zone</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
            <Button variant="destructive" className="w-full sm:w-auto">
                <LogOut className="mr-2 h-4 w-4" />
                Reset Semua Data
            </Button>
        </CardContent>
      </Card>
    </div>
  )
}