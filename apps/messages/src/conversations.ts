// Typy zgodne z odpowiedziami backendu: PersonResponse, MessageResponse i ConversationResponse.
export type Person = { id: number; firstName: string; lastName: string };

export type Message = {
  id: number;
  author: Person;
  content: string;
  sentAt: string;
};

export type Conversation = {
  childId: number;
  firstName: string;
  lastName: string;
  groups: string[];
  parent: Person;
  // Bez nauczycieli nie ma kto odpisać, więc backend nie przyjmuje wiadomości.
  teachers: Person[];
  lastMessage: Message | null;
  unreadCount: number;
};

export const fullName = ({firstName, lastName}: { firstName: string; lastName: string }) => `${firstName} ${lastName}`;

export const formatTime = (sentAt: string) => new Date(sentAt)
  .toLocaleString("en-GB", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"});
