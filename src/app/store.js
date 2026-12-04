import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./uiSlice";

export function createAppStore() {
  return configureStore({
    reducer: { ui: uiReducer },
  });
}