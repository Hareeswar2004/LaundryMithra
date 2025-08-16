"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Clock,
  Star,
  LogOut,
  Trash2,
  Eye,
  History,
  Package,
  Sparkles,
  RefreshCw,
  Shirt,
  AlertTriangle,
  Camera,
  Upload,
} from "lucide-react"
import { useRouter } from "next/navigation"
import ProfileSettings from "@/components/profile-settings"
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
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import GarmentAnalyzer from "@/components/garment-analyzer"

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
  timeSlot?:
    | string
    | {
        date: string
        formattedDate: string
        startTime: string
        endTime: string
        slotId: string
      }
    | string
  deliveryPerson: {
    name: string
    phone: string
    rating: number
    image: string
  }
  createdAt: string
  isRecurring?: boolean
  recurringFrequency?: string
}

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

export default function DashboardPage() {
  const router = useRouter()
  const [userName, setUserName] = useState("Guest")
  const [userEmail, setUserEmail] = useState("")
  const [activeOrders, setActiveOrders] = useState<Order[]>([])
  const [previousOrders, setPreviousOrders] = useState<Order[]>([])
  const [recurringOrders, setRecurringOrders] = useState<Order[]>([])
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loyaltyPoints, setLoyaltyPoints] = useState(0)
  const [favoriteStores, setFavoriteStores] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [showGarmentAnalyzer, setShowGarmentAnalyzer] = useState(false)

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"

    if (!isLoggedIn) {
      // If not logged in, redirect to login page
      router.push("/auth/login")
      return
    }

    // Rest of your existing useEffect code...
    // Get user info from localStorage in client-side
    const storedName = localStorage.getItem("userName") || "Guest"
    const storedEmail = localStorage.getItem("userEmail") || ""
    const points = localStorage.getItem("loyaltyPoints") || "0"
    const favorites = JSON.parse(localStorage.getItem("favoriteStores") || "[]")

    setUserName(storedName)
    setUserEmail(storedEmail)
    setLoyaltyPoints(Number.parseInt(points, 10))
    setFavoriteStores(favorites)

    // Load user-specific orders
    if (storedEmail) {
      loadOrders(storedEmail)
    } else {
      setIsLoading(false)
    }

    // Create a demo order if no orders exist
    setTimeout(() => {
      if (activeOrders.length === 0 && !isLoading) {
        createDemoOrder(storedEmail)
      }
    }, 1000)
  }, [])

  const loadOrders = (identifier: string) => {
    try {
      setIsLoading(true)
      setError(null)

      // Get user-specific orders
      const userOrdersKey = `orders_${identifier}`
      let userOrders: Order[] = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")

      // If no user-specific orders, try to get from general orders
      if (userOrders.length === 0) {
        const generalOrders: Order[] = JSON.parse(localStorage.getItem("placedOrders") || "[]")
        userOrders = generalOrders.filter(
          (order) => order.userEmail === identifier || order.userEmail === localStorage.getItem("userEmail"),
        )

        // Save these orders to user-specific storage for future
        if (userOrders.length > 0) {
          localStorage.setItem(userOrdersKey, JSON.stringify(userOrders))
        }
      }

      // Update delivery person names to Tamil names
      userOrders = userOrders.map((order) => {
        if (order.storeId && tamilDeliveryPersons[order.storeId as keyof typeof tamilDeliveryPersons]) {
          return {
            ...order,
            deliveryPerson: tamilDeliveryPersons[order.storeId as keyof typeof tamilDeliveryPersons],
          }
        }
        return order
      })

      // Sort orders by creation date (newest first)
      userOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      // Split into active, recurring, and previous orders
      const now = new Date()
      const active: Order[] = []
      const recurring: Order[] = []
      const previous: Order[] = []

      userOrders.forEach((order) => {
        // Check if it's a recurring order
        if (order.isRecurring) {
          recurring.push(order)
        }

        const orderDate = new Date(order.createdAt)
        const hoursDiff = (now.getTime() - orderDate.getTime()) / (1000 * 60 * 60)

        if (hoursDiff < 48 && order.status !== "completed") {
          active.push(order)
        } else {
          previous.push(order)
        }
      })

      setActiveOrders(active)
      setRecurringOrders(recurring)
      setPreviousOrders(previous)

      if (active.length === 0 && recurring.length === 0 && previous.length === 0) {
        console.log("No orders found for user:", identifier)
      }
    } catch (error) {
      console.error("Error loading orders:", error)
      setError("Failed to load your orders. Please refresh the page.")
    } finally {
      setIsLoading(false)
    }
  }

  const createDemoOrder = (userIdentifier: string) => {
    if (!userIdentifier) return

    // Random store selection
    const storeIds = ["store1", "store2", "store3", "store4", "store5"]
    const randomStoreId = storeIds[Math.floor(Math.random() * storeIds.length)]

    // Store details
    const storeDetails = {
      store1: {
        name: "RR Laundry Services",
        address: "24/7 Gandhi Road, Near Bus Stand, Srivilliputhur",
        phone: "+91 98765 43210",
      },
      store2: {
        name: "Clean Express",
        address: "12 Thiruvalluvar Street, Srivilliputhur",
        phone: "+91 87654 32109",
      },
      store3: {
        name: "Sri Andal Laundromat",
        address: "45 Temple Street, Near Andal Temple, Srivilliputhur",
        phone: "+91 76543 21098",
      },
      store4: {
        name: "Quick Wash Express",
        address: "8 Kamaraj Colony, Srivilliputhur",
        phone: "+91 65432 10987",
      },
      store5: {
        name: "Vignesh Laundry Centre",
        address: "Nadaga Salai, Madavar Vilagam, Srivilliputhur",
        phone: "+91 95432 10987",
      },
    }

    const selectedStore = storeDetails[randomStoreId as keyof typeof storeDetails]
    const deliveryPerson = tamilDeliveryPersons[randomStoreId as keyof typeof tamilDeliveryPersons]

    // Create a demo order for testing
    const demoOrder: Order = {
      id:
        "ORD" +
        Math.floor(Math.random() * 10000)
          .toString()
          .padStart(4, "0"),
      date: new Date().toLocaleDateString(),
      status: "pending",
      statusText: "Waiting for pickup",
      items: [
        {
          id: "item1",
          name: "Shirt",
          quantity: 2,
          washType: "Dry Clean",
          price: 120,
        },
        {
          id: "item2",
          name: "Pants",
          quantity: 1,
          washType: "Normal Wash",
          price: 80,
        },
      ],
      store: selectedStore.name,
      storeId: randomStoreId,
      storeAddress: selectedStore.address,
      storePhone: selectedStore.phone,
      total: 200,
      userEmail: userIdentifier,
      address: "Anand Nagar, Krishnankoil, Kalasalingam University, Tamil Nadu, 626126",
      notes: "Demo order for testing",
      paymentMethod: "Cash on Delivery",
      timeSlot: {
        date: new Date().toISOString(),
        formattedDate: "Today",
        startTime: "2:00 PM",
        endTime: "4:00 PM",
        slotId: "slot-" + Math.floor(Math.random() * 1000),
      },
      deliveryPerson: deliveryPerson,
      createdAt: new Date().toISOString(),
    }

    // Save to localStorage
    const userOrdersKey = `orders_${userIdentifier}`
    const existingOrders = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")
    const updatedOrders = [demoOrder, ...existingOrders]
    localStorage.setItem(userOrdersKey, JSON.stringify(updatedOrders))

    // Also save to general orders
    const allOrders = JSON.parse(localStorage.getItem("placedOrders") || "[]")
    localStorage.setItem("placedOrders", JSON.stringify([demoOrder, ...allOrders]))

    // Update state
    setActiveOrders([demoOrder, ...activeOrders])
  }

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn")
    localStorage.removeItem("userName")
    localStorage.removeItem("userEmail")

    // Clear cookies if any
    document.cookie = "isLoggedIn=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"

    router.push("/auth/login")
  }

  const handleCancelOrder = (order: Order) => {
    setOrderToDelete(order)
    setIsDeleteDialogOpen(true)
  }

  const confirmCancelOrder = () => {
    if (!orderToDelete || !userEmail) return

    try {
      // Remove from user-specific orders
      const userOrdersKey = `orders_${userEmail}`
      const userOrders: Order[] = JSON.parse(localStorage.getItem(userOrdersKey) || "[]")
      const updatedUserOrders = userOrders.filter((order) => order.id !== orderToDelete.id)
      localStorage.setItem(userOrdersKey, JSON.stringify(updatedUserOrders))

      // Also remove from general orders
      const allOrders: Order[] = JSON.parse(localStorage.getItem("placedOrders") || "[]")
      const updatedAllOrders = allOrders.filter((order) => order.id !== orderToDelete.id)
      localStorage.setItem("placedOrders", JSON.stringify(updatedAllOrders))

      // Update state
      setActiveOrders(activeOrders.filter((order) => order.id !== orderToDelete.id))
      setRecurringOrders(recurringOrders.filter((order) => order.id !== orderToDelete.id))

      // Show success message
      alert("Order cancelled successfully")
    } catch (error) {
      console.error("Error cancelling order:", error)
      alert("Failed to cancel order. Please try again.")
    } finally {
      setIsDeleteDialogOpen(false)
      setOrderToDelete(null)
    }
  }

  const viewOrderDetails = (orderId: string) => {
    router.push(`/order-tracking?id=${orderId}`)
  }

  const toggleFavoriteStore = (storeId: string) => {
    let updatedFavorites: string[]

    if (favoriteStores.includes(storeId)) {
      updatedFavorites = favoriteStores.filter((id) => id !== storeId)
    } else {
      updatedFavorites = [...favoriteStores, storeId]
    }

    setFavoriteStores(updatedFavorites)
    localStorage.setItem("favoriteStores", JSON.stringify(updatedFavorites))
  }

  const renderOrderCard = (order: Order, isActive: boolean) => {
    return (
      <div key={order.id} className="border rounded-lg p-4 hover:border-blue-200 transition-colors">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-medium">Order #{order.id}</h3>
            <p className="text-sm text-gray-500">Placed on {order.date}</p>
            <div className="flex items-center mt-2 text-sm">
              <Clock className="h-4 w-4 mr-1 text-blue-600" />
              <span>{order.statusText}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge
                variant={
                  order.status === "pending"
                    ? "warning"
                    : order.status === "processing"
                      ? "default"
                      : order.status === "completed"
                        ? "success"
                        : "secondary"
                }
              >
                {order.status === "pending"
                  ? "Pickup Pending"
                  : order.status === "processing"
                    ? "In Progress"
                    : order.status === "completed"
                      ? "Completed"
                      : "Unknown Status"}
              </Badge>

              {order.isRecurring && (
                <Badge variant="outline" className="flex items-center">
                  <RefreshCw className="h-3 w-3 mr-1" />
                  {order.recurringFrequency}
                </Badge>
              )}
            </div>
            <div className="mt-2 text-sm text-gray-600">
              <p>Store: {order.store}</p>
              <p>Delivery: {order.deliveryPerson?.name}</p>
              <p>Total: ₹{order.total.toFixed(2)}</p>
              <p className="mt-1">Items: {order.items.reduce((sum, item) => sum + item.quantity, 0)}</p>
              {order.timeSlot && (
                <p>
                  Pickup:{" "}
                  {typeof order.timeSlot === "string"
                    ? order.timeSlot
                    : `${order.timeSlot.formattedDate}, ${order.timeSlot.startTime} - ${order.timeSlot.endTime}`}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Button variant="outline" size="sm" onClick={() => viewOrderDetails(order.id)}>
              <Eye className="h-4 w-4 mr-1" />
              View Details
            </Button>
            {isActive && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => handleCancelOrder(order)}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className={favoriteStores.includes(order.storeId) ? "text-yellow-600" : ""}
              onClick={() => toggleFavoriteStore(order.storeId)}
            >
              <Star className={`h-4 w-4 mr-1 ${favoriteStores.includes(order.storeId) ? "fill-yellow-400" : ""}`} />
              {favoriteStores.includes(order.storeId) ? "Favorited" : "Favorite Store"}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {userName.split(" ")[0]}</h1>
          <p className="text-gray-500">Manage your laundry orders and account</p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-wrap gap-2">
          <Link href="/clothes-selection">
            <Button>New Order</Button>
          </Link>
          <Button variant="outline" onClick={() => setShowGarmentAnalyzer(!showGarmentAnalyzer)}>
            <Shirt className="h-4 w-4 mr-2" />
            {showGarmentAnalyzer ? "Hide Analyzer" : "Garment Analyzer"}
          </Button>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Garment Analyzer (integrated directly in dashboard) */}
      {showGarmentAnalyzer && (
        <div className="mb-8">
          <GarmentAnalyzer />
        </div>
      )}

      {/* Loyalty Points Card */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-full mr-4">
                <Sparkles className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Your Loyalty Points</h3>
                <p className="text-gray-600">Earn points with every order and redeem for discounts</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <div className="text-3xl font-bold">{loyaltyPoints}</div>
              <p className="text-sm text-gray-500">Worth ₹{(loyaltyPoints / 10).toFixed(2)}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Current Tier: {loyaltyPoints < 500 ? "Silver" : loyaltyPoints < 1000 ? "Gold" : "Platinum"}</span>
              <span>
                {loyaltyPoints < 500
                  ? `${500 - loyaltyPoints} points to Gold`
                  : loyaltyPoints < 1000
                    ? `${1000 - loyaltyPoints} points to Platinum`
                    : "Highest tier reached"}
              </span>
            </div>
            <Progress
              value={
                loyaltyPoints < 500 ? loyaltyPoints / 5 : loyaltyPoints < 1000 ? 50 + (loyaltyPoints - 500) / 10 : 100
              }
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Existing sections */}

        {/* Add this new section */}
        <Card className="col-span-full md:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl flex items-center">
              <Shirt className="h-5 w-5 mr-2" />
              Garment Analyzer
            </CardTitle>
            <CardDescription>Analyze stains and get care recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
              <p className="text-sm">
                Our AI-powered tool can identify stains, detect fabric types, and provide personalized care
                instructions.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col items-center justify-center p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                <Camera className="h-8 w-8 text-blue-500 mb-2" />
                <span className="text-sm font-medium">Take Photo</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                <Upload className="h-8 w-8 text-blue-500 mb-2" />
                <span className="text-sm font-medium">Upload Image</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Link href="/garment-analyzer" className="w-full">
              <Button className="w-full">Open Garment Analyzer</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>

      <Tabs defaultValue="active-orders" className="w-full">
        <TabsList className="grid w-full md:w-auto grid-cols-5 md:inline-flex">
          <TabsTrigger value="active-orders">Active Orders</TabsTrigger>
          <TabsTrigger value="recurring-orders">Recurring</TabsTrigger>
          <TabsTrigger value="previous-orders">Previous Orders</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>

        <TabsContent value="active-orders" className="mt-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  Active Orders
                </CardTitle>
                <CardDescription>Track your current laundry orders</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                    <p className="mt-2 text-gray-500">Loading your orders...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeOrders.length > 0 ? (
                      activeOrders.map((order) => renderOrderCard(order, true))
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-gray-500">You don't have any active orders</p>
                        <Link href="/clothes-selection" className="mt-4 inline-block">
                          <Button variant="outline" size="sm">
                            Place Your First Order
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
              {activeOrders.length > 0 && (
                <CardFooter>
                  <Link href="/clothes-selection" className="w-full">
                    <Button variant="outline" className="w-full">
                      Place New Order
                    </Button>
                  </Link>
                </CardFooter>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recurring-orders" className="mt-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center">
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Recurring Orders
                </CardTitle>
                <CardDescription>Manage your scheduled recurring orders</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                    <p className="mt-2 text-gray-500">Loading your recurring orders...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recurringOrders.length > 0 ? (
                      recurringOrders.map((order) => renderOrderCard(order, true))
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-gray-500">You don't have any recurring orders</p>
                        <p className="text-sm text-gray-500 mt-2">
                          Set up a recurring order to have your laundry picked up automatically on a schedule
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="previous-orders" className="mt-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center">
                  <History className="mr-2 h-5 w-5" />
                  Previous Orders
                </CardTitle>
                <CardDescription>View your order history</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                    <p className="mt-2 text-gray-500">Loading your order history...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {previousOrders.length > 0 ? (
                      previousOrders.map((order) => renderOrderCard(order, false))
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-gray-500">You don't have any previous orders</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subscriptions" className="mt-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Subscriptions</CardTitle>
                <CardDescription>Manage your laundry subscription plans</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">No Active Subscriptions</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Subscribe to a plan to enjoy benefits like priority service, discounted rates, and more.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Explore Subscription Plans</Button>
              </CardFooter>
            </Card>

            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Plan</CardTitle>
                  <CardDescription>Perfect for occasional needs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    ₹599<span className="text-sm font-normal text-gray-500">/month</span>
                  </div>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>4 regular washes</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>48-hour turnaround</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>Free delivery</span>
                    </li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    Subscribe
                  </Button>
                </CardFooter>
              </Card>

              <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Premium Plan</CardTitle>
                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">Popular</span>
                  </div>
                  <CardDescription>Best for regular laundry needs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    ₹999<span className="text-sm font-normal text-gray-500">/month</span>
                  </div>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>8 regular washes</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>24-hour turnaround</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>Free delivery</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>1 premium dry clean</span>
                    </li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">Subscribe</Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Family Plan</CardTitle>
                  <CardDescription>Ideal for households</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    ₹1,999<span className="text-sm font-normal text-gray-500">/month</span>
                  </div>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>15 regular washes</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>24-hour turnaround</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>Priority scheduling</span>
                    </li>
                    <li className="flex items-center">
                      <Star className="h-4 w-4 mr-2 text-blue-600" />
                      <span>2 premium dry cleans</span>
                    </li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    Subscribe
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="account" className="mt-6">
          <ProfileSettings />
        </TabsContent>
      </Tabs>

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

