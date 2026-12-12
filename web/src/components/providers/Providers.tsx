'use client';

import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgb(var(--lux-white))',
              color: 'rgb(var(--lux-charcoal))',
              border: '1px solid rgb(var(--lux-border))',
              boxShadow: 'var(--shadow-card)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: 'rgb(var(--lux-green))', secondary: '#FFFFFF' } },
            error: { iconTheme: { primary: 'rgb(var(--lux-red))', secondary: '#FFFFFF' } },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
