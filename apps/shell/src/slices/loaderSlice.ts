import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

type LoaderState = {
  globalLoader: boolean;
  localLoaders: Record<string, boolean>;
};

const initialState: LoaderState = {
  globalLoader: false,
  localLoaders: {},
};

const loaderSlice = createSlice({
  name: 'loader',
  initialState,
  reducers: {
    showGlobalLoader: (state) => {
      state.globalLoader = true;
    },
    hideGlobalLoader: (state) => {
      state.globalLoader = false;
    },
    showLocalLoader: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      state.localLoaders[id] = true;
    },
    hideLocalLoader: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.localLoaders[id];
    },
  },
});

export const {
  showGlobalLoader,
  hideGlobalLoader,
  showLocalLoader,
  hideLocalLoader,
} = loaderSlice.actions;

export default loaderSlice.reducer;
