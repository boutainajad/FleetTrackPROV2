import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  tableDensity: "comfortable", 
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setTableDensity(state, action) {
      state.tableDensity = action.payload;
    },
  },
});

export const { setTableDensity } = uiSlice.actions;
export const selectTableDensity = (state) => state.ui.tableDensity;
export default uiSlice.reducer;