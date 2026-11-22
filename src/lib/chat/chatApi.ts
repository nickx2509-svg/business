
import axios from "axios";

export const chatHttp = axios.create({
  baseURL: "/api",
  timeout: 15000,
  withCredentials: true,
});

export const chatApi = {

  // 1. Get company users
  async getUsers() {
    const { data } = await chatHttp.get("/chat/users");
    return data.users;
  },

  // 2. Get previous conversations
  async getConversations() {
    const { data } = await chatHttp.get(
      "/chat/conversations"
    );
    return data.conversations;
  },

  // 3. Open or create private conversation
  async openDirectConversation(targetUserId: string) {
    const { data } = await chatHttp.post(
      "/chat/conversations",
      { targetUserId }
    );
    return data;
  },

  // 4. Get selected conversation details
  async getConversation(id: string) {
    const { data } = await chatHttp.get(
      `/chat/conversations/${id}`
    );
    return data.conversation;
  },

  // 5. Get saved message history
  async getMessages(id: string, before?: string) {
    const { data } = await chatHttp.get(
      `/chat/conversations/${id}/messages`,
      {
        params: { limit: 30, before },
      }
    );
    return data;
  },

  // 6. Send and save message
  async sendMessage(id: string, text: string) {
    const { data } = await chatHttp.post(
      `/chat/conversations/${id}/messages`,
      { text }
    );
    return data.message;
  },

  // 7. Mark messages as read
  async markRead(id: string, lastReadMessageId: string) {
    const { data } = await chatHttp.post(
      `/chat/conversations/${id}/read`,
      { lastReadMessageId }
    );
    return data;
  },

  // 8. Get secure WebSocket ticket
  async getRealtimeTicket() {
    const { data } = await chatHttp.post(
      "/realtime/ticket"
    );
    return data.ticket;
  },
};
