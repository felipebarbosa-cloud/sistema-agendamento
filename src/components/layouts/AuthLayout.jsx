import React from 'react';
import { Toaster } from "@/components/ui/toaster";

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
      <Toaster />
    </div>
  );
};

export default AuthLayout;