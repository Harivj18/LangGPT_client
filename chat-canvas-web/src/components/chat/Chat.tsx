import { useState, useRef, useEffect, useReducer } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import ChatSidebar from "./ChatSidebar";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import { useIsMobile } from "@/hooks/use-mobile";
import { useGPTInfo } from "@/hooks/useGPTInfo";
import type { Message } from "./ChatMessage";

interface MessagesState {
  messages: Message[];
  updateCount: number;
}

type MessagesAction =
  | { type: "SET_MESSAGES"; messages: Message[] }
  | { type: "ADD_MESSAGE"; message: Message }
  | { type: "UPDATE_MESSAGE"; id: string; content: string }
  | { type: "REMOVE_MESSAGE"; id: string };

const messagesReducer = (
  state: MessagesState,
  action: MessagesAction
): MessagesState => {
  switch (action.type) {
    case "SET_MESSAGES":
      return {
        messages: action.messages,
        updateCount: state.updateCount + 1,
      };
    case "ADD_MESSAGE":
      return {
        messages: [...state.messages, action.message],
        updateCount: state.updateCount + 1,
      };
    case "UPDATE_MESSAGE":
      return {
        messages: state.messages.map((m) =>
          m.id === action.id ? { ...m, content: action.content } : m
        ),
        updateCount: state.updateCount + 1,
      };
    case "REMOVE_MESSAGE":
      return {
        messages: state.messages.filter((m) => m.id !== action.id),
        updateCount: state.updateCount + 1,
      };
    default:
      return state;
  }
};

const Chat = () => {
  const isMobile = useIsMobile();
  const { gptInfo, setGPTInfo } = useGPTInfo();
  const [chatId, setChatId] = useState<string | null>(null);

  const [state, dispatch] = useReducer(messagesReducer, {
    messages: [
      {
        id: "welcome",
        role: "assistant",
        type: "text",
        content: "Hello! I'm LangGPT, your AI assistant. How can I help you today?",
        timestamp: new Date().toLocaleTimeString(),
      },
    ],
    updateCount: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 🔹 Fetch messages for a selected chat
  useEffect(() => {
    const fetchMessages = async () => {
      if (!chatId || chatId === "new") {
        dispatch({
          type: "SET_MESSAGES",
          messages: [
            {
              id: "welcome",
              role: "assistant",
              type: "text",
              content: "Hello! I'm LangGPT, your AI assistant. How can I help you today?",
              timestamp: new Date().toLocaleTimeString(),
            },
          ],
        });
        return;
      }

      try {
        const res = await fetch(`http://localhost:8080/langGPT/${chatId}`);
        const result = await res.json();

        if (result.success && Array.isArray(result.data)) {
          const formatted: Message[] = result.data.map((msg: any) => ({
            id: msg.id,
            role: msg.role === "user" ? "user" : "assistant",
            type: msg.type || "text",
            content: msg.content || "No content",
            timestamp: msg.created_on || new Date().toLocaleTimeString(),
          }));
          dispatch({ type: "SET_MESSAGES", messages: formatted });
        }
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    fetchMessages();
  }, [chatId]);

  const handleSendMessage = async (
    content: string | { type: "file"; url: string; name: string },
    tool?: string
  ) => {
    let userMessage: Message;

    if (typeof content === "string") {
      userMessage = {
        id: Date.now().toString(),
        role: "user",
        type: "text",
        content,
        timestamp: new Date().toLocaleTimeString(),
      };
    } else {
      const fileName = content.name || "unnamed_file";
      const extension = fileName.toLowerCase().split(".").pop() || "";
      const isImage = ["jpg", "jpeg", "png", "gif"].includes(extension);
      const isPdf = extension === "pdf";

      userMessage = {
        id: Date.now().toString(),
        role: "user",
        type: "file",
        name: fileName,
        url: content.url,
        fileType: isPdf
          ? "application/pdf"
          : isImage
          ? "image/*"
          : `text/${extension}` || "application/octet-stream",
        content: fileName,
        timestamp: new Date().toLocaleTimeString(),
      };
    }

    dispatch({ type: "ADD_MESSAGE", message: userMessage });

    if (typeof content === "string") {
      setIsLoading(true);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      let assistantMessage: Message | null = null;

      try {
        const isStream = gptInfo.mode === "RAG";
        const endpoint =
          tool &&
          ["Search", "Weather", "Time", "Mail", "Calendar", "Meet", "ATS"].includes(tool)
            ? "http://localhost:8080/langGPT/tools"
            : "http://localhost:8080/langGPT/chat";

        const headers = {
          "Content-Type": "application/json",
          ...(isStream ? { Accept: "text/event-stream" } : {}),
        };

        const response = await fetch(endpoint, {
          method: "POST",
          headers,
          body: JSON.stringify({
            message: content,
            mode: gptInfo.mode || "GENERAL",
            tool: tool || "",
            isStream,
            chatId: chatId || undefined,
          }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        assistantMessage = {
          id: (Date.now() + Math.random()).toString(),
          role: "assistant",
          type: "text",
          content: isStream ? "" : ".....",
          timestamp: new Date().toLocaleTimeString(),
        };

        dispatch({ type: "ADD_MESSAGE", message: assistantMessage });

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "API request failed");
        }

        const contentResp =
          typeof result.data === "string" ? result.data : "No response data received";

        dispatch({
          type: "UPDATE_MESSAGE",
          id: assistantMessage.id,
          content: contentResp,
        });

        if (!chatId && result.chatId) {
          setChatId(result.chatId); // store for future messages
        }
      } catch (error: any) {
        if (assistantMessage) {
          dispatch({ type: "REMOVE_MESSAGE", id: assistantMessage.id });
        }

        if (error.name !== "AbortError") {
          dispatch({
            type: "ADD_MESSAGE",
            message: {
              id: (Date.now() + Math.random()).toString(),
              role: "assistant",
              type: "text",
              content: "Error connecting to server. Please try again.",
              timestamp: new Date().toLocaleTimeString(),
            },
          });
        }
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    }
  };

  const handleStopGeneration = () => {
    setIsLoading(false);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // 🔹 auto-scroll
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (scrollContainer) {
        scrollContainer.scrollTo({
          top: scrollContainer.scrollHeight,
          behavior: "smooth",
        });
      }
    }
  }, [state.messages, state.updateCount]);

  // cleanup abort
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // cleanup blobs
  useEffect(() => {
    return () => {
      state.messages.forEach((msg) => {
        if (msg.type === "file" && msg.url?.startsWith("blob:")) {
          URL.revokeObjectURL(msg.url);
        }
      });
    };
  }, [state.messages]);

  return (
    <div className="flex h-screen bg-chat-bg">
      <ChatSidebar isMobile={isMobile} onSelectChat={setChatId} />

      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-chat-border bg-background/95 p-3 flex items-center justify-start">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 rounded-lg"
              >
                {gptInfo.mode || "GENERAL"}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48">
              <DropdownMenuItem onClick={() => setGPTInfo("mode", "GENERAL")}>
                General Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setGPTInfo("mode", "RAG")}>
                RAG Mode
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="max-w-4xl mx-auto">
            {state.messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        </ScrollArea>

        {/* Input */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          onStopGeneration={handleStopGeneration}
        />
      </div>
    </div>
  );
};

export default Chat;
