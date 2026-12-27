import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

export type Parent = {
  id: number;
  name: string;
  email?: string;
  students: string[];
  phone: string;
  address: string;
};

const initialState: { parents: Parent[] } = {
  parents: [],
};

const allParentsSlice = createSlice({
  name: 'allParents',
  initialState,
  reducers: {
    addParent: (state, action: PayloadAction<Parent>) => {
      state.parents.push(action.payload);
    },
    removeParent: (state, action: PayloadAction<Parent['id']>) => {
      state.parents = state.parents.filter(
        (parent) => parent.id !== action.payload
      );
    },
    updateParent: (state, action: PayloadAction<Parent>) => {
      const index = state.parents.findIndex(
        (parent) => parent.id === action.payload.id
      );
      if (index !== -1) {
        state.parents[index] = action.payload;
      }
    },
  },
});

export const {addParent, removeParent, updateParent} = allParentsSlice.actions;
export default allParentsSlice.reducer;
