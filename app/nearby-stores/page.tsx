"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, MapPin, Star, Clock, Phone, ThumbsUp, Search, Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

// Import the StoresMap component
import StoresMap from "@/components/stores-map"

// Define store type
type Store = {
  id: string
  name: string
  address: string
  distance: string
  rating: number
  reviewCount: number
  image: string
  estimatedTime: string
  phone: string
  lat: number
  lng: number
  features: string[]
  deliveryPerson: {
    name: string
    phone: string
    rating: number
    image: string
  }
}

export default function NearbyStoresPage() {
  const router = useRouter()
  const { toast } = useToast()
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedStore, setSelectedStore] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [favoriteStores, setFavoriteStores] = useState<string[]>([])
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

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

    setSelectedTimeSlot(JSON.parse(timeSlot))

    // Load favorite stores
    const favorites = JSON.parse(localStorage.getItem("favoriteStores") || "[]")
    setFavoriteStores(favorites)

    setIsLoading(false)
  }, [router, toast])

  // Sample stores data with Srivilliputhur locations
  const stores: Store[] = [
    {
      id: "store1",
      name: "RR Laundry Services",
      address: "24/7 Gandhi Road, Near Bus Stand, Srivilliputhur",
      distance: "0.3 km away",
      rating: 4.8,
      reviewCount: 245,
      image: "/placeholder.svg?height=80&width=80",
      estimatedTime: "30-45 min",
      phone: "+91 98765 43210",
      lat: 9.512,
      lng: 77.6312,
      features: ["Express Service", "Eco-Friendly", "Free Pickup"],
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
      distance: "0.8 km away",
      rating: 4.6,
      reviewCount: 189,
      image: "/placeholder.svg?height=80&width=80",
      estimatedTime: "45-60 min",
      phone: "+91 87654 32109",
      lat: 9.511,
      lng: 77.632,
      features: ["Premium Detergents", "Stain Removal", "Ironing"],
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
      distance: "1.2 km away",
      rating: 4.5,
      reviewCount: 156,
      image: "/placeholder.svg?height=80&width=80",
      estimatedTime: "30-45 min",
      phone: "+91 76543 21098",
      lat: 9.51,
      lng: 77.633,
      features: ["Traditional Cleaning", "Fabric Care", "Bulk Orders"],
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
      distance: "1.5 km away",
      rating: 4.3,
      reviewCount: 112,
      image: "/placeholder.svg?height=80&width=80",
      estimatedTime: "60-75 min",
      phone: "+91 65432 10987",
      lat: 9.509,
      lng: 77.634,
      features: ["24/7 Service", "Quick Turnaround", "Subscription Plans"],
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
      distance: "1.8 km away",
      rating: 4.3,
      reviewCount: 289,
      image: "/placeholder.svg?height=80&width=80",
      estimatedTime: "45-60 min",
      phone: "+91 95432 10987",
      lat: 9.508,
      lng: 77.635,
      features: ["Premium Service", "Delicate Fabrics", "Home Delivery"],
      deliveryPerson: {
        name: "Muthu Selvan",
        phone: "+91 95432 10987",
        rating: 4.4,
        image: "/placeholder.svg?height=60&width=60",
      },
    },
  ]

  // Filter stores based on search query
  const filteredStores = stores.filter(
    (store) =>
      store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.features.some((feature) => feature.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  // Toggle favorite store
  const toggleFavorite = (storeId: string, e: React.MouseEvent) => {
    e.stopPropagation()

    let updatedFavorites: string[]
    if (favoriteStores.includes(storeId)) {
      updatedFavorites = favoriteStores.filter((id) => id !== storeId)
    } else {
      updatedFavorites = [...favoriteStores, storeId]
    }

    setFavoriteStores(updatedFavorites)
    localStorage.setItem("favoriteStores", JSON.stringify(updatedFavorites))
  }

  // Handle store selection
  const handleStoreSelect = (storeId: string) => {
    setSelectedStore(storeId)

    // Scroll to the selected store on the map
    if (mapRef.current) {
      mapRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }

  // Proceed to order confirmation
  const handleProceed = () => {
    if (!selectedStore) {
      toast({
        title: "Store Selection Required",
        description: "Please select a laundry store to continue.",
        variant: "destructive",
      })
      return
    }

    router.push(`/order-confirmation?storeId=${selectedStore}`)
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
            <p className="mt-2 text-gray-500">Loading nearby stores...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Link href="/time-slot" className="flex items-center text-blue-600 hover:text-blue-800">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Time Slot Selection
        </Link>
        <h1 className="text-3xl font-bold mt-4">Nearby Laundry Stores</h1>
        <p className="text-gray-500">
          Select a store for pickup on {selectedTimeSlot?.formattedDate} between {selectedTimeSlot?.startTime} -{" "}
          {selectedTimeSlot?.endTime}
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by store name, location, or features..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" className="ml-2" onClick={() => setSearchQuery("")}>
            Clear
          </Button>
        </div>

        <Card>
          <CardContent className="p-0 overflow-hidden">
            <StoresMap
              stores={filteredStores.map((store) => ({
                id: store.id,
                name: store.name,
                lat: store.lat,
                lng: store.lng,
                rating: store.rating,
                distance: store.distance,
                features: store.features,
              }))}
              selectedStoreId={selectedStore}
              onSelect={handleStoreSelect}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        {filteredStores.length > 0 ? (
          filteredStores.map((store) => (
            <Card
              key={store.id}
              className={`cursor-pointer transition-all ${selectedStore === store.id ? "border-blue-500 ring-2 ring-blue-200" : "hover:border-blue-200"}`}
              onClick={() => handleStoreSelect(store.id)}
            >
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center">
                  <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
                    <div className="relative">
                      <Image
                        src={store.image || "/placeholder.svg"}
                        alt={store.name}
                        width={80}
                        height={80}
                        className="rounded-lg"
                      />
                      <button
                        className="absolute -top-2 -right-2 p-1 bg-white dark:bg-gray-800 rounded-full shadow-md"
                        onClick={(e) => toggleFavorite(store.id, e)}
                      >
                        <Heart
                          className={`h-4 w-4 ${favoriteStores.includes(store.id) ? "fill-red-500 text-red-500" : "text-gray-400"}`}
                        />
                      </button>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div>
                        <h2 className="text-xl font-bold">{store.name}</h2>
                        <div className="flex items-center mt-1">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < Math.floor(store.rating) ? "fill-current" : "stroke-current fill-none"}`}
                              />
                            ))}
                          </div>
                          <span className="ml-2 text-sm text-gray-600">
                            {store.rating} ({store.reviewCount} reviews)
                          </span>
                        </div>
                        <div className="flex items-center mt-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span>{store.address}</span>
                          <span className="mx-2">•</span>
                          <span>{store.distance}</span>
                        </div>
                      </div>
                      <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end">
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>Est. pickup time: {store.estimatedTime}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="h-4 w-4 mr-1" />
                          <span>{store.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        98% on-time delivery
                      </span>
                      {store.features.map((feature, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
              <Search className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium mb-2">No stores found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search criteria</p>
            <Button variant="outline" onClick={() => setSearchQuery("")}>
              Clear Search
            </Button>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        <Button disabled={!selectedStore} className="w-full md:w-auto" onClick={handleProceed}>
          Select Store & Continue
        </Button>
      </div>
    </div>
  )
}

