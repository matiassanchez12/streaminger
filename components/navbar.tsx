import Link from "next/link"
import { Radio } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"

export function Navbar() {
  return (
    <header className="border-b flex justify-center border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container flex justify-between h-14 items-center px-2">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Radio className="h-5 w-5 text-[#9146ff]" />
          <span>Streaminger</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}