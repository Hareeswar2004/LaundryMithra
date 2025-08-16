"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { MessageSquare } from "lucide-react"
import AIChat from "@/components/ai-chat"

interface DeliveryChatProps {
  orderDetails: any
  deliveryPersonDetails: any
}

export default function DeliveryChat({ orderDetails, deliveryPersonDetails }: DeliveryChatProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {!isOpen ? (
        <Button onClick={() => setIsOpen(true)} variant="outline" className="w-full flex items-center justify-center">
          <MessageSquare className="h-4 w-4 mr-2" />
          Chat with Delivery Person
        </Button>
      ) : (
        <AIChat
          context="delivery"
          orderDetails={orderDetails}
          deliveryPersonDetails={deliveryPersonDetails}
          onClose={() => setIsOpen(false)}
          className="relative bottom-0 right-0 md:fixed"
        />
      )}
    </>
  )
}

