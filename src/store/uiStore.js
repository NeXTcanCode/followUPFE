import {create} from 'zustand';
export const useUIStore=create(set=>({
  theme:localStorage.getItem('theme') === 'dark' ? 'dark' : 'light',
  themeSaving:false,
  setTheme:theme=>{localStorage.setItem('theme',theme);document.documentElement.dataset.theme=theme;document.documentElement.dataset.bsTheme=theme;set({theme});}
}));
