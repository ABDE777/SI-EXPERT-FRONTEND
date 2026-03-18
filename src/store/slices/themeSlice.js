import { createSlice } from '@reduxjs/toolkit';

const getStoredTheme = () => localStorage.getItem('theme') || 'light';

const initialState = {
  theme: getStoredTheme(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('theme', state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;

// Selector
export const selectTheme = (state) => state.theme.theme;

export default themeSlice.reducer;
