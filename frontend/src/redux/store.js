
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import panierReducer from './panierSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    panier: panierReducer
  }
});
