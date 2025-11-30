// Tệp: src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Import axios config để apply cho toàn bộ app
import './config/axios.config';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')!).render(
   <BrowserRouter>
      <App />
   </BrowserRouter>
);