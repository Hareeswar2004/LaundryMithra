import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import Navbar from "@/components/navbar"
// Import the CustomerCareChat component
import CustomerCareChat from "@/components/customer-care-chat"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Laundry Mithra - On-demand Laundry Services",
  description: "Connect with top-rated laundry services near Srivilliputhur and surrounding areas",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <Navbar />
          {children}
          <CustomerCareChat />
        </ThemeProvider>
      </body>
    </html>
  )
}



import './globals.css'