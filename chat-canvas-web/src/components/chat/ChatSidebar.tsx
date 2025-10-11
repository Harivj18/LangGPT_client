import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquarePlus, Menu, Trash2, Edit3, User, Check, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState, useEffect } from "react";
import { API_ENDPOINTS } from "@/lib/config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
interface ChatItem {
  id: string;       // mongo _id
  chatId: string;   // real chatId to be used
  title: string;
  timestamp: string;
}

interface ChatSidebarProps {
  isMobile?: boolean;
  onSelectChat: (chatId: string | "") => void;
}

const ChatSidebar = ({ isMobile = false, onSelectChat }: ChatSidebarProps) => {
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fetch chats from server
  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await fetch(API_ENDPOINTS.CHAT_LIST());
        const result = await res.json();

        if (result.success && Array.isArray(result.data)) {
          const formatted = result.data.map((c: any) => ({
            id: c._id,
            chatId: c.sessionId,
            title:
              typeof c.title === "string"
                ? c.title
                : c.title
                  ? JSON.stringify(c.title)
                  : "Untitled Chat",
            timestamp: new Date(c.created_on).toLocaleString(),
          }));
          setChats(formatted);
        }
      } catch (err) {
        console.error("Failed to fetch chats:", err);
        toast({
          title: "Error",
          description: "Failed to fetch chats",
          variant: "destructive",
        });
      }
    };

    fetchChats();
  }, [toast]);

  // Save edited title to server
  const saveTitle = async (chatId: string) => {
    try {
      const res = await fetch(API_ENDPOINTS.EDIT_TITLE(chatId), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, title: editedTitle }),
      });

      const result = await res.json();

      if (result.success) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.chatId === chatId ? { ...chat, title: editedTitle } : chat
          )
        );
        toast({
          title: "Success",
          description: "Chat title updated successfully",
        });
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to update chat title",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Failed to update chat title:", err);
      toast({
        title: "Error",
        description: "Something went wrong while updating chat title",
        variant: "destructive",
      });
    } finally {
      setEditingChatId(null);
      setEditedTitle("");
    }
  };

  // Delete confirmation with toast
  const confirmDeleteChat = (chatId: string) => {
    toast({
      title: "Confirm Deletion",
      description: "Are you sure you want to delete this chat?",
      action: (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              toast({
                title: "Cancelled",
                description: "Chat deletion cancelled",
              });
            }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => handleDelete(chatId)}
          >
            Delete
          </Button>
        </div>
      ),
      duration: 5000, // auto-close after 5s if no action
    });
  };

  // Actual delete call
  const handleDelete = async (chatId: string) => {
    try {
      const res = await fetch(API_ENDPOINTS.DELETE_CHAT(chatId), {
        method: "DELETE",
      });

      const result = await res.json();

      if (result.success) {
        setChats((prev) => prev.filter((chat) => chat.chatId !== chatId));
        onSelectChat("");
        toast({
          title: "Deleted",
          description: "Chat deleted successfully",
        });
      } else {
        console.error("Failed to delete chat:", result.message);
        toast({
          title: "Error",
          description: result.message || "Failed to delete chat",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error deleting chat:", err);
      toast({
        title: "Error",
        description: "Something went wrong while deleting chat",
        variant: "destructive",
      });
    }
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-sidebar">
      {/* New Chat Button */}
      <div className="p-4 border-b border-sidebar-border">
        <Button
          variant="outline"
          className="w-full justify-start gap-2 bg-sidebar-accent hover:bg-sidebar-accent/80 border-sidebar-border"
          onClick={() => onSelectChat("")}
        >
          <MessageSquarePlus className="h-4 w-4" />
          New Chat
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 p-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 scrollbar-thumb-rounded-full scrollbar-w-1">
        <div className="space-y-1">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className="group flex items-center justify-between rounded-lg p-3 hover:bg-sidebar-accent/60 cursor-pointer transition-colors"
              onClick={() => (editingChatId ? null : onSelectChat(chat.chatId))}
            >
              <div className="flex-1 min-w-0">
                {editingChatId === chat.chatId ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editedTitle}
                      onChange={(e) => setEditedTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveTitle(chat.chatId);
                        if (e.key === "Escape") {
                          setEditingChatId(null);
                          setEditedTitle("");
                        }
                      }}
                      autoFocus
                      className="h-7 text-sm"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-green-600"
                      onClick={() => saveTitle(chat.chatId)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-red-500"
                      onClick={() => {
                        setEditingChatId(null);
                        setEditedTitle("");
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-medium text-sidebar-foreground truncate">
                      {typeof chat.title === "string" ? chat.title : "Untitled Chat"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {chat.timestamp}
                    </p>
                  </>
                )}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-sidebar-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingChatId(chat.chatId);
                    setEditedTitle(chat.title);
                  }}
                >
                  <Edit3 className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    confirmDeleteChat(chat.chatId);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer - User Menu */}
      <div className="p-4 border-t border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 hover:bg-sidebar-accent/60"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">Hariharan</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>⚙ Customize GPT</DropdownMenuItem>
            <DropdownMenuItem>🔧 Settings</DropdownMenuItem>
            <DropdownMenuItem>📞 Support</DropdownMenuItem>
            <DropdownMenuItem>🚀 Upgrade</DropdownMenuItem>
            <DropdownMenuItem>🌍 Contribute</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive cursor-pointer"
              onClick={() => navigate("/logout")}
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden fixed top-4 left-4 z-50 bg-card/80 backdrop-blur-sm hover:bg-card"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="w-80 border-r border-sidebar-border hidden md:block">
      <SidebarContent />
    </div>
  );
};

export default ChatSidebar;
