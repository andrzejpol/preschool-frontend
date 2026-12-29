import {locale} from "@preschool/i18n";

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

// Dokłada świeżo pobrane wiadomości do tych na ekranie. Gdy ominęło nas więcej niż jedna strona,
// zostaje sama nowa strona, bo inaczej w środku rozmowy powstałaby niewidoczna luka.
export const mergeMessages = (current: Message[], latest: Message[], pageSize: number) => {
  const lastShown = current.at(-1);
  if (lastShown && latest.length === pageSize && latest[0].id > lastShown.id) return latest;
  return [...new Map([...current, ...latest].map((message) => [message.id, message])).values()]
    .sort((a, b) => a.id - b.id);
};

export const fullName = ({firstName, lastName}: { firstName: string; lastName: string }) => `${firstName} ${lastName}`;

export const formatTime = (sentAt: string) => new Date(sentAt)
  .toLocaleString(locale, {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"});
