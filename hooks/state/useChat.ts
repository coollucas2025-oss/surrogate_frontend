import { create } from "zustand";

interface ChatState {
  message: string;
  messages: any[];
  conversations: any[];
  withUser: any;
  setMessage: (message: string) => void;
  setMessages: (messages: any[]) => void;
  setConversations: (conversations: any[]) => void;
  setWithUser: (user: any) => void;
}

const useChat = create<ChatState>((set) => ({
  message: "",
  messages: [],
  conversations: [],
  withUser: null,
  setMessage: (message) => set({ message }),
  setMessages: (newMessages) => set(() => ({ messages: newMessages })),
  setConversations: (newConversations) => set(() => ({ conversations: newConversations })),

  setWithUser: (user) => set(() => ({ withUser: user })),
}));

export default useChat;
