"use client"

import { useState, useEffect } from "react"
import { MapPin, Navigation } from "lucide-react"

type MapProps = {
  stores: {
    id: string
    name: string
    lat: number
    lng: number
  }[]
  selectedStoreId?: string
  onSelect?: (storeId: string) => void
}

export default function StoreMap({ stores, selectedStoreId, onSelect }: MapProps) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  // In a real app, this would use a maps API like Google Maps or Mapbox
  // For demo, we'll simulate the map with a canvas

  useEffect(() => {
    // Simulate getting user location
    // Srivilliputhur coordinates
    setUserLocation({ lat: 9.512, lng: 77.6312 })
  }, [])

  // This is just a placeholder for a real map integration
  return (
    <div className="relative w-full h-full min-h-[300px] bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
      <div className="absolute inset-0 p-4 flex flex-col items-center justify-center text-center">
        <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-md">
          <MapPin className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <h3 className="font-medium mb-1">Map View</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            In a production environment, this would display an interactive map showing store locations in
            Srivilliputhur.
          </p>
          {userLocation && (
            <div className="flex items-center justify-center text-sm text-gray-600 dark:text-gray-300">
              <Navigation className="h-4 w-4 mr-1" />
              <span>
                Your location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {stores.map((store) => (
            <div
              key={store.id}
              className={`p-2 rounded-md text-sm cursor-pointer ${
                selectedStoreId === store.id
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
              }`}
              onClick={() => onSelect && onSelect(store.id)}
            >
              {store.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

