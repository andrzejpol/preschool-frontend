import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export type UnreadMessages = { conversations: number; announcements: number };

const unreadMessagesSlice = createSlice({
  name: "unreadMessages",
  initialState: {conversations: 0, announcements: 0} as UnreadMessages,
  reducers: {
    setUnreadMessages: (_, action: PayloadAction<UnreadMessages>) => action.payload,
  },
});

export const {setUnreadMessages} = unreadMessagesSlice.actions;
export default unreadMessagesSlice.reducer;
