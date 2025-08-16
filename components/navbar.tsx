"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Menu, X, User, LogOut } from "lucide-react"
import { useRouter, usePathname } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState("")

  // Check if user is logged in on client side
  useEffect(() => {
    const checkAuth = () => {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true"
      const name = localStorage.getItem("userName") || ""

      // Only update state if there's a change to prevent unnecessary re-renders
      if (loggedIn !== isLoggedIn) {
        setIsLoggedIn(loggedIn)
      }

      if (name !== userName) {
        setUserName(name)
      }
    }

    // Check auth on mount and pathname change
    checkAuth()

    // Set up an interval to periodically check auth status
    // This helps ensure consistent state across tabs/windows
    const authCheckInterval = setInterval(checkAuth, 5000)

    return () => clearInterval(authCheckInterval)
  }, [pathname, isLoggedIn, userName]) // Include current state values in dependencies

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn")
    localStorage.removeItem("userName")
    localStorage.removeItem("userEmail")

    // Clear cookies if any
    document.cookie = "isLoggedIn=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"

    setIsLoggedIn(false)
    setUserName("")

    router.push("/auth/login")
  }

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center">
            <span className="text-xl font-bold text-blue-600">Laundry Mithra</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/services" className="text-gray-600 hover:text-blue-600">
              Services
            </Link>
            <Link href="/pricing" className="text-gray-600 hover:text-blue-600">
              Pricing
            </Link>
            <Link href="/about" className="text-gray-600 hover:text-blue-600">
              About Us
            </Link>
            <Link href="/contact" className="text-gray-600 hover:text-blue-600">
              Contact
            </Link>
            {isLoggedIn && (
              <Link href="/garment-analyzer" className="text-gray-600 hover:text-blue-600">
                Garment Analyzer
              </Link>
            )}
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {isLoggedIn ? (
              <>
                <Link href="/cart">
                  <Button variant="outline" size="icon">
                    <ShoppingCart className="h-5 w-5" />
                    <span className="sr-only">Cart</span>
                  </Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span className="hidden sm:inline">{userName.split(" ")[0]}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push("/dashboard")}>Dashboard</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push("/clothes-selection")}>New Order</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline">Log In</Button>
                </Link>
                <Link href="/auth/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-4">
            <ThemeToggle />
            {isLoggedIn && (
              <Link href="/cart">
                <Button variant="outline" size="icon">
                  <ShoppingCart className="h-5 w-5" />
                  <span className="sr-only">Cart</span>
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              <span className="sr-only">Toggle menu</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex flex-col space-y-4">
              <Link href="/services" className="text-gray-600 hover:text-blue-600 py-2">
                Services
              </Link>
              <Link href="/pricing" className="text-gray-600 hover:text-blue-600 py-2">
                Pricing
              </Link>
              <Link href="/about" className="text-gray-600 hover:text-blue-600 py-2">
                About Us
              </Link>
              <Link href="/contact" className="text-gray-600 hover:text-blue-600 py-2">
                Contact
              </Link>
              {isLoggedIn && (
                <Link href="/garment-analyzer" className="text-gray-600 hover:text-blue-600 py-2">
                  Garment Analyzer
                </Link>
              )}

              {isLoggedIn ? (
                <>
                  <div className="pt-4 border-t">
                    <p className="font-medium">Hello, {userName.split(" ")[0]}</p>
                  </div>
                  <Link href="/dashboard" className="text-gray-600 hover:text-blue-600 py-2">
                    Dashboard
                  </Link>
                  <Link href="/clothes-selection" className="text-gray-600 hover:text-blue-600 py-2">
                    New Order
                  </Link>
                  <button onClick={handleLogout} className="flex items-center text-red-600 hover:text-red-800 py-2">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </button>
                </>
              ) : (
                <div className="pt-4 border-t flex flex-col space-y-2">
                  <Link href="/auth/login">
                    <Button variant="outline" className="w-full">
                      Log In
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button className="w-full">Sign Up</Button>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

