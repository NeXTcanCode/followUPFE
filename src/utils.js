import {format} from 'date-fns';
export const dateLabel=value=>value ? format(new Date(value),'EEE, d MMM · h:mm a') : 'No date';
export const localInput=value=>{
  if(!value) return '';
  const d=new Date(value);
  return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
};
export const errorMessage=e=>e.response?.data?.message || e.message || 'Something went wrong';
