"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, X, MessageSquare, MinusCircle, Bot, ImageIcon, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Wrap AI SDK imports in try-catch to handle missing API key gracefully
let generateText: any
let openai: any

try {
  // Import AI SDK components
  const aiModule = require("ai")
  const openaiModule = require("@ai-sdk/openai")

  generateText = aiModule.generateText
  openai = openaiModule.openai
} catch (error) {
  console.warn("AI SDK not available or API key missing:", error)

  // Create mock functions if imports fail
  generateText = async () => {
    throw new Error("AI SDK not available")
  }

  openai = () => null
}

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  status: "sending" | "sent" | "delivered" | "read" | "error"
  attachments?: {
    type: "image" | "file"
    url: string
    name?: string
  }[]
}

type ChatContext = "customer-care" | "delivery" | "store"

type ChatHistory = {
  [key: string]: Message[]
}

interface AIChatProps {
  context: ChatContext
  orderDetails?: any
  storeDetails?: any
  deliveryPersonDetails?: any
  onClose?: () => void
  className?: string
  initialMessage?: string
}

export default function AIChat({
  context,
  orderDetails,
  storeDetails,
  deliveryPersonDetails,
  onClose,
  className,
  initialMessage,
}: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isSimulationMode, setIsSimulationMode] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load chat history from localStorage
  useEffect(() => {
    const storedHistory = localStorage.getItem("chatHistory")
    if (storedHistory) {
      try {
        const history = JSON.parse(storedHistory) as ChatHistory
        if (history[context]) {
          setMessages(history[context])
        }
      } catch (error) {
        console.error("Error loading chat history:", error)
      }
    }
  }, [context])

  // Save chat history to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        const storedHistory = localStorage.getItem("chatHistory")
        const history: ChatHistory = storedHistory ? JSON.parse(storedHistory) : {}
        history[context] = messages
        localStorage.setItem("chatHistory", JSON.stringify(history))
      } catch (error) {
        console.error("Error saving chat history:", error)
      }
    }
  }, [messages, context])

  // Set up context-specific initial messages and system prompts
  useEffect(() => {
    if (messages.length === 0) {
      let welcomeMessage = ""

      if (context === "customer-care") {
        welcomeMessage = initialMessage || "Hello! I'm your Laundry Mithra assistant. How can I help you today?"
      } else if (context === "delivery") {
        const name = deliveryPersonDetails?.name || "your delivery person"
        welcomeMessage = initialMessage || `Hi, I'm ${name}. I'll be handling your delivery. How can I assist you?`
      } else if (context === "store") {
        const storeName = storeDetails?.name || "the laundry store"
        welcomeMessage = initialMessage || `Welcome to ${storeName}! How can we help you with your laundry needs?`
      }

      if (welcomeMessage) {
        const initialMsg: Message = {
          id: generateId(),
          role: "assistant",
          content: welcomeMessage,
          timestamp: new Date(),
          status: "delivered",
        }
        setMessages([initialMsg])
      }
    }
  }, [context, initialMessage, deliveryPersonDetails, storeDetails, messages.length])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  // Focus input when chat opens
  useEffect(() => {
    if (!isMinimized) {
      inputRef.current?.focus()
    }
  }, [isMinimized])

  // Generate a unique ID for messages
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2)
  }

  // Get suggested questions based on context
  const getSuggestedQuestions = (): string[] => {
    if (context === "customer-care") {
      return [
        "How do I track my order?",
        "What are your pricing plans?",
        "How do I cancel an order?",
        "Do you offer express service?",
      ]
    } else if (context === "delivery") {
      return [
        "How long until you arrive?",
        "Can you call me when you're close?",
        "Can I change my delivery address?",
        "Do I need to be present for pickup?",
      ]
    } else if (context === "store") {
      return [
        "What are your operating hours?",
        "Do you handle delicate fabrics?",
        "How much does dry cleaning cost?",
        "Do you offer stain removal services?",
      ]
    }
    return []
  }

  const handleSendMessage = async (e?: React.FormEvent, suggestedQuestion?: string) => {
    e?.preventDefault()

    const messageText = suggestedQuestion || input.trim()
    if ((!messageText || isLoading) && !suggestedQuestion) return

    // Hide suggestions after user sends a message
    setShowSuggestions(false)

    // Create a new message
    const newMessage: Message = {
      id: generateId(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
      status: "sending",
    }

    setMessages((prev) => [...prev, newMessage])
    setInput("")
    setIsLoading(true)

    // Simulate typing indicator
    setIsTyping(true)

    try {
      // Create context-specific system prompt
      let systemPrompt = ""

      if (context === "customer-care") {
        systemPrompt = `You are a helpful customer service assistant for Laundry Mithra, an on-demand laundry service platform.
        Answer questions about laundry services, pricing, order status, and website features.
        Be friendly, professional, and concise. If you don't know something specific about a user's order, 
        suggest they check their order details page or contact human support.
        Current date: ${new Date().toLocaleDateString()}`
      } else if (context === "delivery") {
        const name = deliveryPersonDetails?.name || "the delivery person"
        const orderId = orderDetails?.id || "your order"

        systemPrompt = `You are ${name}, a delivery person for Laundry Mithra. 
        You are currently handling order #${orderId}. 
        Respond as if you are the actual delivery person, using first-person pronouns.
        Be friendly, helpful, and provide realistic responses about delivery timing, location, and order status.
        If asked about your location, say you're on the way and will arrive shortly.
        If asked about order details you don't know, apologize and suggest the customer check the order tracking page.`
      } else if (context === "store") {
        const storeName = storeDetails?.name || "the laundry store"

        systemPrompt = `You are a representative of ${storeName}, a laundry service provider on the Laundry Mithra platform.
        Respond as if you are a staff member at the store, using first-person pronouns and speaking on behalf of the store.
        Be friendly, professional, and helpful. Answer questions about laundry services, special requirements, pricing, and store hours.
        If asked about specific order details you don't know, apologize and suggest the customer check their order tracking page.`
      }

      let responseText = ""

      // Update message status to sent
      setMessages((prev) => prev.map((msg) => (msg.id === newMessage.id ? { ...msg, status: "sent" } : msg)))

      try {
        // Try to use the OpenAI API if available
        const { text } = await generateText({
          model: openai("gpt-4o"),
          prompt: messageText,
          system: systemPrompt,
          temperature: 0.7,
          maxTokens: 500,
        })
        responseText = text
        setIsSimulationMode(false)
      } catch (apiError) {
        // Fallback to simulated responses if API is not available
        console.log("Using fallback response mechanism", apiError)
        setIsSimulationMode(true)
        responseText = generateSimulatedResponse(messageText, context, {
          deliveryPersonName: deliveryPersonDetails?.name,
          storeName: storeDetails?.name,
          orderId: orderDetails?.id,
          previousMessages: messages,
        })
      }

      // Simulate typing delay based on response length
      const typingDelay = Math.min(1000 + responseText.length * 10, 3000)
      await new Promise((resolve) => setTimeout(resolve, typingDelay))
      setIsTyping(false)

      // Create assistant response
      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
        status: "delivered",
      }

      setMessages((prev) => [...prev, assistantMessage])

      // Update user message status to read
      setMessages((prev) => prev.map((msg) => (msg.id === newMessage.id ? { ...msg, status: "read" } : msg)))
    } catch (error) {
      console.error("Error generating response:", error)

      // Update message status to error
      setMessages((prev) => prev.map((msg) => (msg.id === newMessage.id ? { ...msg, status: "error" } : msg)))

      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
          timestamp: new Date(),
          status: "delivered",
        },
      ])
    } finally {
      setIsLoading(false)
      setIsTyping(false)
    }
  }

  const handleFileUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // For demo purposes, we'll just create a placeholder URL
    // In a real app, you would upload the file to a server
    const file = files[0]
    const fileType = file.type.startsWith("image/") ? "image" : "file"
    const fileUrl = URL.createObjectURL(file)

    // Create a new message with the attachment
    const newMessage: Message = {
      id: generateId(),
      role: "user",
      content: fileType === "image" ? "I've sent an image." : `I've sent a file: ${file.name}`,
      timestamp: new Date(),
      status: "sent",
      attachments: [
        {
          type: fileType,
          url: fileUrl,
          name: file.name,
        },
      ],
    }

    setMessages((prev) => [...prev, newMessage])

    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }

    // Simulate a response
    setIsLoading(true)
    setIsTyping(true)

    setTimeout(() => {
      const responseText =
        fileType === "image"
          ? "Thanks for sharing the image. I'll analyze it and provide assistance based on what I see."
          : `Thanks for sharing the file "${file.name}". I'll take a look at it and get back to you.`

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
        status: "delivered",
      }

      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
      setIsTyping(false)
    }, 2000)
  }

  // Function to generate simulated responses without API
  const generateSimulatedResponse = (
    message: string,
    chatContext: ChatContext,
    details: {
      deliveryPersonName?: string
      storeName?: string
      orderId?: string
      previousMessages?: Message[]
    },
  ): string => {
    const lowerMessage = message.toLowerCase()
    const previousMessages = details.previousMessages || []

    // Check for conversation context from previous messages
    const hasAskedAboutHours = previousMessages.some(
      (msg) => msg.role === "user" && msg.content.toLowerCase().includes("hour"),
    )

    const hasAskedAboutLocation = previousMessages.some(
      (msg) =>
        (msg.role === "user" && msg.content.toLowerCase().includes("where")) ||
        msg.content.toLowerCase().includes("location"),
    )

    // Common responses for all contexts
    if (lowerMessage.includes("hello") || lowerMessage.includes("hi")) {
      return `Hello! How can I help you today?`
    }

    if (lowerMessage.includes("thank")) {
      return "You're welcome! Is there anything else I can help you with?"
    }

    if (lowerMessage.includes("bye") || lowerMessage.includes("goodbye")) {
      return "Goodbye! Have a great day!"
    }

    // Context-specific responses
    if (chatContext === "delivery") {
      const name = details.deliveryPersonName || "your delivery person"

      if (lowerMessage.includes("where are you") || lowerMessage.includes("location")) {
        if (hasAskedAboutLocation) {
          return `I'm still on my way. The traffic is a bit heavy, but I should be there in about 10 minutes. I'll send you a notification when I'm closer.`
        }
        return `I'm on my way to your location. I should be there in about 10-15 minutes.`
      }

      if (lowerMessage.includes("how long") || lowerMessage.includes("when will you")) {
        return `I'm about 10-15 minutes away from your location. I'll call you when I'm closer.`
      }

      if (lowerMessage.includes("call") || lowerMessage.includes("phone")) {
        return `I'll call you when I'm closer to your location. You can also reach me through this chat.`
      }

      if (lowerMessage.includes("change") && (lowerMessage.includes("address") || lowerMessage.includes("location"))) {
        return `I understand you want to change your delivery address. For security reasons, please contact customer support to update your delivery location. Would you like me to provide the customer support number?`
      }

      if (lowerMessage.includes("present") || lowerMessage.includes("home") || lowerMessage.includes("available")) {
        return `Yes, someone needs to be present for both pickup and delivery to ensure the clothes are handed over properly. If you won't be available, you can specify an alternate contact person in the app.`
      }

      // Default delivery response
      return `This is ${name}. I'm currently handling your delivery. I'll make sure your clothes are delivered safely and on time.`
    }

    if (chatContext === "store") {
      const storeName = details.storeName || "our store"

      if (lowerMessage.includes("open") || lowerMessage.includes("hours") || lowerMessage.includes("timing")) {
        if (hasAskedAboutHours) {
          return `Just to confirm, we're open from 8:00 AM to 8:00 PM on weekdays, 9:00 AM to 7:00 PM on Saturdays, and 10:00 AM to 5:00 PM on Sundays. Is there a specific day you're planning to visit?`
        }
        return `${storeName} is open from 8:00 AM to 8:00 PM on weekdays, 9:00 AM to 7:00 PM on Saturdays, and 10:00 AM to 5:00 PM on Sundays.`
      }

      if (lowerMessage.includes("service") || lowerMessage.includes("offer")) {
        return `We offer regular wash, dry cleaning, ironing, stain removal, and fabric restoration services. We also have express service available for urgent requirements, which can be completed within 4-6 hours for an additional fee.`
      }

      if (lowerMessage.includes("price") || lowerMessage.includes("cost") || lowerMessage.includes("rate")) {
        return `Our prices vary depending on the garment type and service. Regular wash starts at ₹20 per item, and dry cleaning starts at ₹40 per item. Premium items like suits and sarees have specialized pricing. Would you like to know about any specific item?`
      }

      if (lowerMessage.includes("delicate") || lowerMessage.includes("silk") || lowerMessage.includes("special")) {
        return `Yes, we specialize in handling delicate fabrics like silk, cashmere, and other premium materials. We use gentle detergents and specialized cleaning techniques to ensure your delicate items are well cared for. There's an additional charge of 20-30% for delicate fabric handling.`
      }

      if (lowerMessage.includes("stain") || lowerMessage.includes("spot") || lowerMessage.includes("mark")) {
        return `We offer professional stain removal services for various types of stains including food, oil, ink, and more. Our experts analyze each stain and use appropriate treatments. For best results, please don't try to remove the stain yourself and bring it to us as soon as possible.`
      }

      // Default store response
      return `Thank you for contacting ${storeName}. We're committed to providing the best laundry service. How can we assist you today?`
    }

    // Customer care responses
    if (lowerMessage.includes("order") || lowerMessage.includes("status")) {
      return `You can check your order status in the "Active Orders" section of your dashboard. If you have any specific questions about your order, please provide the order ID, and I'll help you track it.`
    }

    if (lowerMessage.includes("cancel")) {
      return `You can cancel an order from your dashboard as long as it hasn't been picked up yet. Go to "Active Orders", select the order you want to cancel, and click the "Cancel Order" button. Please note that once the pickup has been completed, cancellation is not possible.`
    }

    if (lowerMessage.includes("payment") || lowerMessage.includes("pay")) {
      return `We accept various payment methods including credit/debit cards, UPI (Google Pay, PhonePe, Paytm), and cash on delivery. You can select your preferred payment method during checkout. We also offer wallet credits that you can use for future orders.`
    }

    if (lowerMessage.includes("subscription") || lowerMessage.includes("plan")) {
      return `We offer several subscription plans for regular laundry needs. The Basic Plan starts at ₹599/month for 4 regular washes, the Premium Plan at ₹999/month for 8 washes, and the Family Plan at ₹1,999/month for 15 washes. All plans include free pickup and delivery, and Premium and Family plans include priority scheduling.`
    }

    if (lowerMessage.includes("express") || lowerMessage.includes("urgent") || lowerMessage.includes("fast")) {
      return `Yes, we offer express service for urgent requirements. Your clothes can be processed and delivered within 6-8 hours for an additional charge of ₹150 or 30% of your order value, whichever is higher. Express service is subject to availability and store capacity.`
    }

    if (lowerMessage.includes("loyalty") || lowerMessage.includes("points") || lowerMessage.includes("reward")) {
      return `Our loyalty program rewards you with 10 points for every ₹100 spent. These points can be redeemed for discounts on future orders (100 points = ₹10 discount). You also earn bonus points for referring friends, writing reviews, and completing milestone orders.`
    }

    if (lowerMessage.includes("track")) {
      return `You can track your order in real-time through the "Order Tracking" page. Simply go to your dashboard, select the active order you want to track, and click on "Track Order". You'll see the current status, location of your clothes, and estimated delivery time.`
    }

    // Default response for customer care
    return `Thank you for contacting Laundry Mithra customer support. We're here to help with all your laundry needs. How can I assist you today?`
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  if (isMinimized) {
    return (
      <Button
        onClick={() => setIsMinimized(false)}
        className={cn("fixed bottom-4 right-4 rounded-full p-3 shadow-lg", className)}
      >
        <MessageSquare className="h-6 w-6" />
      </Button>
    )
  }

  return (
    <Card className={cn("fixed bottom-4 right-4 w-80 md:w-96 shadow-lg z-50", className)}>
      <CardHeader className="py-3 px-4 flex flex-row items-center justify-between space-y-0 border-b">
        <div>
          <CardTitle className="text-sm font-medium flex items-center">
            {context === "customer-care" ? (
              <Avatar className="h-6 w-6 mr-2">
                <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Customer Support" />
                <AvatarFallback>
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
            ) : context === "delivery" ? (
              <Avatar className="h-6 w-6 mr-2">
                <AvatarImage
                  src={deliveryPersonDetails?.image || "/placeholder.svg?height=32&width=32"}
                  alt={deliveryPersonDetails?.name}
                />
                <AvatarFallback>{deliveryPersonDetails?.name?.[0] || "D"}</AvatarFallback>
              </Avatar>
            ) : (
              <Avatar className="h-6 w-6 mr-2">
                <AvatarImage src="/placeholder.svg?height=32&width=32" alt={storeDetails?.name} />
                <AvatarFallback>{storeDetails?.name?.[0] || "S"}</AvatarFallback>
              </Avatar>
            )}
            <div>
              {context === "customer-care" && "Customer Support"}
              {context === "delivery" && (deliveryPersonDetails?.name || "Delivery Chat")}
              {context === "store" && (storeDetails?.name || "Store Chat")}
              {isSimulationMode && <p className="text-xs text-muted-foreground">Simulation mode</p>}
            </div>
          </CardTitle>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" onClick={() => setIsMinimized(true)}>
            <MinusCircle className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[300px] px-4 py-2">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={cn("flex flex-col", message.role === "user" ? "items-end" : "items-start")}
              >
                <div className="flex items-end gap-2">
                  {message.role === "assistant" && (
                    <Avatar className="h-6 w-6">
                      {context === "customer-care" ? (
                        <>
                          <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Customer Support" />
                          <AvatarFallback>
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </>
                      ) : context === "delivery" ? (
                        <>
                          <AvatarImage
                            src={deliveryPersonDetails?.image || "/placeholder.svg?height=32&width=32"}
                            alt={deliveryPersonDetails?.name}
                          />
                          <AvatarFallback>{deliveryPersonDetails?.name?.[0] || "D"}</AvatarFallback>
                        </>
                      ) : (
                        <>
                          <AvatarImage src="/placeholder.svg?height=32&width=32" alt={storeDetails?.name} />
                          <AvatarFallback>{storeDetails?.name?.[0] || "S"}</AvatarFallback>
                        </>
                      )}
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                      message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                    )}
                  >
                    {message.content}
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-2">
                        {message.attachments.map((attachment, i) => (
                          <div key={i} className="mt-2">
                            {attachment.type === "image" ? (
                              <img
                                src={attachment.url || "/placeholder.svg"}
                                alt="Attachment"
                                className="max-w-full rounded-md max-h-40 object-cover"
                              />
                            ) : (
                              <div className="flex items-center gap-2 bg-background/50 p-2 rounded-md">
                                <Paperclip className="h-4 w-4" />
                                <span className="text-xs truncate">{attachment.name}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center mt-1 text-xs text-gray-500 space-x-2">
                  <span>{formatTime(message.timestamp)}</span>
                  {message.role === "user" && (
                    <span>
                      {message.status === "sending" && "Sending..."}
                      {message.status === "sent" && "Sent"}
                      {message.status === "delivered" && "Delivered"}
                      {message.status === "read" && "Read"}
                      {message.status === "error" && "Failed to send"}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start">
                <Avatar className="h-6 w-6 mr-2">
                  {context === "customer-care" ? (
                    <>
                      <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Customer Support" />
                      <AvatarFallback>
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </>
                  ) : context === "delivery" ? (
                    <>
                      <AvatarImage
                        src={deliveryPersonDetails?.image || "/placeholder.svg?height=32&width=32"}
                        alt={deliveryPersonDetails?.name}
                      />
                      <AvatarFallback>{deliveryPersonDetails?.name?.[0] || "D"}</AvatarFallback>
                    </>
                  ) : (
                    <>
                      <AvatarImage src="/placeholder.svg?height=32&width=32" alt={storeDetails?.name} />
                      <AvatarFallback>{storeDetails?.name?.[0] || "S"}</AvatarFallback>
                    </>
                  )}
                </Avatar>
                <div className="max-w-[80%] rounded-lg px-3 py-2 text-sm bg-muted">
                  <div className="flex space-x-1">
                    <div
                      className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    ></div>
                    <div
                      className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    ></div>
                    <div
                      className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    ></div>
                    <div
                      className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                      style={{ animationDelay: "450ms" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            {showSuggestions && messages.length <= 2 && (
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">Suggested questions:</p>
                <div className="flex flex-wrap gap-2">
                  {getSuggestedQuestions().map((question, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="cursor-pointer hover:bg-secondary"
                      onClick={() => handleSendMessage(undefined, question)}
                    >
                      {question}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-3 border-t">
        <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button type="button" variant="ghost" size="icon" onClick={handleFileUpload}>
                  <ImageIcon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Upload image</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx"
            onChange={handleFileChange}
          />
          <Input
            ref={inputRef}
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  )
}

