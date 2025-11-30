import React from 'react';
import { Outlet } from 'react-router-dom';

const AuthLayout: React.FC = () => {
  return (
    <div className="app auth-layout">
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AuthLayout;