import {create} from 'zustand';
export const useCalendarContextStore=create(set=>({
  owner:null,context:null,
  save:(owner,context)=>set({owner,context:context||null}),
  clear:()=>set({owner:null,context:null})
}));
