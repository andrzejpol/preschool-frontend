import type {Person} from "./conversations.ts";
import {t} from "./translations.ts";

// Typ zgodny z AnnouncementResponse w backendzie.
export type Announcement = {
  id: number;
  author: Person;
  // null oznacza całe przedszkole.
  group: string | null;
  title: string;
  content: string;
  createdAt: string;
  // Dla rodzica i nauczyciela.
  isRead: boolean | null;
  // Tylko dla pracowników: ilu z obecnych rodziców przeczytało.
  readCount: number | null;
  parentCount: number | null;
};

export type AnnouncementGroup = { id: number; name: string };

export const wholePreschool = t("Whole preschool");
