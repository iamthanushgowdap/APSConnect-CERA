import type { Metadata } from 'next';
import { Geist, Geist_Mono, Inter, Newsreader } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { NewNavbar } from '@/components/layout/new-navbar';
import { Footer } from '@/components/layout/footer';
import { AuthProvider } from '@/components/auth-provider';
import { SiteConfig } from '@/config/site';
import { StorageInitializer } from '@/components/storage-initializer';
import { ConditionalFooter } from '@/components/layout/conditional-footer';
import { GlobalMaintenanceGate } from '@/components/layout/maintenance-gate';
import { AppErrorBoundary } from '@/components/error-boundary';
import { PerformanceMonitor } from '@/components/performance/performance-monitor';
import { RoutePreloader } from '@/components/performance/route-preloader';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['400', '500', '600'],
});

// Simplified metadata to address potential SSR issues
export const metadata: Metadata = {
  title: "APSConnect", // Using a plain string
  description: "A modern platform for college communication and engagement for APS.", // Using a plain string
  manifest: '/manifest.json',
  // ogImage and other specific metadata can be added back once the root SSR issue is resolved.
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || localStorage.getItem('color-theme');
                  if (!theme) {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                  localStorage.setItem('theme', theme);
                  localStorage.removeItem('color-theme');
                } catch (e) {}
              })();
            `,
          }}
          suppressHydrationWarning={true}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${newsreader.variable} antialiased flex flex-col min-h-screen bg-background text-foreground`}>
        <AppErrorBoundary>
          <AuthProvider>
            <StorageInitializer />
            <RoutePreloader />
            <PerformanceMonitor />
            <NewNavbar />
            <main className="flex-grow">
              <GlobalMaintenanceGate>{children}</GlobalMaintenanceGate>
            </main>
            <ConditionalFooter />
          </AuthProvider>
        </AppErrorBoundary>
        <Toaster />
      </body>
    </html>
  );
}
// Force fresh deployment - 11-11-2025 04:02:48
