"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { MessageSquare } from "lucide-react"
import AIChat from "@/components/ai-chat"

interface StoreChatProps {
  storeDetails: any
}

export default function StoreChat({ storeDetails }: StoreChatProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {!isOpen ? (
        <Button onClick={() => setIsOpen(true)} variant="outline" className="w-full flex items-center justify-center">
          <MessageSquare className="h-4 w-4 mr-2" />
          Chat with Store
        </Button>
      ) : (
        <AIChat
          context="store"
          storeDetails={storeDetails}
          onClose={() => setIsOpen(false)}
          className="relative bottom-0 right-0 md:fixed"
        />
      )}
    </>
  )
}

