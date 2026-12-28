import {configureStore} from '@reduxjs/toolkit';
import modalsReducer from '../slices/modalsSlice.ts';
import allStudentsReducer from "../slices/allStudentsSlice.ts";
import allParentsReducer from "../slices/allParentsSlice.ts";
import eventsSliceReducer from "../slices/eventsSlice.ts";
import loaderSliceReducer from "../slices/loaderSlice.ts";
import {userDataReducer} from "@preschool/auth";

const store = configureStore({
  reducer: {
    userData: userDataReducer,
    modals: modalsReducer,
    allStudents: allStudentsReducer,
    allParents: allParentsReducer,
    events: eventsSliceReducer,
    loaders: loaderSliceReducer,
  },
});

export default store;