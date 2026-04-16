import type { Metadata } from "next"
import { Geist, Geist_Mono, Inter } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { ThemeProvider } from "@/lib/theme-provider"
import { Navbar } from "@/components/navbar"

const geistHeading = Geist({subsets:['latin'],variable:'--font-heading'})

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Streaminger - See who's live",
  description: "Check which of your followed Twitch channels are currently live",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("min-h-full flex flex-col", geistSans.variable, geistMono.variable, "font-sans", inter.variable, geistHeading.variable)}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          <main className="flex-1 flex items-center justify-center px-12">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  )
}