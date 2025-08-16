"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, CreditCard, CheckCircle2, Loader2, Sparkles, Clock } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Switch } from "@/components/ui/switch"
import { format } from "date-fns"

// Define store type
type Store = {
  id: string
  name: string
  address: string
  distance?: string
  rating: number
  reviewCount?: number
  image?: string
  estimatedTime?: string
  phone: string
  lat?: number
  lng?: number
  deliveryPerson: {
    name: string
    phone: string
    rating: number
    image: string
  }
}

// Define cart item type
type CartItem = {
  id: string
  name: string
  quantity: number
  washType: string
  price: number
}

export default function OrderConfirmationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedStoreId = searchParams.get("storeId") || "store1"
  const { toast } = useToast()

  // Check authentication on page load
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"
    if (!isLoggedIn) {
      router.push("/auth/login")
      return
    }

    // Check if time slot is selected
    const timeSlot = localStorage.getItem("selectedTimeSlot")
    if (!timeSlot) {
      toast({
        title: "Time Slot Required",
        description: "Please select a time slot before proceeding.",
        variant: "destructive",
      })
      router.push("/time-slot")
      return
    }

    // Set selected time slot
    setSelectedTimeSlot(JSON.parse(timeSlot))
  }, [router, toast])

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const calculateTotal = () => {
    let subtotal = calculateSubtotal()
    const gst = subtotal * 0.18
    const deliveryFee = 29 // Reduced delivery fee

    // Apply discount if using loyalty points
    if (usePoints && loyaltyPoints >= 100) {
      const discount = Math.min(subtotal * 0.1, loyaltyPoints / 10) // 10% discount or 1 point = ₹0.1, whichever is less
      subtotal -= discount
    }

    return subtotal + gst + deliveryFee
  }

  const [paymentMethod, setPaymentMethod] = useState("upi")
  const [address, setAddress] = useState("Anand Nagar, Krishnankoil, Kalasalingam University, Tamil Nadu, 626126")
  const [notes, setNotes] = useState("")
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [orderId, setOrderId] = useState("")
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [selectedStore, setSelectedStore] = useState<Store | null>(null)
  const [loyaltyPoints, setLoyaltyPoints] = useState(0)
  const [usePoints, setUsePoints] = useState(false)
  const [isRecurring, setIsRecurring] = useState(false)
  const [recurringFrequency, setRecurringFrequency] = useState("weekly")
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<any>(null)

  // Load cart items and store details
  useEffect(() => {
    const items = JSON.parse(localStorage.getItem("cartItems") || "[]")
    setCartItems(items)

    // Get store details
    const storeDetails = getStoreDetails(selectedStoreId)
    setSelectedStore(storeDetails)

    // Load loyalty points
    const points = localStorage.getItem("loyaltyPoints")
    if (points) {
      setLoyaltyPoints(Number.parseInt(points, 10))
    }
  }, [selectedStoreId])

  // Get store details based on selected store ID
  const getStoreDetails = (storeId: string): Store => {
    const stores: Store[] = [
      {
        id: "store1",
        name: "RR Laundry Services",
        address: "24/7 Gandhi Road, Near Bus Stand, Srivilliputhur",
        rating: 4.8,
        phone: "+91 98765 43210",
        deliveryPerson: {
          name: "Karthik Murugan",
          phone: "+91 98765 43210",
          rating: 4.8,
          image: "/placeholder.svg?height=60&width=60",
        },
      },
      {
        id: "store2",
        name: "Clean Express",
        address: "12 Thiruvalluvar Street, Srivilliputhur",
        rating: 4.6,
        phone: "+91 87654 32109",
        deliveryPerson: {
          name: "Senthil Kumar",
          phone: "+91 87654 32109",
          rating: 4.7,
          image: "/placeholder.svg?height=60&width=60",
        },
      },
      {
        id: "store3",
        name: "Sri Andal Laundromat",
        address: "45 Temple Street, Near Andal Temple, Srivilliputhur",
        rating: 4.5,
        phone: "+91 76543 21098",
        deliveryPerson: {
          name: "Anand Rajan",
          phone: "+91 76543 21098",
          rating: 4.6,
          image: "/placeholder.svg?height=60&width=60",
        },
      },
      {
        id: "store4",
        name: "Quick Wash Express",
        address: "8 Kamaraj Colony, Srivilliputhur",
        rating: 4.3,
        phone: "+91 65432 10987",
        deliveryPerson: {
          name: "Vijay Prakash",
          phone: "+91 65432 10987",
          rating: 4.5,
          image: "/placeholder.svg?height=60&width=60",
        },
      },
      {
        id: "store5",
        name: "Vignesh Laundry Centre",
        address: "Nadaga Salai, Madavar Vilagam, Srivilliputhur",
        rating: 4.3,
        phone: "+91 95432 10987",
        deliveryPerson: {
          name: "Muthu Selvan",
          phone: "+91 95432 10987",
          rating: 4.4,
          image: "/placeholder.svg?height=60&width=60",
        },
      },
    ]

    return stores.find((store) => store.id === storeId) || stores[0]
  }

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart before placing an order.",
        variant: "destructive",
      })
      return
    }

    if (!selectedStore) {
      toast({
        title: "Store not selected",
        description: "Please select a laundry store before placing an order.",
        variant: "destructive",
      })
      return
    }

    if (!selectedTimeSlot) {
      toast({
        title: "Time Slot Required",
        description: "Please select a time slot before placing an order.",
        variant: "destructive",
      })
      return
    }

    setIsConfirming(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Create order object
      const newOrderId = "LM" + Math.floor(10000 + Math.random() * 90000)
      setOrderId(newOrderId)

      const orderDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })

      const userEmail = localStorage.getItem("userEmail") || ""
      const total = calculateTotal()

      // Format pickup time for status text
      const pickupDate = new Date(selectedTimeSlot.date)
      const isToday = new Date().toDateString() === pickupDate.toDateString()
      const pickupDateText = isToday ? "Today" : format(pickupDate, "EEEE, MMM d")
      const statusText = `Pickup scheduled: ${pickupDateText}, ${selectedTimeSlot.startTime} - ${selectedTimeSlot.endTime}`

      const newOrder = {
        id: newOrderId,
        date: orderDate,
        status: "pending",
        statusText: statusText,
        items: cartItems,
        store: selectedStore.name,
        storeId: selectedStore.id,
        storeAddress: selectedStore.address,
        storePhone: selectedStore.phone,
        total: total,
        userEmail: userEmail,
        address: address,
        notes: notes,
        paymentMethod: paymentMethod,
        deliveryPerson: selectedStore.deliveryPerson,
        createdAt: new Date().toISOString(),
        isRecurring: isRecurring,
        recurringFrequency: isRecurring ? recurringFrequency : null,
        timeSlot: selectedTimeSlot,
      }

      // Save to localStorage - user specific orders
      const userOrdersKey = `orders_${userEmail}`
      const existingOrders = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")
      localStorage.setItem(userOrdersKey, JSON.stringify([newOrder, ...existingOrders]))

      // Also save to general orders for backward compatibility
      const allOrders = JSON.parse(localStorage.getItem("placedOrders") || "[]")
      localStorage.setItem("placedOrders", JSON.stringify([newOrder, ...allOrders]))

      // Update loyalty points
      const earnedPoints = Math.floor(total / 10) // 10 points for every ₹100
      let updatedPoints = loyaltyPoints + earnedPoints

      // Deduct points if used
      if (usePoints && loyaltyPoints >= 100) {
        const pointsUsed = Math.min(Math.floor(calculateSubtotal() * 0.1) * 10, loyaltyPoints)
        updatedPoints -= pointsUsed
      }

      localStorage.setItem("loyaltyPoints", updatedPoints.toString())

      // Clear cart and time slot
      localStorage.setItem("cartItems", "[]")
      localStorage.removeItem("selectedTimeSlot")

      toast({
        title: "Order Placed Successfully",
        description: `Your order #${newOrderId} has been placed successfully.`,
        variant: "default",
      })

      setIsConfirmed(true)
    } catch (error) {
      console.error("Error placing order:", error)
      toast({
        title: "Error",
        description: "There was an error placing your order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsConfirming(false)
    }
  }

  if (isConfirmed) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="rounded-full bg-green-100 p-3">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-4">Order Confirmed!</h1>
          <p className="text-gray-600 mb-8">
            Your order has been successfully placed. A confirmation has been sent to your email.
          </p>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 mb-8">
            <p className="font-medium">Order #{orderId}</p>
            <p className="text-sm text-gray-500">{new Date().toLocaleDateString()}</p>
            {selectedTimeSlot && (
              <div className="mt-2 text-sm text-gray-600">
                Pickup: {selectedTimeSlot.formattedDate}, {selectedTimeSlot.startTime} - {selectedTimeSlot.endTime}
              </div>
            )}
            {isRecurring && (
              <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Recurring {recurringFrequency} order
              </div>
            )}
          </div>
          <p className="text-gray-600 mb-8">
            Your clothes will be picked up at the scheduled time. You can track your order status in your dashboard.
          </p>
          <div className="flex flex-col gap-4">
            <Link href="/dashboard">
              <Button className="w-full">Go to Dashboard</Button>
            </Link>
            <Link href={`/order-tracking?id=${orderId}`}>
              <Button variant="outline" className="w-full">
                Track Order
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!selectedStore || !selectedTimeSlot) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">Loading order details...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Link href={`/nearby-stores`} className="flex items-center text-blue-600 hover:text-blue-800">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Store Selection
        </Link>
        <h1 className="text-3xl font-bold mt-4">Order Confirmation</h1>
        <p className="text-gray-500">Review and confirm your order details</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
              <CardDescription>Where should we pick up and deliver your clothes?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="address">Delivery Address</Label>
                  <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Special Instructions (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special instructions for pickup or delivery..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Time Slot Information */}
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-medium mb-2 flex items-center">
                    <Clock className="h-4 w-4 mr-2 text-blue-600" />
                    Selected Pickup Time
                  </h3>
                  <p className="text-sm text-gray-600">
                    {selectedTimeSlot.formattedDate}, {selectedTimeSlot.startTime} - {selectedTimeSlot.endTime}
                  </p>
                  <Link href="/time-slot" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
                    Change time slot
                  </Link>
                </div>

                {/* Recurring Order Option */}
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="recurring" className="text-base font-medium">
                        Set as Recurring Order
                      </Label>
                      <p className="text-sm text-gray-500">Schedule this order to repeat automatically</p>
                    </div>
                    <Switch id="recurring" checked={isRecurring} onCheckedChange={setIsRecurring} />
                  </div>

                  {isRecurring && (
                    <div className="mt-4">
                      <Label htmlFor="frequency">Frequency</Label>
                      <RadioGroup
                        id="frequency"
                        value={recurringFrequency}
                        onValueChange={setRecurringFrequency}
                        className="flex flex-col space-y-1 mt-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="weekly" id="weekly" />
                          <Label htmlFor="weekly">Weekly</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="biweekly" id="biweekly" />
                          <Label htmlFor="biweekly">Bi-weekly</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="monthly" id="monthly" />
                          <Label htmlFor="monthly">Monthly</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
              <CardDescription>Select how you'd like to pay</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 border rounded-lg p-4">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex-grow cursor-pointer">
                      <div className="flex items-center">
                        <CreditCard className="h-5 w-5 mr-2 text-gray-600" />
                        <span>Credit/Debit Card</span>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4">
                    <RadioGroupItem value="upi" id="upi" />
                    <Label htmlFor="upi" className="flex-grow cursor-pointer">
                      <div className="flex items-center">
                        <svg
                          className="h-5 w-5 mr-2 text-gray-600"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M8 12L12 16L16 12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M12 8V16"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>UPI Payment (PhonePe/Google Pay/Paytm)</span>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4">
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod" className="flex-grow cursor-pointer">
                      <div className="flex items-center">
                        <svg
                          className="h-5 w-5 mr-2 text-gray-600"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M17 9V7C17 5.89543 16.1046 5 15 5H5C3.89543 5 3 5.89543 3 7V13C3 14.1046 3.89543 15 5 15H7"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9 19H19C20.1046 19 21 18.1046 21 17V11C21 9.89543 20.1046 9 19 9H9C7.89543 9 7 9.89543 7 11V17C7 18.1046 7.89543 19 9 19Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M14 14C14 14.5523 13.5523 15 13 15C12.4477 15 12 14.5523 12 14C12 13.4477 12.4477 13 13 13C13.5523 13 14 13.4477 14 14Z"
                            fill="currentColor"
                          />
                        </svg>
                        <span>Cash on Delivery</span>
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">Selected Items</h3>
                  <div className="space-y-2 text-sm">
                    {cartItems.length > 0 ? (
                      cartItems.map((item, index) => (
                        <div key={index} className="flex justify-between">
                          <span>
                            {item.name} ({item.washType}) x {item.quantity}
                          </span>
                          <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 italic">No items in cart</div>
                    )}
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-medium mb-2">Selected Store</h3>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{selectedStore.name}</p>
                    <p className="text-gray-600">{selectedStore.address}</p>
                    <p className="text-gray-600">{selectedStore.phone}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-medium mb-2">Delivery Person</h3>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{selectedStore.deliveryPerson.name}</p>
                    <div className="flex items-center">
                      <span className="text-yellow-400">★</span>
                      <span className="ml-1">{selectedStore.deliveryPerson.rating}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Loyalty Points Section */}
                {loyaltyPoints >= 100 && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
                        <span className="font-medium">Use Loyalty Points</span>
                      </div>
                      <Switch checked={usePoints} onCheckedChange={setUsePoints} />
                    </div>
                    <p className="text-sm text-gray-600">
                      You have {loyaltyPoints} points (worth ₹{(loyaltyPoints / 10).toFixed(2)})
                    </p>
                    {usePoints && (
                      <p className="text-sm text-green-600 mt-1">
                        Discount: ₹{Math.min(calculateSubtotal() * 0.1, loyaltyPoints / 10).toFixed(2)}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="font-medium mb-2">Price Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>₹{calculateSubtotal().toFixed(2)}</span>
                    </div>
                    {usePoints && loyaltyPoints >= 100 && (
                      <div className="flex justify-between text-green-600">
                        <span>Loyalty Discount</span>
                        <span>-₹{Math.min(calculateSubtotal() * 0.1, loyaltyPoints / 10).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Delivery Fee</span>
                      <span>₹29.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST (18%)</span>
                      <span>₹{(calculateSubtotal() * 0.18).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>₹{calculateTotal().toFixed(2)}</span>
                </div>

                <div className="text-sm text-gray-500">
                  You'll earn {Math.floor(calculateTotal() / 10)} loyalty points with this order
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={handleConfirmOrder} disabled={isConfirming || cartItems.length === 0}>
                {isConfirming ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Confirm Order"
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

