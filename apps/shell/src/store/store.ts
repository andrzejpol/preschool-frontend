import {configureStore} from '@reduxjs/toolkit';
import modalsReducer from '../slices/modalsSlice.ts';
import eventsSliceReducer from "../slices/eventsSlice.ts";
import loaderSliceReducer from "../slices/loaderSlice.ts";
import unreadMessagesReducer from "../slices/unreadMessagesSlice.ts";
import {userDataReducer} from "@preschool/auth";

const store = configureStore({
  reducer: {
    userData: userDataReducer,
    modals: modalsReducer,
    events: eventsSliceReducer,
    loaders: loaderSliceReducer,
    unreadMessages: unreadMessagesReducer,
  },
});

export default store;