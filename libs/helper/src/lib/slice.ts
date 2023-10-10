import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: {},
};

const storeInSession = (data: any) =>
  localStorage.setItem('wtx', JSON.stringify(data));

const slice = createSlice({
  name: 'wtx',
  initialState,
  reducers: {
    storeUser(state, action) {
      state.user = action.payload;
      storeInSession(state);
    },
  },
});

export const { storeUser } = slice.actions;

export default slice.reducer;
