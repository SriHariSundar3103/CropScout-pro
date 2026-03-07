
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { AppProvider } from '@/context/app-context';
import { PageTransition } from '@/components/layout/page-transition';
import { ThemeProvider } from '@/components/theme-provider';
import { Alegreya as FontBody } from 'next/font/google';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const metadata: Metadata = {
  title: 'CropScout Pro',
  description: 'AI-Powered Agricultural Insights',
};

const fontBody = FontBody({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const bgImage = PlaceHolderImages.find(p => p.id === "login-background");
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {bgImage && <link rel="preload" href={bgImage.imageUrl} as="image" />}
      </head>
      <body className={cn("min-h-screen bg-background font-body antialiased", fontBody.variable)}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AppProvider>
            <PageTransition>
                {children}
            </PageTransition>
            </AppProvider>
            <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

    