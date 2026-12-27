import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {apiClient} from "@preschool/auth";

export type Group = {
  id: number;
  name: string;
  supervisor: string;
};

export type NewGroup = {
  id: string;
  groupName: string;
  supervisors: string[];
};

type GroupsState = {
  groups: Group[];
  // Osobno od `status`, żeby dodawanie i usuwanie nie chowało listy za spinnerem.
  listStatus: 'loading' | 'ready' | 'failed';
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: unknown;
};

const initialState: GroupsState = {
  groups: [],
  listStatus: 'loading',
  status: 'idle',
  error: null,
};

const getErrorPayload = (error: unknown) =>
  (error as { response?: { data?: unknown } }).response?.data
  ?? {message: 'An unexpected error occurred. Please try again later.'};

export const addGroupAsync = createAsyncThunk(
  'groups/addGroupAsync',
  async (groupData: NewGroup, {rejectWithValue}) => {
    try {
      const response = await apiClient.post<Group>('/groups', groupData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  }
);

export const removeGroupAsync = createAsyncThunk(
  'groups/removeGroupAsync',
  async (groupId: number, {rejectWithValue}) => {
    try {
      await apiClient.delete(`/groups/${groupId}`);
      return groupId;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  }
);

export const updateGroupAsync = createAsyncThunk(
  'groups/updateGroupAsync',
  async (groupData: Group, {rejectWithValue}) => {
    try {
      const response = await apiClient.put<Group>(`/groups/${groupData.id}`, groupData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  }
);

export const fetchGroupsAsync = createAsyncThunk(
  'groups/fetchGroupsAsync',
  async (_: void, {rejectWithValue}) => {
    try {
      const response = await apiClient.get<Group[]>('/groups');
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  }
);

const groupsSlice = createSlice({
  name: 'groups',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addGroupAsync.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(addGroupAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.groups.push(action.payload);
      })
      .addCase(addGroupAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(removeGroupAsync.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(removeGroupAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.groups = state.groups.filter(
          (group) => group.id !== action.payload
        );
      })
      .addCase(removeGroupAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(updateGroupAsync.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(updateGroupAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const index = state.groups.findIndex(
          (group) => group.id === action.payload.id
        );
        if (index !== -1) {
          state.groups[index] = action.payload;
        }
      })
      .addCase(updateGroupAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(fetchGroupsAsync.pending, (state) => {
        // Raz pobrana lista zostaje na ekranie podczas odświeżania.
        if (state.listStatus !== 'ready') state.listStatus = 'loading';
        state.status = 'loading';
      })
      .addCase(fetchGroupsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.listStatus = 'ready';
        state.groups = action.payload;
      })
      .addCase(fetchGroupsAsync.rejected, (state, action) => {
        if (state.listStatus !== 'ready') state.listStatus = 'failed';
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default groupsSlice.reducer;
