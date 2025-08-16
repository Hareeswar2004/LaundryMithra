"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { MessageSquare } from "lucide-react"
import AIChat from "@/components/ai-chat"

export default function CustomerCareChat() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 rounded-full p-3 shadow-lg z-50"
          size="icon"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      ) : (
        <AIChat context="customer-care" onClose={() => setIsOpen(false)} />
      )}
    </>
  )
}

