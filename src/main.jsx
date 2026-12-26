import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {ToastContainer} from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'react-toastify/dist/ReactToastify.css';
import '../public/css/style.css';
import App from './App';
import {useUIStore} from './store/uiStore';
const client=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:30000}}});
function ThemedToasts(){
  const theme=useUIStore(s=>s.theme);
  return <ToastContainer position="bottom-right" theme={theme} autoClose={3000} limit={3}/>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><QueryClientProvider client={client}><App/><ThemedToasts/></QueryClientProvider></BrowserRouter>);
