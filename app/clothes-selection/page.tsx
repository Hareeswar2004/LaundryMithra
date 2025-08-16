"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Shirt,
  PenIcon as Pants,
  ShirtIcon as Tshirt,
  FootprintsIcon as Socks,
  Plus,
  Minus,
  ShoppingCart,
  Bed,
  Bookmark,
  Sparkles,
  Home,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

// Define clothing item types
type ClothingItem = {
  id: string
  name: string
  icon: React.ReactNode
  price: {
    regular: number
    dry: number
  }
  category: "regular" | "premium" | "household" | "traditional"
}

// Define cart item type
type CartItem = {
  itemId: string
  quantity: number
  washType: "regular" | "dry"
}

export default function ClothesSelectionPage() {
  const router = useRouter()
  const { toast } = useToast()

  // Check authentication on page load
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"
    if (!isLoggedIn) {
      router.push("/auth/login")
    }
  }, [router])

  // Sample clothing items with reduced Indian pricing
  const clothingItems: ClothingItem[] = [
    // Regular Clothing
    {
      id: "shirt",
      name: "Shirt",
      icon: <Shirt className="h-6 w-6" />,
      price: {
        regular: 25,
        dry: 45,
      },
      category: "regular",
    },
    {
      id: "pants",
      name: "Pants/Trousers",
      icon: <Pants className="h-6 w-6" />,
      price: {
        regular: 30,
        dry: 55,
      },
      category: "regular",
    },
    {
      id: "tshirt",
      name: "T-Shirt",
      icon: <Tshirt className="h-6 w-6" />,
      price: {
        regular: 20,
        dry: 40,
      },
      category: "regular",
    },
    {
      id: "socks",
      name: "Socks (Pair)",
      icon: <Socks className="h-6 w-6" />,
      price: {
        regular: 10,
        dry: 20,
      },
      category: "regular",
    },
    {
      id: "jeans",
      name: "Jeans",
      icon: <Pants className="h-6 w-6" />,
      price: {
        regular: 35,
        dry: 60,
      },
      category: "regular",
    },
    {
      id: "shorts",
      name: "Shorts",
      icon: <Pants className="h-6 w-6" />,
      price: {
        regular: 20,
        dry: 35,
      },
      category: "regular",
    },

    // Traditional Clothing
    {
      id: "saree",
      name: "Saree",
      icon: <Sparkles className="h-6 w-6" />,
      price: {
        regular: 120,
        dry: 200,
      },
      category: "traditional",
    },
    {
      id: "kurta",
      name: "Kurta",
      icon: <Shirt className="h-6 w-6" />,
      price: {
        regular: 60,
        dry: 100,
      },
      category: "traditional",
    },
    {
      id: "dhoti",
      name: "Dhoti/Veshti",
      icon: <Pants className="h-6 w-6" />,
      price: {
        regular: 50,
        dry: 90,
      },
      category: "traditional",
    },
    {
      id: "salwar",
      name: "Salwar Kameez",
      icon: <Shirt className="h-6 w-6" />,
      price: {
        regular: 80,
        dry: 140,
      },
      category: "traditional",
    },

    // Premium Items
    {
      id: "suit",
      name: "Suit (2-piece)",
      icon: <Shirt className="h-6 w-6" />,
      price: {
        regular: 180,
        dry: 250,
      },
      category: "premium",
    },
    {
      id: "blazer",
      name: "Blazer/Jacket",
      icon: <Shirt className="h-6 w-6" />,
      price: {
        regular: 120,
        dry: 180,
      },
      category: "premium",
    },
    {
      id: "dress",
      name: "Formal Dress",
      icon: <Shirt className="h-6 w-6" />,
      price: {
        regular: 100,
        dry: 160,
      },
      category: "premium",
    },
    {
      id: "tie",
      name: "Tie/Scarf",
      icon: <Bookmark className="h-6 w-6" />,
      price: {
        regular: 30,
        dry: 50,
      },
      category: "premium",
    },

    // Household Items
    {
      id: "bedsheet",
      name: "Bedsheet (Single)",
      icon: <Bed className="h-6 w-6" />,
      price: {
        regular: 60,
        dry: 100,
      },
      category: "household",
    },
    {
      id: "bedsheet_double",
      name: "Bedsheet (Double)",
      icon: <Bed className="h-6 w-6" />,
      price: {
        regular: 90,
        dry: 150,
      },
      category: "household",
    },
    {
      id: "curtain",
      name: "Curtain (Per Panel)",
      icon: <Home className="h-6 w-6" />,
      price: {
        regular: 80,
        dry: 130,
      },
      category: "household",
    },
    {
      id: "towel",
      name: "Towel",
      icon: <Home className="h-6 w-6" />,
      price: {
        regular: 40,
        dry: 70,
      },
      category: "household",
    },
    {
      id: "pillow_cover",
      name: "Pillow Cover",
      icon: <Bed className="h-6 w-6" />,
      price: {
        regular: 25,
        dry: 45,
      },
      category: "household",
    },
  ]

  // State for cart items
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState<string>("regular")

  // State for custom item
  const [customItem, setCustomItem] = useState({
    name: "",
    quantity: 1,
    washType: "regular" as "regular" | "dry",
    price: 0,
  })

  // State for loyalty points
  const [loyaltyPoints, setLoyaltyPoints] = useState(0)

  // Load cart and loyalty points on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cartItems")
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        setCart(
          parsedCart.map((item: any) => ({
            itemId: item.id,
            quantity: item.quantity,
            washType: item.washType === "Regular Wash" ? "regular" : "dry",
          })),
        )
      } catch (e) {
        console.error("Error parsing cart:", e)
      }
    }

    // Load loyalty points
    const points = localStorage.getItem("loyaltyPoints")
    if (points) {
      setLoyaltyPoints(Number.parseInt(points, 10))
    }
  }, [])

  // Add item to cart
  const addToCart = (itemId: string, washType: "regular" | "dry") => {
    const existingItemIndex = cart.findIndex((item) => item.itemId === itemId && item.washType === washType)

    if (existingItemIndex >= 0) {
      const updatedCart = [...cart]
      updatedCart[existingItemIndex].quantity += 1
      setCart(updatedCart)
    } else {
      setCart([...cart, { itemId, quantity: 1, washType }])
    }

    toast({
      title: "Item added to cart",
      description: "Your item has been added to the cart.",
      duration: 2000,
    })
  }

  // Remove item from cart
  const removeFromCart = (itemId: string, washType: "regular" | "dry") => {
    const existingItemIndex = cart.findIndex((item) => item.itemId === itemId && item.washType === washType)

    if (existingItemIndex >= 0) {
      const updatedCart = [...cart]
      if (updatedCart[existingItemIndex].quantity > 1) {
        updatedCart[existingItemIndex].quantity -= 1
      } else {
        updatedCart.splice(existingItemIndex, 1)
      }
      setCart(updatedCart)
    }
  }

  // Add custom item to cart
  const addCustomItemToCart = () => {
    if (customItem.name.trim() && customItem.quantity > 0 && customItem.price > 0) {
      const customItemId = `custom-${Date.now()}`

      setCart([
        ...cart,
        {
          itemId: customItemId,
          quantity: customItem.quantity,
          washType: customItem.washType,
        },
      ])

      // Save custom item details to localStorage for retrieval later
      const customItems = JSON.parse(localStorage.getItem("customItems") || "{}")
      customItems[customItemId] = {
        name: customItem.name,
        price: customItem.price,
      }
      localStorage.setItem("customItems", JSON.stringify(customItems))

      // Reset custom item form
      setCustomItem({
        name: "",
        quantity: 1,
        washType: "regular",
        price: 0,
      })

      toast({
        title: "Custom item added",
        description: "Your custom item has been added to the cart.",
        duration: 2000,
      })
    }
  }

  // Calculate total price
  const calculateTotal = () => {
    return cart.reduce((total, cartItem) => {
      // Check if it's a custom item
      if (cartItem.itemId.startsWith("custom-")) {
        const customItems = JSON.parse(localStorage.getItem("customItems") || "{}")
        const customItemDetails = customItems[cartItem.itemId]
        if (customItemDetails) {
          return total + customItemDetails.price * cartItem.quantity
        }
        return total
      }

      // Regular item
      const item = clothingItems.find((i) => i.id === cartItem.itemId)
      if (item) {
        return total + (cartItem.washType === "regular" ? item.price.regular : item.price.dry) * cartItem.quantity
      }
      return total
    }, 0)
  }

  // Get item quantity in cart
  const getItemQuantity = (itemId: string, washType: "regular" | "dry") => {
    const item = cart.find((i) => i.itemId === itemId && i.washType === washType)
    return item ? item.quantity : 0
  }

  // Save cart items to localStorage whenever they change
  useEffect(() => {
    const cartItems = cart
      .map((item) => {
        // Check if it's a custom item
        if (item.itemId.startsWith("custom-")) {
          const customItems = JSON.parse(localStorage.getItem("customItems") || "{}")
          const customItemDetails = customItems[item.itemId]
          if (customItemDetails) {
            return {
              id: item.itemId,
              name: customItemDetails.name,
              quantity: item.quantity,
              washType: item.washType === "regular" ? "Regular Wash" : "Dry Clean",
              price: customItemDetails.price,
            }
          }
          return null
        }

        // Regular item
        const clothingItem = clothingItems.find((c) => c.id === item.itemId)
        if (!clothingItem) return null

        return {
          id: item.itemId,
          name: clothingItem.name,
          quantity: item.quantity,
          washType: item.washType === "regular" ? "Regular Wash" : "Dry Clean",
          price: item.washType === "regular" ? clothingItem.price.regular : clothingItem.price.dry,
        }
      })
      .filter(Boolean)

    localStorage.setItem("cartItems", JSON.stringify(cartItems))
  }, [cart])

  // Filter items by category
  const filteredItems = clothingItems.filter((item) =>
    activeCategory === "all" ? true : item.category === activeCategory,
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Laundry Mithra - Select Your Clothes</h1>
        <p className="text-gray-500">Choose the items you want to have cleaned</p>

        {/* Loyalty Points Display */}
        <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex items-center">
          <Sparkles className="h-5 w-5 text-blue-600 mr-2" />
          <div>
            <p className="font-medium">Your Loyalty Points: {loyaltyPoints}</p>
            <p className="text-sm text-gray-600">Earn 10 points for every ₹100 spent</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Tabs defaultValue="regular" className="w-full" onValueChange={setActiveCategory}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="regular">Regular</TabsTrigger>
              <TabsTrigger value="traditional">Traditional</TabsTrigger>
              <TabsTrigger value="premium">Premium</TabsTrigger>
              <TabsTrigger value="household">Household</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
            </TabsList>

            <TabsContent value="regular" className="mt-6">
              <div className="grid gap-6">
                {filteredItems.map((item) => (
                  <Card key={item.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center">
                        <div className="mr-2">{item.icon}</div>
                        <CardTitle>{item.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Regular Wash</h3>
                              <p className="text-sm text-gray-500">₹{item.price.regular.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "regular")}
                                disabled={getItemQuantity(item.id, "regular") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "regular")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "regular")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "regular")}>
                            Add to Cart
                          </Button>
                        </div>

                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Dry Clean</h3>
                              <p className="text-sm text-gray-500">₹{item.price.dry.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "dry")}
                                disabled={getItemQuantity(item.id, "dry") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "dry")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "dry")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "dry")}>
                            Add to Cart
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="traditional" className="mt-6">
              <div className="grid gap-6">
                {filteredItems.map((item) => (
                  <Card key={item.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center">
                        <div className="mr-2">{item.icon}</div>
                        <CardTitle>{item.name}</CardTitle>
                        {item.category === "traditional" && (
                          <Badge variant="outline" className="ml-2">
                            Traditional
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Regular Wash</h3>
                              <p className="text-sm text-gray-500">₹{item.price.regular.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "regular")}
                                disabled={getItemQuantity(item.id, "regular") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "regular")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "regular")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "regular")}>
                            Add to Cart
                          </Button>
                        </div>

                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Dry Clean</h3>
                              <p className="text-sm text-gray-500">₹{item.price.dry.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "dry")}
                                disabled={getItemQuantity(item.id, "dry") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "dry")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "dry")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "dry")}>
                            Add to Cart
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="premium" className="mt-6">
              <div className="grid gap-6">
                {filteredItems.map((item) => (
                  <Card key={item.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center">
                        <div className="mr-2">{item.icon}</div>
                        <CardTitle>{item.name}</CardTitle>
                        {item.category === "premium" && (
                          <Badge className="ml-2 bg-purple-100 text-purple-800 hover:bg-purple-100">Premium</Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Regular Wash</h3>
                              <p className="text-sm text-gray-500">₹{item.price.regular.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "regular")}
                                disabled={getItemQuantity(item.id, "regular") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "regular")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "regular")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "regular")}>
                            Add to Cart
                          </Button>
                        </div>

                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Dry Clean</h3>
                              <p className="text-sm text-gray-500">₹{item.price.dry.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "dry")}
                                disabled={getItemQuantity(item.id, "dry") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "dry")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "dry")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "dry")}>
                            Add to Cart
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="household" className="mt-6">
              <div className="grid gap-6">
                {filteredItems.map((item) => (
                  <Card key={item.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center">
                        <div className="mr-2">{item.icon}</div>
                        <CardTitle>{item.name}</CardTitle>
                        {item.category === "household" && (
                          <Badge variant="secondary" className="ml-2">
                            Household
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Regular Wash</h3>
                              <p className="text-sm text-gray-500">₹{item.price.regular.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "regular")}
                                disabled={getItemQuantity(item.id, "regular") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "regular")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "regular")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "regular")}>
                            Add to Cart
                          </Button>
                        </div>

                        <div className="border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h3 className="font-medium">Dry Clean</h3>
                              <p className="text-sm text-gray-500">₹{item.price.dry.toFixed(2)} per item</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => removeFromCart(item.id, "dry")}
                                disabled={getItemQuantity(item.id, "dry") === 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span>{getItemQuantity(item.id, "dry")}</span>
                              <Button variant="outline" size="icon" onClick={() => addToCart(item.id, "dry")}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <Button variant="outline" className="w-full" onClick={() => addToCart(item.id, "dry")}>
                            Add to Cart
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="custom" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Add Custom Item</CardTitle>
                  <CardDescription>Specify details for items not in our common list</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="item-name">Item Name</Label>
                      <Input
                        id="item-name"
                        placeholder="e.g., Kurta, Saree, etc."
                        value={customItem.name}
                        onChange={(e) => setCustomItem({ ...customItem, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity</Label>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            setCustomItem({ ...customItem, quantity: Math.max(1, customItem.quantity - 1) })
                          }
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                          id="quantity"
                          type="number"
                          min="1"
                          value={customItem.quantity}
                          onChange={(e) =>
                            setCustomItem({ ...customItem, quantity: Number.parseInt(e.target.value) || 1 })
                          }
                          className="w-20 text-center"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setCustomItem({ ...customItem, quantity: customItem.quantity + 1 })}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price">Estimated Price (₹)</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="1"
                        value={customItem.price}
                        onChange={(e) =>
                          setCustomItem({ ...customItem, price: Number.parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Wash Type</Label>
                      <RadioGroup
                        defaultValue={customItem.washType}
                        onValueChange={(value) =>
                          setCustomItem({ ...customItem, washType: value as "regular" | "dry" })
                        }
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="regular" id="regular" />
                          <Label htmlFor="regular">Regular Wash</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="dry" id="dry" />
                          <Label htmlFor="dry">Dry Clean</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={addCustomItemToCart}
                    disabled={!customItem.name || customItem.quantity < 1 || customItem.price <= 0}
                  >
                    Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingCart className="mr-2 h-5 w-5" />
                Your Cart
              </CardTitle>
              <CardDescription>
                {cart.length === 0
                  ? "Your cart is empty"
                  : `${cart.reduce((total, item) => total + item.quantity, 0)} items in your cart`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-gray-500">Add some items to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((cartItem, index) => {
                    // Check if it's a custom item
                    if (cartItem.itemId.startsWith("custom-")) {
                      const customItems = JSON.parse(localStorage.getItem("customItems") || "{}")
                      const customItemDetails = customItems[cartItem.itemId]
                      if (customItemDetails) {
                        return (
                          <div key={index} className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{customItemDetails.name}</p>
                              <p className="text-sm text-gray-500">
                                {cartItem.washType === "regular" ? "Regular Wash" : "Dry Clean"} x {cartItem.quantity}
                              </p>
                            </div>
                            <p>₹{(customItemDetails.price * cartItem.quantity).toFixed(2)}</p>
                          </div>
                        )
                      }
                      return null
                    }

                    // Regular item
                    const item = clothingItems.find((i) => i.id === cartItem.itemId)
                    if (!item) return null

                    return (
                      <div key={index} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-gray-500">
                            {cartItem.washType === "regular" ? "Regular Wash" : "Dry Clean"} x {cartItem.quantity}
                          </p>
                        </div>
                        <p>
                          ₹
                          {(
                            (cartItem.washType === "regular" ? item.price.regular : item.price.dry) * cartItem.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    )
                  })}

                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between items-center font-medium">
                      <p>Total</p>
                      <p>₹{calculateTotal().toFixed(2)}</p>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      You'll earn {Math.floor(calculateTotal() / 10)} loyalty points with this order
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Link href={cart.length > 0 ? "/time-slot" : "#"} className="w-full">
                <Button disabled={cart.length === 0} className="w-full">
                  Proceed to Time Slot
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Special Offers Section */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="mr-2 h-5 w-5" />
                Special Offers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-lg p-3 bg-green-50 dark:bg-green-900/20">
                  <p className="font-medium text-green-800 dark:text-green-300">First Order Discount</p>
                  <p className="text-sm text-gray-600">Get 15% off on your first order!</p>
                </div>
                <div className="border rounded-lg p-3 bg-blue-50 dark:bg-blue-900/20">
                  <p className="font-medium text-blue-800 dark:text-blue-300">Bulk Order Discount</p>
                  <p className="text-sm text-gray-600">10% off on orders above ₹1000</p>
                </div>
                <div className="border rounded-lg p-3 bg-purple-50 dark:bg-purple-900/20">
                  <p className="font-medium text-purple-800 dark:text-purple-300">Premium Service</p>
                  <p className="text-sm text-gray-600">Free pickup and delivery for premium items</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

