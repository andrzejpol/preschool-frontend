import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import {getCurrentUser, type UserData} from "./currentUser";

const noUser: UserData = {
  userId: '',
  userFirstName: '',
  userRole: ''
};

const userDataSlice = createSlice({
  name: 'userData',
  // Funkcja, bo stan odtwarzamy z tokenu przy każdym starcie aplikacji.
  initialState: (): UserData => getCurrentUser() ?? noUser,
  reducers: {
    setUserData: (_state, action: PayloadAction<UserData>) => action.payload,
    clearUserData: () => noUser,
  }
});

export const {setUserData, clearUserData} = userDataSlice.actions;
export default userDataSlice.reducer;
