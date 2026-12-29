import type {UserRole} from "@preschool/auth";

// Kto widzi daną stronę. Korzystają z tego i menu, i trasy, żeby się nie rozjechały.
// To tylko wygoda interfejsu: samych danych pilnuje backend.
export const pageRoles = {
  teachers: ["Admin"],
  students: ["Admin", "Teacher"],
  parents: ["Admin"],
  groups: ["Admin"],
  attendance: ["Admin", "Teacher"],
  events: ["Admin"],
  users: ["Admin"],
  // Dyrekcja ma tu tylko ogłoszenia. W rozmowach rodzice piszą o zdrowiu i sprawach rodzinnych.
  messages: ["Admin", "Teacher", "Parent"],
  settings: ["Admin", "Teacher", "Parent"],
} satisfies Record<string, UserRole[]>;
