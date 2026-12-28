import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

const unreadMessagesSlice = createSlice({
  name: "unreadMessages",
  initialState: 0,
  reducers: {
    setUnreadMessages: (_, action: PayloadAction<number>) => action.payload,
  },
});

export const {setUnreadMessages} = unreadMessagesSlice.actions;
export default unreadMessagesSlice.reducer;
