"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, Shirt, Sparkles, Lightbulb, LogIn } from "lucide-react"
import GarmentAnalyzer from "@/components/garment-analyzer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function GarmentAnalyzerPage() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const loggedIn = localStorage.getItem("isLoggedIn") === "true"
    setIsLoggedIn(loggedIn)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="flex items-center text-blue-600 hover:text-blue-800">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold mt-4 flex items-center">
            <Shirt className="h-6 w-6 mr-2" />
            Smart Garment Analyzer
          </h1>
          <p className="text-gray-500">Get stain analysis and care recommendations for your clothes</p>
        </div>

        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to access the Garment Analyzer feature</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8">
              <LogIn className="h-16 w-16 text-blue-500 mb-4" />
              <p className="text-center mb-6">
                The Smart Garment Analyzer is an exclusive feature available only to registered users.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button onClick={() => router.push("/auth/login")} className="mr-2">
              Sign In
            </Button>
            <Button variant="outline" onClick={() => router.push("/auth/register")}>
              Create Account
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Link href="/dashboard" className="flex items-center text-blue-600 hover:text-blue-800">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold mt-4 flex items-center">
          <Shirt className="h-6 w-6 mr-2" />
          Smart Garment Analyzer
        </h1>
        <p className="text-gray-500">Get stain analysis and care recommendations for your clothes</p>
      </div>

      <div className="grid gap-8">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <div className="flex items-start">
            <div className="bg-blue-100 dark:bg-blue-800 p-3 rounded-full mr-4">
              <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">Smart Garment Analysis</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Our AI-powered garment analyzer can identify stains, fabric types, and provide personalized care
                recommendations. Simply upload a photo or use your camera to get started.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <div className="bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm flex items-center">
                  <Lightbulb className="h-4 w-4 mr-1 text-yellow-500" />
                  Stain Identification
                </div>
                <div className="bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm flex items-center">
                  <Lightbulb className="h-4 w-4 mr-1 text-yellow-500" />
                  Fabric Detection
                </div>
                <div className="bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm flex items-center">
                  <Lightbulb className="h-4 w-4 mr-1 text-yellow-500" />
                  Care Instructions
                </div>
                <div className="bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm flex items-center">
                  <Lightbulb className="h-4 w-4 mr-1 text-yellow-500" />
                  Treatment Recommendations
                </div>
              </div>
            </div>
          </div>
        </div>

        <GarmentAnalyzer />
      </div>
    </div>
  )
}

