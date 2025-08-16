"use client"

import { useState, useEffect } from "react"
import { MapPin, Star, Navigation, Search, Info, Layers, Plus, Minus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type Store = {
  id: string
  name: string
  lat: number
  lng: number
  rating?: number
  distance?: string
  features?: string[]
  address?: string
  reviewCount?: number
}

type StoresMapProps = {
  stores: Store[]
  selectedStoreId?: string
  userLocation?: { lat: number; lng: number }
  onSelect?: (storeId: string) => void
  className?: string
}

// Default stores data including Vignesh Laundry Services
const defaultStores: Store[] = [
  {
    id: "1",
    name: "Vignesh Laundry Services",
    lat: 9.515,
    lng: 77.634,
    rating: 4.8,
    distance: "0.5 km",
    features: ["Express Service", "Eco-Friendly", "Free Pickup"],
    address: "123 Main St, Srivilliputhur",
    reviewCount: 156,
  },
  {
    id: "2",
    name: "Sri Laundry",
    lat: 9.508,
    lng: 77.628,
    rating: 4.5,
    distance: "0.8 km",
    features: ["Dry Cleaning", "Ironing", "Stain Removal"],
    address: "45 Temple Rd, Srivilliputhur",
    reviewCount: 89,
  },
  {
    id: "3",
    name: "Quick Wash",
    lat: 9.518,
    lng: 77.625,
    rating: 4.2,
    distance: "1.2 km",
    features: ["24/7 Service", "Bulk Orders"],
    address: "78 Market St, Srivilliputhur",
    reviewCount: 64,
  },
  {
    id: "4",
    name: "Premium Laundry",
    lat: 9.505,
    lng: 77.64,
    rating: 4.7,
    distance: "1.5 km",
    features: ["Premium Fabrics", "Home Delivery", "Subscription Plans"],
    address: "22 Gandhi Rd, Srivilliputhur",
    reviewCount: 112,
  },
  {
    id: "5",
    name: "Clean Express",
    lat: 9.522,
    lng: 77.635,
    rating: 4.0,
    distance: "1.8 km",
    features: ["Budget Friendly", "Same Day Service"],
    address: "156 Railway Rd, Srivilliputhur",
    reviewCount: 42,
  },
]

export default function StoresMap({
  stores = defaultStores,
  selectedStoreId,
  userLocation = { lat: 9.512, lng: 77.6312 }, // Default to Srivilliputhur
  onSelect,
  className = "",
}: StoresMapProps) {
  const [hoveredStoreId, setHoveredStoreId] = useState<string | null>(null)
  const [mapZoom, setMapZoom] = useState(15)
  const [mapType, setMapType] = useState<"standard" | "satellite" | "terrain">("standard")
  const [showHelp, setShowHelp] = useState(false)
  const [showStoreList, setShowStoreList] = useState(true)
  const [filteredStores, setFilteredStores] = useState(stores)
  const [searchTerm, setSearchTerm] = useState("")

  // Filter stores based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredStores(stores)
    } else {
      const term = searchTerm.toLowerCase()
      setFilteredStores(
        stores.filter(
          (store) =>
            store.name.toLowerCase().includes(term) ||
            (store.features && store.features.some((f) => f.toLowerCase().includes(term))),
        ),
      )
    }
  }, [searchTerm, stores])

  // Calculate position on map (simplified)
  const getPositionStyle = (coords: { lat: number; lng: number }) => {
    // Center around Srivilliputhur coordinates
    const centerLat = 9.51
    const centerLng = 77.63

    // Calculate percentage position with zoom factor
    const left = 50 + (coords.lng - centerLng) * 10000 * (mapZoom / 15)
    const top = 50 - (coords.lat - centerLat) * 10000 * (mapZoom / 15)

    return {
      left: `${left}%`,
      top: `${top}%`,
    }
  }

  // Generate road network
  const generateRoads = () => {
    // Create a grid of roads
    const roads = []

    // Main roads (thicker)
    for (let i = 1; i < 4; i++) {
      const position = i * 25

      // Horizontal main roads
      roads.push(
        <div
          key={`h-main-${i}`}
          className="absolute h-2 bg-gray-300 dark:bg-gray-600 w-full"
          style={{ top: `${position}%` }}
        />,
      )

      // Vertical main roads
      roads.push(
        <div
          key={`v-main-${i}`}
          className="absolute w-2 bg-gray-300 dark:bg-gray-600 h-full"
          style={{ left: `${position}%` }}
        />,
      )
    }

    // Secondary roads (thinner)
    for (let i = 1; i < 8; i++) {
      const position = i * 12.5

      // Skip positions where main roads are
      if (position % 25 !== 0) {
        // Horizontal secondary roads
        roads.push(
          <div
            key={`h-sec-${i}`}
            className="absolute h-1 bg-gray-200 dark:bg-gray-700 w-full"
            style={{ top: `${position}%` }}
          />,
        )

        // Vertical secondary roads
        roads.push(
          <div
            key={`v-sec-${i}`}
            className="absolute w-1 bg-gray-200 dark:bg-gray-700 h-full"
            style={{ left: `${position}%` }}
          />,
        )
      }
    }

    return roads
  }

  // Handle zoom in/out
  const handleZoomIn = () => {
    setMapZoom((prev) => Math.min(prev * 1.5, 30))
  }

  const handleZoomOut = () => {
    setMapZoom((prev) => Math.max(prev / 1.5, 10))
  }

  // Toggle map type
  const handleMapTypeChange = () => {
    setMapType((current) => (current === "standard" ? "satellite" : current === "satellite" ? "terrain" : "standard"))
  }

  // Show help tooltip on first load
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowHelp(true)

      // Auto-hide after 5 seconds
      const hideTimer = setTimeout(() => {
        setShowHelp(false)
      }, 5000)

      return () => clearTimeout(hideTimer)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden ${className}`}
      style={{ height: "400px" }}
    >
      {/* Map Grid Lines */}
      <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={`col-${i}`} className="border-r border-gray-300/20 dark:border-gray-700/20 h-full"></div>
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={`row-${i}`} className="border-b border-gray-300/20 dark:border-gray-700/20 w-full"></div>
        ))}
      </div>

      {/* Road Network */}
      {generateRoads()}

      {/* User Location Marker */}
      <div className="absolute flex flex-col items-center z-10" style={getPositionStyle(userLocation)}>
        <div className="h-4 w-4 bg-blue-600/30 rounded-full animate-ping absolute"></div>
        <div className="h-3 w-3 bg-blue-600 rounded-full relative"></div>
        <MapPin className="h-6 w-6 text-blue-600 -mt-3" />
        <div className="bg-white dark:bg-gray-800 px-2 py-1 rounded text-xs shadow z-20 mt-1">
          <p className="font-medium">Your Location</p>
        </div>
      </div>

      {/* Store Markers */}
      {filteredStores.map((store) => {
        const isSelected = selectedStoreId === store.id
        const isHovered = hoveredStoreId === store.id
        const isVignesh = store.name.includes("Vignesh")

        return (
          <div
            key={store.id}
            className={`absolute cursor-pointer transition-all duration-300 z-10 ${
              isSelected || isHovered ? "z-20 scale-110" : ""
            }`}
            style={getPositionStyle(store)}
            onClick={() => onSelect && onSelect(store.id)}
            onMouseEnter={() => setHoveredStoreId(store.id)}
            onMouseLeave={() => setHoveredStoreId(null)}
          >
            <div className="flex flex-col items-center">
              <div
                className={`h-6 w-6 rounded-full flex items-center justify-center ${
                  isSelected ? "bg-blue-600" : isVignesh ? "bg-purple-600" : "bg-red-500"
                }`}
              >
                <MapPin className="h-4 w-4 text-white" />
              </div>
              {(isSelected || isHovered) && (
                <Card className="mt-1 shadow-lg z-30 w-48">
                  <CardContent className="p-3">
                    <div className="font-medium text-sm">{store.name}</div>
                    {store.rating && (
                      <div className="flex items-center text-xs mt-1">
                        <Star className="h-3 w-3 text-yellow-400 fill-current mr-1" />
                        <span>
                          {store.rating} ({store.reviewCount || 0} reviews)
                        </span>
                      </div>
                    )}
                    {store.address && <div className="text-xs text-gray-500 mt-1">{store.address}</div>}
                    {store.distance && <div className="text-xs text-gray-500 mt-1">{store.distance}</div>}
                    {store.features && store.features.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {store.features.slice(0, 3).map((feature, idx) => (
                          <Badge key={idx} variant="outline" className="text-[10px] py-0 px-1">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {isHovered && !isSelected && (
                      <Button
                        size="sm"
                        className="w-full mt-2 text-xs"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelect && onSelect(store.id)
                        }}
                      >
                        Select Store
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )
      })}

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-md flex flex-col space-y-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleZoomIn} className="h-8 w-8">
                <Plus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Zoom in</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleZoomOut} className="h-8 w-8">
                <Minus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Zoom out</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleMapTypeChange} className="h-8 w-8">
                <Layers className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Change map type</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => setShowStoreList(!showStoreList)} className="h-8 w-8">
                <Search className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle store list</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Map Legend */}
      <div className="absolute top-4 left-4 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-md max-w-[180px]">
        <div className="text-xs font-semibold mb-2">Map Guide</div>
        <div className="flex items-center text-xs mb-2">
          <div className="h-3 w-3 bg-blue-600 rounded-full mr-2"></div>
          <span>Your Location</span>
        </div>
        <div className="flex items-center text-xs mb-2">
          <div className="h-3 w-3 bg-red-500 rounded-full mr-2"></div>
          <span>Available Stores</span>
        </div>
        <div className="flex items-center text-xs mb-2">
          <div className="h-3 w-3 bg-purple-600 rounded-full mr-2"></div>
          <span>Vignesh Laundry</span>
        </div>
        <div className="flex items-center text-xs">
          <div className="h-3 w-3 bg-blue-600 rounded-full mr-2"></div>
          <span>Selected Store</span>
        </div>
      </div>

      {/* Compass */}
      <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 p-2 rounded-full shadow-md">
        <Navigation className="h-5 w-5 text-gray-600 dark:text-gray-300" />
      </div>

      {/* Store List Sidebar */}
      {showStoreList && (
        <div className="absolute right-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-800 shadow-lg overflow-y-auto p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-medium text-sm">Nearby Stores</h3>
            <Button variant="ghost" size="sm" onClick={() => setShowStoreList(false)}>
              <span className="sr-only">Close</span>
              &times;
            </Button>
          </div>

          <div className="mb-3">
            <input
              type="text"
              placeholder="Search stores..."
              className="w-full p-2 text-sm border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredStores.length === 0 ? (
              <p className="text-sm text-gray-500">No stores found matching your search.</p>
            ) : (
              filteredStores.map((store) => (
                <div
                  key={store.id}
                  className={`p-2 rounded-md cursor-pointer transition-colors ${
                    selectedStoreId === store.id
                      ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                      : "hover:bg-gray-50 dark:hover:bg-gray-700"
                  }`}
                  onClick={() => onSelect && onSelect(store.id)}
                >
                  <div className="font-medium text-sm">{store.name}</div>
                  {store.rating && (
                    <div className="flex items-center text-xs mt-1">
                      <Star className="h-3 w-3 text-yellow-400 fill-current mr-1" />
                      <span>{store.rating}</span>
                    </div>
                  )}
                  {store.distance && <div className="text-xs text-gray-500 mt-1">{store.distance}</div>}
                  {store.features && store.features.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {store.features.slice(0, 2).map((feature, idx) => (
                        <Badge key={idx} variant="outline" className="text-[10px] py-0 px-1">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Help Tooltip */}
      {showHelp && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg z-40 max-w-xs">
          <div className="flex items-start">
            <Info className="h-5 w-5 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-sm mb-1">Nearby Laundry Stores</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                This map shows laundry stores near your location. Click on a store marker to see more details and select
                it for your order.
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Use the controls in the bottom right to zoom and toggle the store list view.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full mt-3 text-xs" onClick={() => setShowHelp(false)}>
            Got it
          </Button>
        </div>
      )}
    </div>
  )
}

