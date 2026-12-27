import {useDispatch, useSelector} from "react-redux";
import type store from "./store.ts";

// Wersje hooków, które znają kształt store'a.
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>();

export const useUserRole = () => useAppSelector((state) => state.userData.userRole);
