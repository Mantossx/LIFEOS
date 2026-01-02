"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Wallet, CheckSquare, Settings, Trophy } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Tasks", url: "/tasks", icon: CheckSquare },
  { title: "Finance", url: "/finance", icon: Wallet },
  { title: "Habits", url: "/habits", icon: Trophy},
  { title: "Settings", url: "/settings", icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col bg-zinc-50/50">
      <div className="p-6">
        <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            Life OS <span className="text-orange-500">⚡</span>
        </h1>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {items.map((item) => {
          const isActive = pathname === item.url
          return (
            <Link
              key={item.title}
              href={item.url}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive 
                  ? "bg-zinc-900 text-zinc-50" 
                  : "text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-zinc-200" />
          <div className="text-sm">
            <p className="font-medium">Dominikus</p>
            <p className="text-xs text-zinc-500">Pro Member</p>
          </div>
        </div>
      </div>
    </div>
  )
}