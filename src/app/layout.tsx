import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'Askly — Beautiful Forms, Effortlessly',
  description: 'Create beautiful, conversational forms that people love to fill out.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              color: '#f5f5f5',
              border: '1px solid #2a2a2a',
              borderRadius: '8px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#facc15', secondary: '#000' } },
          }}
        />
      </body>
    </html>
  )
}
