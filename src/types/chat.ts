
export type ChatUser = {
  id: string;
  name: string;
  image: string | null;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};

export type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  conversationId?: string;
};

export type ChatConversation = {
  id: string;
  type: "DIRECT";
  user: {
    id: string | null;
    name: string;
    image: string | null;
    status: string;
  };
  createdAt: string;
  lastMessageAt: string | null;
};
