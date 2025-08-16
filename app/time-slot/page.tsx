"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { ChevronLeft, Clock, AlertTriangle } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { format, addDays, isBefore, startOfDay, addHours, isAfter } from "date-fns"

// Define time slot type
type TimeSlot = {
  id: string
  start: string
  end: string
  available: boolean
}

export default function TimeSlotPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Check authentication on page load
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"
    if (!isLoggedIn) {
      router.push("/auth/login")
      return
    }

    // Check if cart is empty
    const cartItems = JSON.parse(localStorage.getItem("cartItems") || "[]")
    if (cartItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to your cart before selecting a time slot.",
        variant: "destructive",
      })
      router.push("/clothes-selection")
    }
  }, [router, toast])

  // Generate time slots based on selected date
  useEffect(() => {
    if (!date) return

    // Get current date and time
    const now = new Date()
    const isToday = startOfDay(date).getTime() === startOfDay(now).getTime()

    // Generate time slots from 8 AM to 8 PM
    const slots: TimeSlot[] = []
    const startHour = 8 // 8 AM
    const endHour = 20 // 8 PM
    const interval = 2 // 2-hour slots

    for (let hour = startHour; hour < endHour; hour += interval) {
      const slotStart = new Date(date)
      slotStart.setHours(hour, 0, 0, 0)

      const slotEnd = new Date(date)
      slotEnd.setHours(hour + interval, 0, 0, 0)

      // For today, disable past time slots
      const isAvailable = !isToday || isAfter(slotStart, addHours(now, 1))

      slots.push({
        id: `slot-${hour}`,
        start: format(slotStart, "HH:mm"),
        end: format(slotEnd, "HH:mm"),
        available: isAvailable,
      })
    }

    setTimeSlots(slots)

    // Clear selected slot when date changes
    setSelectedSlot(null)
  }, [date])

  // Format date for display
  const formatDate = (date: Date | undefined) => {
    if (!date) return ""
    return format(date, "EEEE, MMMM d, yyyy")
  }

  // Handle proceed to next step
  const handleProceed = () => {
    if (!date || !selectedSlot) {
      toast({
        title: "Selection Required",
        description: "Please select both a date and time slot.",
        variant: "destructive",
      })
      return
    }

    // Save selected time slot to localStorage
    const selectedTimeSlot = timeSlots.find((slot) => slot.id === selectedSlot)
    if (!selectedTimeSlot) return

    const timeSlotInfo = {
      date: format(date, "yyyy-MM-dd"),
      formattedDate: formatDate(date),
      startTime: selectedTimeSlot.start,
      endTime: selectedTimeSlot.end,
      slotId: selectedSlot,
    }

    localStorage.setItem("selectedTimeSlot", JSON.stringify(timeSlotInfo))

    // Navigate to nearby stores
    router.push("/nearby-stores")
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Link href="/clothes-selection" className="flex items-center text-blue-600 hover:text-blue-800">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Clothes Selection
        </Link>
        <h1 className="text-3xl font-bold mt-4">Select Pickup Time</h1>
        <p className="text-gray-500">Choose when you'd like your clothes to be picked up</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Select Date</CardTitle>
            <CardDescription>Choose a date for pickup</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border"
              disabled={(date) => {
                // Disable dates in the past
                const today = new Date()
                today.setHours(0, 0, 0, 0)

                // Allow selection up to 14 days in the future
                const maxDate = addDays(today, 14)

                return isBefore(date, today) || isAfter(date, maxDate)
              }}
              initialFocus
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Select Time Slot</CardTitle>
            <CardDescription>Available time slots for {formatDate(date)}</CardDescription>
          </CardHeader>
          <CardContent>
            {timeSlots.length > 0 ? (
              <RadioGroup value={selectedSlot || ""} onValueChange={setSelectedSlot}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {timeSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className={`border rounded-lg p-4 transition-colors ${
                        !slot.available
                          ? "opacity-50 bg-gray-50"
                          : selectedSlot === slot.id
                            ? "border-blue-500 bg-blue-50"
                            : "hover:border-blue-200"
                      }`}
                    >
                      <div className="flex items-start">
                        <div className="flex items-center h-5">
                          <RadioGroupItem value={slot.id} id={slot.id} disabled={!slot.available} />
                        </div>
                        <div className="ml-3 text-sm">
                          <Label htmlFor={slot.id} className={`font-medium ${!slot.available ? "text-gray-400" : ""}`}>
                            {slot.start} - {slot.end}
                          </Label>
                          <p className="text-gray-500">{slot.available ? "Available" : "Unavailable"}</p>
                        </div>
                        <Clock className="ml-auto h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            ) : (
              <div className="flex items-center justify-center p-6 text-center">
                <div>
                  <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                  <p className="text-gray-500">Please select a date to view available time slots</p>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button disabled={!selectedSlot} className="w-full" onClick={handleProceed}>
              Find Nearby Stores
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
        <h3 className="font-medium mb-2">Pickup & Delivery Information</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start">
            <Clock className="h-4 w-4 mr-2 mt-0.5 text-blue-600" />
            <span>Same-day service available for orders placed before 12 PM</span>
          </li>
          <li className="flex items-start">
            <Clock className="h-4 w-4 mr-2 mt-0.5 text-blue-600" />
            <span>Delivery is typically scheduled 24-48 hours after pickup</span>
          </li>
          <li className="flex items-start">
            <Clock className="h-4 w-4 mr-2 mt-0.5 text-blue-600" />
            <span>Express service available for premium customers (3-hour turnaround)</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

