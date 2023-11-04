'use client';

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: {},
  cart: [],
  present_seller: {},
  all_sellers: [],
};

const storeInSession = (data: any) => {
  if (typeof window !== 'undefined' && data) {
    localStorage.setItem('wtx', JSON.stringify(data));
  }
};

const slice = createSlice({
  name: 'wtx',
  initialState,
  reducers: {
    storeUser(state, action) {
      state.user = action.payload;
      storeInSession(state);
    },
    storeCart(state, action) {
      state.cart = action.payload;
      storeInSession(state);
    },
    storePresentSeller(state, action) {
      state.present_seller = action.payload;
      storeInSession(state);
    },
    storeAllSellers(state, action) {
      state.all_sellers = action.payload;
      storeInSession(state);
    },
  },
});

export const { storeUser, storeCart, storePresentSeller, storeAllSellers } =
  slice.actions;

export default slice.reducer;
