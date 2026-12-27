import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

export type Teacher = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  photo: string;
  phone: string;
  subjects: string[];
  classes: string[];
  address: string;
};

const initialState: { teachers: Teacher[] } = {
  teachers: [],
};

const allTeachersSlice = createSlice({
  name: 'allTeachers',
  initialState,
  reducers: {
    addTeacher: (state, action: PayloadAction<Teacher>) => {
      state.teachers.push(action.payload);
    },
    removeTeacher: (state, action: PayloadAction<Teacher['id']>) => {
      state.teachers = state.teachers.filter(
        (teacher) => teacher.id !== action.payload
      );
    },
    updateTeacher: (state, action: PayloadAction<Teacher>) => {
      const index = state.teachers.findIndex(
        (teacher) => teacher.id === action.payload.id
      );
      if (index !== -1) {
        state.teachers[index] = action.payload;
      }
    },
  },
});

export const {addTeacher, removeTeacher, updateTeacher} = allTeachersSlice.actions;
export default allTeachersSlice.reducer;
