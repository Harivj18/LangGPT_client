import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Send, Square, Plus, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useGPTInfo } from "@/hooks/useGPTInfo";
import { API_ENDPOINTS } from "@/lib/config";

interface ChatInputProps {
  onSendMessage: (
    message: string | { type: "file"; url: string; name: string },
    tool?: string
  ) => void;
  isLoading?: boolean;
  onStopGeneration?: () => void;
}

const ChatInput = ({
  onSendMessage,
  isLoading = false,
  onStopGeneration,
}: ChatInputProps) => {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ [key: string]: number }>({});
  const [uploadedFiles, setUploadedFiles] = useState<
    { name: string; url: string }[]
  >([]);
  const [dragActive, setDragActive] = useState(false);

  const { gptInfo, setGPTInfo } = useGPTInfo();
  const selectedTool = gptInfo.tool || null;

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const localFileUrl = URL.createObjectURL(file);
      const fileName = file.name || "unnamed_file";

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", API_ENDPOINTS.UPLOAD_DOCUMENT());

        const formData = new FormData();
        formData.append("file", file);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setProgress((prev) => ({ ...prev, [fileName]: percent }));
          }
        };

        xhr.onload = () => {
          if (xhr.status === 200) {
            try {
              const data = JSON.parse(xhr.responseText);
              console.log("File Upload Response:", data); // Debug log
              if (data.success) {
                const finalUrl = data.fileUrl || localFileUrl;
                const finalName = data.fileName || fileName;

                setUploadedFiles((prev) => [
                  ...prev,
                  { name: finalName, url: finalUrl },
                ]);

                resolve();
              } else {
                reject(new Error(data.message || "File upload failed"));
              }
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error("Server error: " + xhr.status));
          }
        };

        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(formData);
      });
    } catch (err) {
      console.error("Upload error:", err);
      alert(
        "Failed to upload file: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setUploading(false);
      setProgress({});
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setGPTInfo("tool", "Files");
      setGPTInfo("mode", "RAG");
      uploadFile(file);
    }
  };

  const handleSubmit = () => {
    if (!isLoading) {
      if (input.trim()) {
        onSendMessage(input.trim(), selectedTool || undefined);
      }

      uploadedFiles.forEach((file) => {
        onSendMessage({ type: "file", url: file.url, name: file.name }, "Files");
      });

      if (input.trim() || uploadedFiles.length > 0) {
        setInput("");
        setUploadedFiles([]);
        if (textareaRef.current) textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleFileBrowse = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
      setGPTInfo("tool", "Files");
      setGPTInfo("mode", "RAG");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setGPTInfo("tool", "Files");
      setGPTInfo("mode", "RAG");
      uploadFile(file);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [input]);

  return (
    <div
      className={`border-t border-chat-border bg-background/95 backdrop-blur-sm p-4 ${
        dragActive ? "border-2 border-primary" : ""
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="mx-auto max-w-4xl space-y-2">
        {selectedTool && (
          <div className="flex items-center justify-between bg-muted px-3 py-2 rounded-lg text-sm">
            <span>{selectedTool} mode enabled</span>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 p-0"
              onClick={() => setGPTInfo("tool", null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {(uploading || uploadedFiles.length > 0) && (
          <div className="space-y-2 mb-2">
            {Object.entries(progress).map(([fileName, percent]) => (
              <div key={fileName}>
                <p className="text-xs text-muted-foreground mb-1">{fileName}</p>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-200"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{percent}%</p>
              </div>
            ))}
            {uploadedFiles.map((file) => (
              <div
                key={file.name}
                className="flex items-center justify-between bg-muted px-2 py-1 rounded text-xs"
              >
                <span>{file.name}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-4 w-4 p-0"
                  onClick={() =>
                    setUploadedFiles((prev) =>
                      prev.filter((f) => f.name !== file.name)
                    )
                  }
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="relative flex items-end gap-3">
          <input
            type="file"
            ref={fileInputRef}
            accept="application/pdf,image/*,text/plain,text/csv,application/json"
            className="hidden"
            onChange={handleFileChange}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                className="h-8 w-8 rounded-full p-0 bg-muted hover:bg-muted/80"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuItem onClick={handleFileBrowse}>
                📎 Add Photos & Files
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setGPTInfo("tool", "Search")}>
                🛜 Search
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setGPTInfo("tool", "Job")}>
                ⌚ Scheduler
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>🛠 Tools</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => setGPTInfo("tool", "Weather")}>
                    🌤️ Weather
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setGPTInfo("tool", "Time")}>
                    ⏰ Time
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setGPTInfo("tool", "Mail")}>
                    📧 Mail
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setGPTInfo("tool", "Calendar")}
                  >
                    📅 Calendar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setGPTInfo("tool", "Meet")}>
                    📹 Meet
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              placeholder={
                dragActive
                  ? "Drop file here..."
                  : selectedTool
                  ? `Using ${selectedTool}...`
                  : "Message LangGPT..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[60px] max-h-[200px] resize-none bg-chat-surface border-chat-border rounded-xl px-4 py-3 pr-12 text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all"
              disabled={isLoading || uploading}
            />
            <Button
              onClick={isLoading ? onStopGeneration : handleSubmit}
              disabled={
                uploading || (!isLoading && !input.trim() && !uploadedFiles.length && !selectedTool)
              }
              size="sm"
              className={`absolute right-2 bottom-2 h-8 w-8 p-0 transition-all duration-200 ${
                isLoading
                  ? "bg-destructive hover:bg-destructive/90"
                  : input.trim() || uploadedFiles.length || selectedTool
                  ? "bg-primary hover:bg-primary/90"
                  : "bg-muted"
              }`}
            >
              {isLoading ? (
                <Square className="h-3 w-3" />
              ) : (
                <Send className="h-3 w-3" />
              )}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-3">
          LangGPT can make mistakes.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;