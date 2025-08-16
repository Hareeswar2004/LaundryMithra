"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"
import { MapPin, Truck, Phone, Navigation, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

type Coordinates = {
  lat: number
  lng: number
}

type EnhancedMapProps = {
  userLocation?: Coordinates
  deliveryPersonLocation?: Coordinates
  showDeliveryPerson?: boolean
  zoom?: number
  className?: string
  onMapClick?: (coords: Coordinates) => void
  showProgress?: boolean
  eta?: string
  status?: string
  deliveryPersonName?: string
  deliveryPersonPhone?: string
}

export default function EnhancedMap({
  userLocation = { lat: 9.51, lng: 77.63 }, // Default to Srivilliputhur coordinates
  deliveryPersonLocation = { lat: 9.515, lng: 77.625 },
  showDeliveryPerson = true,
  zoom = 15,
  className = "",
  onMapClick,
  showProgress = true,
  eta = "15 mins",
  status = "On the way",
  deliveryPersonName = "Murugan",
  deliveryPersonPhone = "+91 98765 43210",
}: EnhancedMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapSize, setMapSize] = useState({ width: 0, height: 0 })
  const [currentZoom, setCurrentZoom] = useState(zoom)
  const [showTooltip, setShowTooltip] = useState<string | null>(null)
  const [deliveryPath, setDeliveryPath] = useState<Coordinates[]>([])
  const [animationProgress, setAnimationProgress] = useState(0)
  const [showInfoCard, setShowInfoCard] = useState(false)
  const animationRef = useRef<NodeJS.Timeout | null>(null)
  const [mapCenter, setMapCenter] = useState<Coordinates>({
    lat: (userLocation.lat + deliveryPersonLocation.lat) / 2,
    lng: (userLocation.lng + deliveryPersonLocation.lng) / 2,
  })

  // Calculate map dimensions on mount and resize
  useEffect(() => {
    const updateMapSize = () => {
      if (mapRef.current) {
        setMapSize({
          width: mapRef.current.offsetWidth,
          height: mapRef.current.offsetHeight,
        })
      }
    }

    updateMapSize()
    window.addEventListener("resize", updateMapSize)
    return () => window.removeEventListener("resize", updateMapSize)
  }, [])

  // Update map center when locations change
  useEffect(() => {
    // Calculate the midpoint between user and delivery person
    const midLat = (userLocation.lat + deliveryPersonLocation.lat) / 2
    const midLng = (userLocation.lng + deliveryPersonLocation.lng) / 2

    setMapCenter({ lat: midLat, lng: midLng })

    // Adjust zoom level based on distance between points
    const latDiff = Math.abs(userLocation.lat - deliveryPersonLocation.lat)
    const lngDiff = Math.abs(userLocation.lng - deliveryPersonLocation.lng)
    const maxDiff = Math.max(latDiff, lngDiff)

    // Adjust zoom based on distance (smaller zoom value = more zoomed out)
    const newZoom = maxDiff > 0.02 ? 10 : maxDiff > 0.01 ? 13 : 15
    setCurrentZoom(newZoom)
  }, [userLocation, deliveryPersonLocation])

  // Generate a realistic path between delivery person and user location - only once on mount
  useEffect(() => {
    // Create a more realistic path with waypoints
    const generatePath = () => {
      const path: Coordinates[] = []
      const steps = 20 // Number of points in the path

      // Start from delivery person location
      path.push({ ...deliveryPersonLocation })

      // Generate waypoints with some randomness to simulate roads
      for (let i = 1; i < steps; i++) {
        const progress = i / steps

        // Interpolate between delivery person location and user location
        let lat = deliveryPersonLocation.lat + (userLocation.lat - deliveryPersonLocation.lat) * progress
        let lng = deliveryPersonLocation.lng + (userLocation.lng - deliveryPersonLocation.lng) * progress

        // Add some randomness to simulate roads
        // More randomness in the middle of the path, less at the beginning and end
        const randomFactor = Math.sin(progress * Math.PI) * 0.0005
        lat += (Math.random() - 0.5) * randomFactor
        lng += (Math.random() - 0.5) * randomFactor

        path.push({ lat, lng })
      }

      // End at user location
      path.push({ ...userLocation })

      return path
    }

    // Only generate the path once on mount
    setDeliveryPath(generatePath())
  }, [userLocation, deliveryPersonLocation])

  // Animate delivery person along the path
  useEffect(() => {
    if (!showDeliveryPerson || !deliveryPath.length) return

    // Clear any existing interval
    if (animationRef.current) {
      clearInterval(animationRef.current)
    }

    animationRef.current = setInterval(() => {
      setAnimationProgress((prev) => {
        const newProgress = prev + 0.5
        return newProgress > 100 ? 0 : newProgress
      })
    }, 200)

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current)
      }
    }
  }, [showDeliveryPerson, deliveryPath.length])

  // Handle map click
  const handleMapClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!mapRef.current || !onMapClick) return

      const rect = mapRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Convert pixel coordinates to lat/lng using the current map center
      const latPerPixel = 0.0001 * (20 / currentZoom)
      const lngPerPixel = 0.0001 * (20 / currentZoom)

      const lat = mapCenter.lat - (y - mapSize.height / 2) * latPerPixel
      const lng = mapCenter.lng + (x - mapSize.width / 2) * lngPerPixel

      onMapClick({ lat, lng })
    },
    [mapSize, currentZoom, onMapClick, mapCenter],
  )

  // Calculate position on map (improved algorithm)
  const getPositionStyle = useCallback(
    (coords: Coordinates) => {
      // Calculate position relative to map center
      const latDiff = coords.lat - mapCenter.lat
      const lngDiff = coords.lng - mapCenter.lng

      // Convert to percentage position on the map
      // Adjust the scaling factor based on zoom level
      const scaleFactor = 5000 / currentZoom

      const left = 50 + lngDiff * scaleFactor
      const top = 50 - latDiff * scaleFactor

      // Ensure the markers stay within the visible area (5% margin)
      const clampedLeft = Math.max(5, Math.min(95, left))
      const clampedTop = Math.max(5, Math.min(95, top))

      return {
        left: `${clampedLeft}%`,
        top: `${clampedTop}%`,
      }
    },
    [currentZoom, mapCenter],
  )

  // Get current position of delivery person based on animation progress
  const getDeliveryPersonPosition = useCallback(() => {
    if (!deliveryPath.length) return getPositionStyle(deliveryPersonLocation)

    const pathIndex = Math.floor((deliveryPath.length - 1) * (animationProgress / 100))
    const nextPathIndex = Math.min(pathIndex + 1, deliveryPath.length - 1)

    // Interpolate between path points for smoother animation
    const subProgress = (animationProgress / 100) * (deliveryPath.length - 1) - pathIndex

    const currentPoint = deliveryPath[pathIndex]
    const nextPoint = deliveryPath[nextPathIndex]

    const interpolatedLat = currentPoint.lat + (nextPoint.lat - currentPoint.lat) * subProgress
    const interpolatedLng = currentPoint.lng + (nextPoint.lng - currentPoint.lng) * subProgress

    return getPositionStyle({ lat: interpolatedLat, lng: interpolatedLng })
  }, [deliveryPath, animationProgress, deliveryPersonLocation, getPositionStyle])

  // Handle zoom in/out
  const handleZoomIn = useCallback(() => {
    setCurrentZoom((prev) => Math.min(prev * 1.5, 30))
  }, [])

  const handleZoomOut = useCallback(() => {
    setCurrentZoom((prev) => Math.max(prev / 1.5, 5))
  }, [])

  // Reset view to show both markers
  const handleResetView = useCallback(() => {
    setMapCenter({
      lat: (userLocation.lat + deliveryPersonLocation.lat) / 2,
      lng: (userLocation.lng + deliveryPersonLocation.lng) / 2,
    })

    // Calculate appropriate zoom level
    const latDiff = Math.abs(userLocation.lat - deliveryPersonLocation.lat)
    const lngDiff = Math.abs(userLocation.lng - deliveryPersonLocation.lng)
    const maxDiff = Math.max(latDiff, lngDiff)

    // Adjust zoom based on distance
    const newZoom = maxDiff > 0.02 ? 10 : maxDiff > 0.01 ? 13 : 15
    setCurrentZoom(newZoom)
  }, [userLocation, deliveryPersonLocation])

  // Calculate delivery progress
  const calculateDeliveryProgress = useCallback(() => {
    if (!showDeliveryPerson) return 0

    // Calculate distance between delivery person and user
    const dx = deliveryPersonLocation.lng - userLocation.lng
    const dy = deliveryPersonLocation.lat - userLocation.lat
    const distanceToUser = Math.sqrt(dx * dx + dy * dy)

    // Calculate total distance (fixed value for simplicity)
    const totalDistance = 0.02 // Approximate distance in coordinates

    // Calculate progress percentage
    const progress = 100 - (distanceToUser / totalDistance) * 100

    return Math.min(Math.max(progress, 0), 100)
  }, [deliveryPersonLocation, userLocation, showDeliveryPerson])

  // Generate streets - memoized to prevent re-renders
  const streets = useCallback(() => {
    const streetElements = []

    // Main roads
    streetElements.push(
      <div key="main-road-h" className="absolute h-1.5 bg-gray-300 dark:bg-gray-600 w-full" style={{ top: "50%" }} />,
      <div key="main-road-v" className="absolute w-1.5 bg-gray-300 dark:bg-gray-600 h-full" style={{ left: "50%" }} />,
    )

    // Secondary roads
    for (let i = 1; i < 4; i++) {
      streetElements.push(
        <div
          key={`h-road-${i}`}
          className="absolute h-0.5 bg-gray-200 dark:bg-gray-700 w-full"
          style={{ top: `${25 * i}%` }}
        />,
        <div
          key={`v-road-${i}`}
          className="absolute w-0.5 bg-gray-200 dark:bg-gray-700 h-full"
          style={{ left: `${25 * i}%` }}
        />,
      )
    }

    return streetElements
  }, [])

  // Toggle info card
  const toggleInfoCard = useCallback(() => {
    setShowInfoCard((prev) => !prev)
  }, [])

  return (
    <div
      ref={mapRef}
      className={cn("relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden", className)}
      style={{ height: "400px" }}
      onClick={handleMapClick}
    >
      {/* Map Background */}
      <div className="absolute inset-0 bg-[#f8f9fa] dark:bg-gray-900">
        {/* Grid Lines */}
        <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`col-${i}`} className="border-r border-gray-300/20 dark:border-gray-700/20 h-full"></div>
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`row-${i}`} className="border-b border-gray-300/20 dark:border-gray-700/20 w-full"></div>
          ))}
        </div>

        {/* Streets */}
        {streets()}
      </div>

      {/* Map Center Indicator */}
      <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-gray-400 z-10 opacity-50"></div>

      {/* User Location Marker */}
      <div
        className="absolute flex flex-col items-center z-30"
        style={getPositionStyle(userLocation)}
        onMouseEnter={() => setShowTooltip("user")}
        onMouseLeave={() => setShowTooltip(null)}
      >
        <div className="h-6 w-6 bg-blue-600/30 rounded-full animate-ping absolute"></div>
        <div className="h-5 w-5 bg-blue-600 rounded-full relative"></div>
        <MapPin className="h-8 w-8 text-blue-600 -mt-3" />
        <div className="bg-white dark:bg-gray-800 px-2 py-1 rounded text-xs shadow z-20 mt-1 font-semibold">
          <p className="font-medium">Your Location</p>
        </div>
      </div>

      {/* Delivery Person Marker */}
      {showDeliveryPerson && (
        <div
          className="absolute w-10 h-10 bg-green-600 rounded-full border-2 border-white flex items-center justify-center text-white z-30 transition-all duration-300 ease-in-out shadow-md"
          style={getDeliveryPersonPosition()}
          onMouseEnter={() => setShowTooltip("delivery")}
          onMouseLeave={() => setShowTooltip(null)}
        >
          <Truck className="h-6 w-6" />
          {showTooltip === "delivery" && (
            <div className="absolute top-full mt-2 bg-white dark:bg-gray-800 px-3 py-2 rounded text-xs shadow whitespace-nowrap z-30 w-max">
              <p className="font-medium">{deliveryPersonName}</p>
              <p className="text-gray-500 mt-1">ETA: {eta}</p>
              <p className="text-gray-500 flex items-center mt-1">
                <Phone className="h-3 w-3 mr-1" /> {deliveryPersonPhone}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Path between delivery person and user */}
      {showDeliveryPerson && deliveryPath.length > 0 && (
        <svg className="absolute inset-0 w-full h-full z-20 pointer-events-none" style={{ overflow: "visible" }}>
          <path
            d={`M ${deliveryPath.map((point) => `${getPositionStyle(point).left} ${getPositionStyle(point).top}`).join(" L ")}`}
            stroke="#10b981"
            strokeWidth="3"
            strokeDasharray="5,5"
            fill="none"
          />
        </svg>
      )}

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-md flex flex-col space-y-2">
        <Button variant="ghost" size="icon" onClick={handleZoomIn} className="h-8 w-8">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M12 5v14M5 12h14"></path>
          </svg>
        </Button>
        <Button variant="ghost" size="icon" onClick={handleZoomOut} className="h-8 w-8">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M5 12h14"></path>
          </svg>
        </Button>
        <Button variant="ghost" size="icon" onClick={handleResetView} className="h-8 w-8">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleInfoCard} className="h-8 w-8">
          <Info className="h-4 w-4" />
        </Button>
      </div>

      {/* Compass */}
      <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 p-2 rounded-full shadow-md">
        <Navigation className="h-5 w-5 text-gray-600 dark:text-gray-300" />
      </div>

      {/* Delivery Progress */}
      {showProgress && (
        <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-md w-64">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium">Delivery Status</span>
            <Badge variant="outline" className="font-medium">
              {status}
            </Badge>
          </div>
          <Progress value={calculateDeliveryProgress()} className="h-2 mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Pickup</span>
            <span className="font-medium">ETA: {eta}</span>
            <span>Delivery</span>
          </div>
        </div>
      )}

      {/* Info Card */}
      {showInfoCard && (
        <Card className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 z-30 shadow-lg">
          <div className="p-4">
            <h3 className="font-medium mb-3">Delivery Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-medium">{status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Estimated Arrival:</span>
                <span className="font-medium">{eta}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Person:</span>
                <span className="font-medium">{deliveryPersonName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Contact:</span>
                <span className="font-medium">{deliveryPersonPhone}</span>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={toggleInfoCard}>
              Close
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

