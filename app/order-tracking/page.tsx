"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  ChevronLeft,
  MapPin,
  Phone,
  Clock,
  CheckCircle,
  Truck,
  Package,
  Home,
  Star,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { format, addMinutes } from "date-fns"

// Import the DeliveryChat component
import DeliveryChat from "@/components/delivery-chat"

// Import the StoreChat component
import StoreChat from "@/components/store-chat"

// Import the EnhancedMap component
import EnhancedMap from "@/components/enhanced-map"

// Tamil delivery person names for each store
const tamilDeliveryPersons = {
  store1: {
    name: "Karthikeyan Murugan",
    phone: "+91 98765 43210",
    rating: 4.8,
    image: "/placeholder.svg?height=60&width=60",
  },
  store2: {
    name: "Senthil Kumar",
    phone: "+91 87654 32109",
    rating: 4.7,
    image: "/placeholder.svg?height=60&width=60",
  },
  store3: {
    name: "Anand Rajan",
    phone: "+91 76543 21098",
    rating: 4.6,
    image: "/placeholder.svg?height=60&width=60",
  },
  store4: {
    name: "Vijay Prakash",
    phone: "+91 65432 10987",
    rating: 4.5,
    image: "/placeholder.svg?height=60&width=60",
  },
  store5: {
    name: "Muthu Selvan",
    phone: "+91 95432 10987",
    rating: 4.4,
    image: "/placeholder.svg?height=60&width=60",
  },
}

// Store locations
const storeLocations = {
  store1: { lat: 9.512, lng: 77.6312, name: "RR Laundry Services" },
  store2: { lat: 9.511, lng: 77.632, name: "Clean Express" },
  store3: { lat: 9.51, lng: 77.633, name: "Sri Andal Laundromat" },
  store4: { lat: 9.509, lng: 77.634, name: "Quick Wash Express" },
  store5: { lat: 9.508, lng: 77.635, name: "Vignesh Laundry Centre" },
}

// Define order type for TypeScript
type OrderItem = {
  id: string
  name: string
  quantity: number
  washType: string
  price: number
}

type Order = {
  id: string
  date: string
  status: string
  statusText: string
  items: OrderItem[]
  store: string
  storeId: string
  storeAddress: string
  storePhone: string
  total: number
  userEmail: string
  address: string
  notes: string
  paymentMethod: string
  deliveryPerson: {
    name: string
    phone: string
    rating: number
    image: string
  }
  createdAt: string
  isRecurring?: boolean
  recurringFrequency?: string
  userRating?: number
  userReview?: string
  timeSlot?:
    | string
    | {
        date: string
        formattedDate: string
        startTime: string
        endTime: string
        slotId: string
      }
  timeline?: {
    status: string
    time: string
    completed: boolean
    icon: React.ReactNode
  }[]
}

export default function OrderTrackingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get("id")
  const { toast } = useToast()
  const mapRef = useRef<HTMLDivElement>(null)

  const [orderDetails, setOrderDetails] = useState<Order | null>(null)
  const [userEmail, setUserEmail] = useState("")
  const [currentLocation, setCurrentLocation] = useState({ lat: 9.512, lng: 77.6312 }) // Default coordinates
  const [destinationLocation, setDestinationLocation] = useState({ lat: 9.508, lng: 77.635 }) // Default destination
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState("")
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [showRatingForm, setShowRatingForm] = useState(false)
  const [deliveryProgress, setDeliveryProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)
  const [eta, setEta] = useState("15 mins")

  // Check authentication and load order details
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"
    if (!isLoggedIn) {
      router.push("/auth/login")
      return
    }

    const email = localStorage.getItem("userEmail") || ""
    setUserEmail(email)

    // Load order details
    if (orderId && email) {
      loadOrderDetails(orderId, email)
    } else {
      setIsLoading(false)
    }
  }, [router, orderId])

  const loadOrderDetails = (id: string, email: string) => {
    try {
      setIsLoading(true)

      // Try to get from user-specific orders first
      const userOrdersKey = `orders_${email}`
      const userOrders: Order[] = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")
      let order = userOrders.find((o) => o.id === id)

      // If not found, try general orders
      if (!order) {
        const allOrders: Order[] = JSON.parse(localStorage.getItem("placedOrders") || "[]")
        order = allOrders.find((o) => o.id === id)
      }

      if (order) {
        // Update delivery person to Tamil name based on the store
        if (order.storeId && tamilDeliveryPersons[order.storeId as keyof typeof tamilDeliveryPersons]) {
          order.deliveryPerson = tamilDeliveryPersons[order.storeId as keyof typeof tamilDeliveryPersons]
        }

        // Determine current step based on order creation time
        const orderTime = new Date(order.createdAt).getTime()
        const now = new Date().getTime()
        const hoursSinceCreation = (now - orderTime) / (1000 * 60 * 60)

        // Simulate order progress based on time elapsed
        let step = 0
        if (hoursSinceCreation < 0.1) {
          // Less than 6 minutes
          step = 0 // Order placed
          setEta("30-45 mins")
        } else if (hoursSinceCreation < 0.2) {
          // Less than 12 minutes
          step = 1 // Pickup scheduled
          setEta("25-35 mins")
        } else if (hoursSinceCreation < 0.5) {
          // Less than 30 minutes
          step = 2 // Clothes picked up
          setEta("20-25 mins")
        } else if (hoursSinceCreation < 1) {
          // Less than 1 hour
          step = 3 // Processing at laundry
          setEta("15-20 mins")
        } else if (hoursSinceCreation < 2) {
          // Less than 2 hours
          step = 4 // Ready for delivery
          setEta("5-10 mins")
        } else {
          step = 5 // Delivered
          order.status = "completed"
          setEta("Delivered")
        }

        setCurrentStep(step)

        // Add timeline data
        const timeline = [
          {
            status: "Order Placed",
            time: format(new Date(order.createdAt), "h:mm a"),
            completed: step >= 0,
            icon: <CheckCircle className="h-5 w-5" />,
          },
          {
            status: "Pickup Scheduled",
            time: order.timeSlot
              ? typeof order.timeSlot === "string"
                ? order.timeSlot
                : `${order.timeSlot.startTime} - ${order.timeSlot.endTime}`
              : "Scheduled",
            completed: step >= 1,
            icon: <Clock className="h-5 w-5" />,
          },
          {
            status: "Clothes Picked Up",
            time: step >= 2 ? format(addMinutes(new Date(order.createdAt), 30), "h:mm a") : "Pending",
            completed: step >= 2,
            icon: <Truck className="h-5 w-5" />,
          },
          {
            status: "Processing at Laundry",
            time: step >= 3 ? format(addMinutes(new Date(order.createdAt), 60), "h:mm a") : "Pending",
            completed: step >= 3,
            icon: <Package className="h-5 w-5" />,
          },
          {
            status: "Ready for Delivery",
            time: step >= 4 ? format(addMinutes(new Date(order.createdAt), 90), "h:mm a") : "Pending",
            completed: step >= 4,
            icon: <Truck className="h-5 w-5" />,
          },
          {
            status: "Delivered",
            time: step >= 5 ? format(addMinutes(new Date(order.createdAt), 120), "h:mm a") : "Pending",
            completed: step >= 5,
            icon: <Home className="h-5 w-5" />,
          },
        ]

        setOrderDetails({ ...order, timeline })

        // Set delivery progress percentage
        setDeliveryProgress(Math.min(100, (step / 5) * 100))

        // If order has a rating, set the rating state
        if (order.userRating) {
          setRating(order.userRating)
          setReview(order.userReview || "")
        }

        // Show rating form for completed orders without a rating
        if (order.status === "completed" && !order.userRating) {
          setShowRatingForm(true)
        }

        // Set destination location based on store
        if (order.storeId && storeLocations[order.storeId as keyof typeof storeLocations]) {
          setDestinationLocation(storeLocations[order.storeId as keyof typeof storeLocations])
        }
      } else {
        toast({
          title: "Order not found",
          description: "The order you're looking for could not be found.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading order details:", error)
      toast({
        title: "Error",
        description: "There was an error loading the order details.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Simulate location updates
  useEffect(() => {
    if (!orderDetails) return

    // Only update location if order is in progress (steps 2-4)
    if (currentStep < 2 || currentStep > 4) return

    const interval = setInterval(() => {
      // Calculate position between user location and destination
      const progress = deliveryProgress / 100

      // Interpolate between user location and destination
      const newLat = 9.512 - (9.512 - destinationLocation.lat) * progress
      const newLng = 77.6312 - (77.6312 - destinationLocation.lng) * progress

      // Add some randomness to make it look more realistic
      const jitter = 0.0005
      const randomLat = newLat + (Math.random() * jitter * 2 - jitter)
      const randomLng = newLng + (Math.random() * jitter * 2 - jitter)

      setCurrentLocation({
        lat: randomLat,
        lng: randomLng,
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [orderDetails, deliveryProgress, currentStep, destinationLocation])

  const handleCancelOrder = () => {
    setIsDeleteDialogOpen(true)
  }

  const confirmCancelOrder = () => {
    if (!orderDetails || !userEmail) return

    try {
      // Remove from user-specific orders
      const userOrdersKey = `orders_${userEmail}`
      const userOrders: Order[] = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")
      const updatedUserOrders = userOrders.filter((order) => order.id !== orderDetails.id)
      localStorage.setItem(userOrdersKey, JSON.stringify(updatedUserOrders))

      // Also remove from general orders
      const allOrders: Order[] = JSON.parse(localStorage.getItem("placedOrders") || "[]")
      const updatedAllOrders = allOrders.filter((order) => order.id !== orderDetails.id)
      localStorage.setItem("placedOrders", JSON.stringify(updatedAllOrders))

      toast({
        title: "Order Cancelled",
        description: "Your order has been cancelled successfully.",
        variant: "default",
      })

      // Redirect to dashboard
      router.push("/dashboard")
    } catch (error) {
      console.error("Error cancelling order:", error)
      toast({
        title: "Error",
        description: "There was an error cancelling your order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDeleteDialogOpen(false)
    }
  }

  const handleRatingSubmit = () => {
    if (!orderDetails || !userEmail || rating === 0) return

    setIsSubmittingReview(true)

    try {
      // Update the order with rating and review
      const userOrdersKey = `orders_${userEmail}`
      const userOrders: Order[] = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")

      const updatedUserOrders = userOrders.map((order) => {
        if (order.id === orderDetails.id) {
          return {
            ...order,
            userRating: rating,
            userReview: review,
          }
        }
        return order
      })

      localStorage.setItem(userOrdersKey, JSON.stringify(updatedUserOrders))

      // Also update in general orders
      const allOrders: Order[] = JSON.parse(localStorage.getItem("placedOrders") || "[]")
      const updatedAllOrders = allOrders.map((order) => {
        if (order.id === orderDetails.id) {
          return {
            ...order,
            userRating: rating,
            userReview: review,
          }
        }
        return order
      })

      localStorage.setItem("placedOrders", JSON.stringify(updatedAllOrders))

      // Update local state
      setOrderDetails({
        ...orderDetails,
        userRating: rating,
        userReview: review,
      })

      // Add loyalty points for leaving a review
      const currentPoints = Number.parseInt(localStorage.getItem("loyaltyPoints") || "0", 10)
      localStorage.setItem("loyaltyPoints", (currentPoints + 25).toString())

      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback! You earned 25 loyalty points.",
        variant: "default",
      })

      setShowRatingForm(false)
    } catch (error) {
      console.error("Error submitting review:", error)
      toast({
        title: "Error",
        description: "There was an error submitting your review. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingReview(false)
    }
  }

  // Get status text based on current step
  const getStatusText = () => {
    switch (currentStep) {
      case 0:
        return "Order Placed"
      case 1:
        return "Pickup Scheduled"
      case 2:
        return "Clothes Picked Up"
      case 3:
        return "Processing at Laundry"
      case 4:
        return "Ready for Delivery"
      case 5:
        return "Delivered"
      default:
        return "Processing"
    }
  }

  if (isLoading) {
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

  if (!orderDetails) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">We couldn't find the order you're looking for.</p>
          <Link href="/dashboard">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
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
        <h1 className="text-3xl font-bold mt-4">Track Your Order</h1>
        <p className="text-gray-500">
          Order #{orderDetails.id} • {orderDetails.date}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Live Tracking</CardTitle>
              <CardDescription>Follow your laundry's journey in real-time</CardDescription>
            </CardHeader>
            <CardContent>
              <EnhancedMap
                userLocation={{ lat: 9.512, lng: 77.6312 }}
                destination={destinationLocation}
                deliveryPersonLocation={currentStep >= 2 && currentStep <= 4 ? currentLocation : undefined}
                showDeliveryPerson={currentStep >= 2 && currentStep <= 4}
                storeName={orderDetails.store}
                eta={eta}
                status={getStatusText()}
                deliveryPersonName={orderDetails.deliveryPerson?.name}
                deliveryPersonPhone={orderDetails.deliveryPerson?.phone}
              />
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Order Timeline</CardTitle>
              <CardDescription>Track the progress of your order</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {orderDetails.timeline?.map((item, index) => (
                  <div key={index} className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div
                        className={`rounded-full p-2 ${item.completed ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"}`}
                      >
                        {item.icon}
                      </div>
                      {index < (orderDetails.timeline?.length || 0) - 1 && (
                        <div className={`w-0.5 h-full ${item.completed ? "bg-green-600" : "bg-gray-200"}`}></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.status}</p>
                      <p className="text-sm text-gray-500">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              {orderDetails.status !== "completed" && currentStep < 2 && (
                <Button
                  variant="outline"
                  className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                  onClick={handleCancelOrder}
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Cancel Order
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Rating and Review Card */}
          {(showRatingForm || orderDetails.userRating) && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Rate Your Experience</CardTitle>
                <CardDescription>
                  {orderDetails.userRating ? "Thank you for your feedback" : "Share your feedback about this order"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {orderDetails.userRating ? (
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-6 w-6 ${star <= orderDetails.userRating! ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                          />
                        ))}
                      </div>
                      <span className="ml-2 text-sm text-gray-600">{orderDetails.userRating}/5 stars</span>
                    </div>
                    {orderDetails.userReview && (
                      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <p className="italic text-gray-600">"{orderDetails.userReview}"</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <p className="mb-2 font-medium">Your Rating</p>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`h-8 w-8 ${star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 font-medium">Your Review (Optional)</p>
                      <Textarea
                        placeholder="Share your experience with this order..."
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <Button
                      onClick={handleRatingSubmit}
                      disabled={rating === 0 || isSubmittingReview}
                      className="w-full"
                    >
                      {isSubmittingReview ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Review"
                      )}
                    </Button>
                    <p className="text-sm text-gray-500 text-center">Earn 25 loyalty points by submitting a review!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
              <CardDescription>Items in your order</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orderDetails.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center border-b pb-2 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        {item.washType} x {item.quantity}
                      </p>
                    </div>
                    <p className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>₹{orderDetails.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-4 mb-6">
            <CardHeader>
              <CardTitle>Delivery Person</CardTitle>
              <CardDescription>Currently handling your order</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <Image
                  src={orderDetails.deliveryPerson?.image || "/placeholder.svg?height=60&width=60"}
                  alt={orderDetails.deliveryPerson?.name}
                  width={60}
                  height={60}
                  className="rounded-full mr-4"
                />
                <div>
                  <h3 className="font-medium">{orderDetails.deliveryPerson?.name}</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="ml-1">{orderDetails.deliveryPerson?.rating}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Button variant="outline" className="w-full flex items-center justify-center">
                  <Phone className="h-4 w-4 mr-2" />
                  Call
                </Button>
                <DeliveryChat orderDetails={orderDetails} deliveryPersonDetails={orderDetails.deliveryPerson} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Laundry Store</CardTitle>
              <CardDescription>Processing your clothes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium">{orderDetails.store}</h3>
                  <div className="flex items-start mt-1 text-sm text-gray-500">
                    <MapPin className="h-4 w-4 mr-2 mt-0.5" />
                    <span>{orderDetails.storeAddress}</span>
                  </div>
                  <div className="flex items-center mt-1 text-sm text-gray-500">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{orderDetails.storePhone}</span>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-medium mb-2">Order Status</h3>
                  <Badge
                    variant={
                      orderDetails.status === "pending"
                        ? "warning"
                        : orderDetails.status === "processing"
                          ? "default"
                          : orderDetails.status === "completed"
                            ? "success"
                            : "secondary"
                    }
                  >
                    {orderDetails.status === "pending"
                      ? "Pickup Pending"
                      : orderDetails.status === "processing"
                        ? "In Progress"
                        : orderDetails.status === "completed"
                          ? "Completed"
                          : "In Progress"}
                  </Badge>
                </div>
                <Separator />
                <div>
                  <h3 className="font-medium mb-2">Delivery Address</h3>
                  <p className="text-sm text-gray-600">{orderDetails.address}</p>
                </div>
                {orderDetails.isRecurring && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-medium mb-2">Recurring Order</h3>
                      <Badge variant="outline" className="flex items-center">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        {orderDetails.recurringFrequency} order
                      </Badge>
                    </div>
                  </>
                )}
                {orderDetails.timeSlot && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-medium mb-2">Pickup Time</h3>
                      {typeof orderDetails.timeSlot === "string" ? (
                        <p className="text-sm text-gray-600">{orderDetails.timeSlot}</p>
                      ) : (
                        <>
                          <p className="text-sm text-gray-600">{orderDetails.timeSlot.formattedDate}</p>
                          <p className="text-sm text-gray-600">
                            {orderDetails.timeSlot.startTime} - {orderDetails.timeSlot.endTime}
                          </p>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <StoreChat
                storeDetails={{
                  name: orderDetails.store,
                  address: orderDetails.storeAddress,
                  phone: orderDetails.storePhone,
                }}
              />
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Cancel Order Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this order? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, Keep Order</AlertDialogCancel>
            <AlertDialogAction onClick={confirmCancelOrder} className="bg-red-600 hover:bg-red-700 text-white">
              Yes, Cancel Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

