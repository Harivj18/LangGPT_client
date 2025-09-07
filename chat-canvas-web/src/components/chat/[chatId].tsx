import { useParams } from "react-router-dom";
import Chat from "@/components/Chat";

export default function ChatPage() {
  const { chatId } = useParams<{ chatId: string }>();

  if (!chatId) return <p>Loading...</p>;

  return <Chat chatId={chatId} />;
}
