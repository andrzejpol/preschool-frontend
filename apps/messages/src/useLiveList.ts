import {useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import type {LiveChange, MessagesAppProps} from "./MessagesApp.tsx";

// Pobiera listę i odświeża ją po każdym sygnale, który jej dotyczy.
// `concerns` musi być stałą funkcją spoza komponentu, bo jej zmiana zaczyna wszystko od nowa.
export const useLiveList = <T, >(
  url: string, subscribe: MessagesAppProps["subscribe"], concerns: (change: LiveChange) => boolean,
) => {
  const [items, setItems] = useState<T[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let lastRequest = 0;
    const load = async () => {
      const request = ++lastRequest;
      try {
        const {data} = await apiClient.get<T[]>(url);
        if (request !== lastRequest) return;
        setItems(data);
        setHasFailed(false);
      } catch {
        if (request === lastRequest) setHasFailed(true);
      }
    };

    load();
    const unsubscribe = subscribe((change) => {
      if (concerns(change)) load();
    });
    return () => {
      lastRequest = -1;
      unsubscribe();
    };
  }, [url, subscribe, concerns]);

  // Raz pobrana lista zostaje na ekranie, gdy nie uda się jej odświeżyć.
  return {items, setItems, hasFailed: hasFailed && !items};
};
