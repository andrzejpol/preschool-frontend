import {useCallback} from "react";
import {useDispatch, useSelector} from "react-redux";
import {apiClient} from "@preschool/auth";
import {setUnreadMessages} from "../slices/unreadMessagesSlice.ts";
import type store from "./store.ts";

// Wersje hooków, które znają kształt store'a.
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>();

export const useUserRole = () => useAppSelector((state) => state.userData.userRole);

// Zwraca funkcję, która pobiera liczbę nieprzeczytanych wiadomości do menu.
export const useRefreshUnreadMessages = () => {
  const dispatch = useAppDispatch();

  return useCallback(async () => {
    try {
      const {data} = await apiClient.get<{ count: number }>("/conversations/unread");
      dispatch(setUnreadMessages(data.count));
    } catch {
      // Licznik to dodatek: przy błędzie zostaje poprzednia liczba, a strona działa dalej.
    }
  }, [dispatch]);
};
