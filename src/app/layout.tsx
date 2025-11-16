import { ThemeProvider } from 'next-themes';
import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import Script from 'next/script';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: "Sohan Maali",
 
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" translate="no" suppressHydrationWarning className="h-full">
      <head>
        {/* <Script src="/assets/js/disableInspect.js" strategy="beforeInteractive" /> */}
      </head>
      <body className="min-h-screen bg-white dark:bg-gray-900"
        cz-shortcut-listen="true"
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        
            <main className="container mx-auto px-4 py-8 flex-grow">
              {children}
            </main>
          
          <div className="fixed bottom-0 right-0 z-40 flex flex-col items-end gap-4 p-4">
            {/* <ChatBot /> */}
          </div>

        </ThemeProvider>
      </body>
    </html>
  );
}
