import {jwtDecode} from "jwt-decode";
import {getToken} from "./authService";

// Guest to nowe konto, któremu administrator nie nadał jeszcze roli.
export type UserRole = "Admin" | "Teacher" | "Parent" | "Guest";

export type UserData = {
  userId: string;
  userFirstName: string;
  userRole: UserRole | "";
};

type TokenPayload = {
  Id: string;
  FirstName: string;
  Role: UserRole;
  exp?: number;
};

// Token to jedyne źródło danych o użytkowniku.
// Zwraca null, gdy tokenu nie ma, jest uszkodzony albo wygasł.
export const getCurrentUser = (): UserData | null => {
  const token = getToken();
  if (!token) return null;

  try {
    const {Id, FirstName, Role, exp} = jwtDecode<TokenPayload>(token);
    if (exp && exp * 1000 <= Date.now()) return null;

    return {userId: Id, userFirstName: FirstName, userRole: Role};
  } catch {
    return null;
  }
};
