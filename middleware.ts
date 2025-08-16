import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Check if the user is authenticated for protected routes
  const isLoggedInCookie = request.cookies.get("isLoggedIn")?.value === "true"
  const isAuthPage = request.nextUrl.pathname.startsWith("/auth/")
  const isHomePage = request.nextUrl.pathname === "/"

  const protectedRoutes = [
    "/dashboard",
    "/clothes-selection",
    "/time-slot",
    "/nearby-stores",
    "/order-confirmation",
    "/order-tracking",
    "/cart",
    "/garment-analyzer",
  ]

  const isProtectedRoute = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route))

  // If trying to access a protected page without being logged in
  if (!isLoggedInCookie && !isAuthPage && !isHomePage && isProtectedRoute) {
    console.log("Redirecting to login: Not authenticated for protected route")
    return NextResponse.redirect(new URL("/auth/login", request.url))
  }

  // If already logged in and trying to access auth pages
  if (isLoggedInCookie && isAuthPage) {
    console.log("Redirecting to dashboard: Already authenticated")
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

// Only run middleware on specific paths
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/clothes-selection/:path*",
    "/time-slot/:path*",
    "/nearby-stores/:path*",
    "/order-confirmation/:path*",
    "/order-tracking/:path*",
    "/cart/:path*",
    "/garment-analyzer/:path*",
    "/auth/:path*",
  ],
}

