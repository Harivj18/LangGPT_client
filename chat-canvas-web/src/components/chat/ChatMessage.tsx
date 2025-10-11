import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Copy, ThumbsUp, ThumbsDown, RotateCcw, Paperclip, FileWarning } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  type: "text" | "file";
  content: string;
  timestamp?: string;
  url?: string;
  name?: string;
  fileType?: string;
}

interface ChatMessageProps {
  message: Message;
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";
  const [imageError, setImageError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const MAX_LENGTH = 500;

  const renderTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);

    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline break-all"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  const renderTypingIndicator = () => (
    <div className="flex gap-1">
      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce animation-delay-0"></span>
      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce animation-delay-200"></span>
      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce animation-delay-400"></span>
    </div>
  );

  const renderContent = () => {
    if (!message) return <div className="text-foreground">Error: Invalid message</div>;

    if (message.type === "text") {
      const content = message.content || "No content available";

      if (content === "…") return renderTypingIndicator(); // Tailwind dots

      const displayContent =
        expanded || content.length <= MAX_LENGTH
          ? content
          : content.slice(0, MAX_LENGTH) + "...";

      return (
        <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
          {renderTextWithLinks(displayContent)}
          {content.length > MAX_LENGTH && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="ml-2 text-xs text-primary underline"
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      );
    }

    if (message.type === "file") {
      if (!message.url || !message.name) {
        return (
          <div className="flex items-center gap-2 p-2 rounded-md bg-muted text-foreground">
            <FileWarning className="h-4 w-4 text-destructive" />
            <span className="text-sm text-destructive">Invalid file metadata</span>
          </div>
        );
      }

      const isImage =
        message.fileType?.startsWith("image/") ||
        message.name.match(/\.(jpg|jpeg|png|gif)$/i);

      return (
        <div className="flex items-center gap-2 p-2 rounded-md bg-muted text-foreground">
          <Paperclip className="h-4 w-4 text-muted-foreground" />
          {isImage && !imageError ? (
            <img
              src={message.url}
              alt={message.name}
              className="w-20 h-20 object-cover rounded"
              onError={() => setImageError(true)}
            />
          ) : (
            <a
              href={message.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline hover:text-primary break-all"
            >
              {message.name}
            </a>
          )}
        </div>
      );
    }

    return (
      <div className="text-foreground leading-relaxed whitespace-pre-wrap">
        Unsupported message type
      </div>
    );
  };

  return (
    <div
      className={cn(
        "group relative flex gap-4 p-6 transition-colors hover:bg-chat-surface/30",
        isUser && "bg-chat-surface/20"
      )}
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage
          src={isUser ? "/user-avatar.png" : "/assistant-avatar.png"}
          alt={isUser ? "User" : "Assistant"}
        />
        <AvatarFallback
          className={cn(
            "text-xs font-semibold",
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-chat-assistant text-foreground"
          )}
        >
          {isUser ? "U" : "AI"}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-2 overflow-hidden">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            {isUser ? "You" : "LangGPT"}
          </span>
          <span className="text-xs text-muted-foreground">
            {message.timestamp || "Unknown time"}
          </span>
        </div>

        <div className="max-w-none space-y-2">{renderContent()}</div>

        {isAssistant && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pt-2">
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <Copy className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <ThumbsUp className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <ThumbsDown className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <RotateCcw className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
