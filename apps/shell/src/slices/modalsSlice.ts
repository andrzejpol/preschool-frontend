import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

const initialState = {
  addTeacherModal: {
    isOpen: false,
  },
  addEventModal: {
    isOpen: false,
  },
  addStudentModal: {
    isOpen: false,
  },
  addParentModal: {
    isOpen: false,
  },
  addOpinionModal: {
    isOpen: false,
  }
};

type ModalAction = PayloadAction<{ modalName: keyof typeof initialState }>;

const modalsSlice = createSlice({
  name: 'modals',
  initialState,
  reducers: {
    openModal: (state, action: ModalAction) => {
      const {modalName} = action.payload;
      if (state[modalName]) {
        state[modalName].isOpen = true;
      }
    },
    closeModal: (state, action: ModalAction) => {
      const {modalName} = action.payload;
      if (state[modalName]) {
        state[modalName].isOpen = false;
      }
    }
  }
});

export const {openModal, closeModal} = modalsSlice.actions;
export default modalsSlice.reducer;