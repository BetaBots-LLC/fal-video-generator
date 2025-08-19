"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, 
  Search, 
  Home, 
  Building2, 
  Users, 
  Settings,
  Sparkles,
  Clock,
} from "lucide-react"
import { useState } from "react"

// Mock data for previous chats - replace with real data from your database
const mockChats = [
  {
    id: "1",
    title: "Property Listing for 123 Main St",
    lastMessage: "Can you help me create a listing description?",
    timestamp: "2 hours ago",
    propertyType: "Residential",
    status: "active",
    unread: 2,
    avatar: "🏠"
  },
  {
    id: "2",
    title: "Commercial Space Marketing",
    lastMessage: "I need help with commercial property marketing",
    timestamp: "1 day ago",
    propertyType: "Commercial",
    status: "completed",
    unread: 0,
    avatar: "🏢"
  },
  {
    id: "3",
    title: "Open House Promotion",
    lastMessage: "Help me create social media content",
    timestamp: "3 days ago",
    propertyType: "Residential",
    status: "completed",
    unread: 0,
    avatar: "🏡"
  },
  {
    id: "4",
    title: "Investment Property Analysis",
    lastMessage: "What's the ROI potential for this property?",
    timestamp: "1 week ago",
    propertyType: "Investment",
    status: "active",
    unread: 1,
    avatar: "💰"
  }
]

export function AppSidebar() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredChats = mockChats.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Real Estate AI</h2>
            <p className="text-xs text-muted-foreground">Your AI Assistant</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <div className="p-4 space-y-4">
          {/* Quick Actions */}
          <div className="space-y-2">
            <Button className="w-full justify-start" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              New Chat
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>

          {/* Navigation */}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Button variant="ghost" className="w-full justify-start" size="sm">
                  <Home className="mr-2 h-4 w-4" />
                  Dashboard
                </Button>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Button variant="ghost" className="w-full justify-start" size="sm">
                  <Building2 className="mr-2 h-4 w-4" />
                  Properties
                </Button>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Button variant="ghost" className="w-full justify-start" size="sm">
                  <Users className="mr-2 h-4 w-4" />
                  Clients
                </Button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>

        {/* Previous Chats */}
        <div className="px-4 pb-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Chats</h3>
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  className="group relative flex cursor-pointer items-center space-x-3 rounded-lg p-3 hover:bg-accent transition-colors"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {chat.avatar}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{chat.title}</p>
                      <div className="flex items-center gap-1">
                        <Badge 
                          variant={chat.status === 'active' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {chat.status}
                        </Badge>
                        {chat.unread > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {chat.unread}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground truncate">
                      {chat.lastMessage}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {chat.timestamp}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {chat.propertyType}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* User Profile */}
        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src="/placeholder-avatar.jpg" />
              <AvatarFallback>RA</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Real Estate Agent</p>
              <p className="text-xs text-muted-foreground">Premium Member</p>
            </div>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  )
}