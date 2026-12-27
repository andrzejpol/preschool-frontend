import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export type UserData = {
  userId: string;
  userFirstName: string;
  userRole: string;
};

const initialState: UserData = {
  userId: '',
  userFirstName: '',
  userRole: ''
};

const userDataSlice = createSlice({
  name: 'userData',
  initialState,
  reducers: {
    setUserData: (state, action: PayloadAction<UserData>) => {
      state.userId = action.payload.userId;
      state.userFirstName = action.payload.userFirstName;
      state.userRole = action.payload.userRole;
    },
    clearUserData: (state) => {
      state.userId = '';
      state.userFirstName = '';
      state.userRole = '';
    }
  }
});

export const {setUserData, clearUserData} = userDataSlice.actions;
export default userDataSlice.reducer;