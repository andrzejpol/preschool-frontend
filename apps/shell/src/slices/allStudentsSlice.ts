import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

export type Student = {
  id: number;
  studentId: string;
  name: string;
  photo: string;
  phone: string;
  parents: string[];
  class: string;
  address: string;
};

const initialState: { students: Student[] } = {
  students: [],
};

const allStudentsSlice = createSlice({
  name: 'allStudents',
  initialState,
  reducers: {
    addStudent: (state, action: PayloadAction<Student>) => {
      state.students.push(action.payload);
    },
    removeStudent: (state, action: PayloadAction<Student['id']>) => {
      state.students = state.students.filter(
        (student) => student.id !== action.payload
      );
    },
    updateStudent: (state, action: PayloadAction<Student>) => {
      const index = state.students.findIndex(
        (student) => student.id === action.payload.id
      );
      if (index !== -1) {
        state.students[index] = action.payload;
      }
    },
  },
});

export const {addStudent, removeStudent, updateStudent} = allStudentsSlice.actions;
export default allStudentsSlice.reducer;
