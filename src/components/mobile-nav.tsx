"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { useSwipeable } from "react-swipeable"

export function MobileNav() {
  const [open, setOpen] = useState(false)

  // LOGIKA SWIPE (GESER)
  // Geser kanan -> Buka Sidebar
  const handlers = useSwipeable({
    onSwipedRight: () => setOpen(true),
    trackMouse: true, // Bisa ditest pakai mouse di laptop juga
    delta: 50, // Minimal geser 50px baru kebuka (biar gak kesenggol)
  })

  // Pasang listener swipe ke seluruh body saat komponen muncul
  useEffect(() => {
    // Kita tempel event handler ke div pembungkus utama nanti
  }, [])

  return (
    <div {...handlers} className="flex items-center justify-between p-4 border-b bg-white sticky top-0 z-50 md:hidden">
      <div className="flex items-center gap-2 font-bold text-lg">
        <span className="bg-black text-white p-1 rounded">LO</span> Life OS
      </div>
      
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu className="h-6 w-6 text-zinc-700" />
          </Button>
        </SheetTrigger>
        
        {/* SIDEBAR CONTENT */}
        <SheetContent side="left" className="p-0 w-64">
            {/* --- SOLUSI ERROR DISINI --- */}
            {/* Kita kasih Judul tapi di-hidden (sr-only) biar mata gak liat, tapi sistem baca */}
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>

            <AppSidebar />
        </SheetContent>
      </Sheet>
    </div>
  )
}