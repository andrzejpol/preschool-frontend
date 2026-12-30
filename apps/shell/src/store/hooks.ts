import {useCallback} from "react";
import {useDispatch, useSelector} from "react-redux";
import {apiClient} from "@preschool/auth";
import {setUnreadMessages} from "../slices/unreadMessagesSlice.ts";
import type store from "./store.ts";

// Wersje hooków, które znają kształt store'a.
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>();

export const useUserRole = () => useAppSelector((state) => state.userData.userRole);

// Szybkie zmiany wywołują kilka zapytań naraz, a liczy się tylko odpowiedź na ostatnie.
let lastRequest = 0;

const countUnread = async (path: string) => (await apiClient.get<{ count: number }>(`/${path}/unread`)).data.count;

// Zwraca funkcję, która pobiera liczby nieprzeczytanych rozmów i ogłoszeń.
// Dyrekcja nie czyta rozmów, a ogłoszenia sama pisze, więc nie ma licznika.
export const useRefreshUnreadMessages = () => {
  const dispatch = useAppDispatch();
  const role = useUserRole();

  return useCallback(async () => {
    const request = ++lastRequest;
    try {
      const [conversations, announcements] = await Promise.all([
        role === "Admin" ? 0 : countUnread("conversations"),
        role === "Admin" ? 0 : countUnread("announcements"),
      ]);
      if (request === lastRequest) dispatch(setUnreadMessages({conversations, announcements}));
    } catch {
      // Licznik to dodatek: przy błędzie zostaje poprzednia liczba, a strona działa dalej.
    }
  }, [dispatch, role]);
};
