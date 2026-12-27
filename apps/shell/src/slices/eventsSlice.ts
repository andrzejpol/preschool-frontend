import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

export type SchoolEvent = {
  id: number;
  title: string;
  class: string;
  date: string;
  startTime: string;
  endTime: string;
};

const initialState: { events: SchoolEvent[] } = {
  events: [],
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    addEvent: (state, action: PayloadAction<SchoolEvent>) => {
      state.events.push(action.payload);
    },
    removeEvent: (state, action: PayloadAction<SchoolEvent['id']>) => {
      state.events = state.events.filter(
        (event) => event.id !== action.payload
      );
    },
    updateEvent: (state, action: PayloadAction<SchoolEvent>) => {
      const index = state.events.findIndex(
        (event) => event.id === action.payload.id
      );
      if (index !== -1) {
        state.events[index] = action.payload;
      }
    },
  },
});

export const {addEvent, removeEvent, updateEvent} = eventsSlice.actions;
export default eventsSlice.reducer;
