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
  // Bez dyrekcji: rodzice piszą tu o zdrowiu i sprawach rodzinnych.
  messages: ["Teacher", "Parent"],
  settings: ["Admin", "Teacher", "Parent"],
} satisfies Record<string, UserRole[]>;
