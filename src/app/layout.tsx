import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "APSRTC - Admin Dashboard",
  description: "Andhra Pradesh State Road Transport Corporation - Admin Portal",
  icons: {
    icon: [
      { url: "/APSRTC.png" },
      { url: "/APSRTC.png", type: "image/png" },
    ],
    shortcut: "/APSRTC.png",
    apple: "/APSRTC.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link rel="icon" href="/APSRTC.png" type="image/png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const saved = localStorage.getItem('admin_dashboard_theme') || localStorage.getItem('admin_color_theme') || localStorage.getItem('admin_theme_mode') || localStorage.getItem('admin_theme') || 'light';
                document.documentElement.setAttribute('data-theme', saved);
                const isDark = ['dark', 'purple', 'green', 'blue', 'orange', 'purple-dark', 'green-dark', 'blue-dark', 'orange-dark'].includes(saved);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
                ['light', 'dark', 'purple', 'green', 'blue', 'orange', 'purple-dark', 'green-dark', 'blue-dark', 'orange-dark', 'purple-light', 'green-light', 'blue-light', 'orange-light', 'indigo'].forEach(t => document.documentElement.classList.remove('theme-' + t));
                document.documentElement.classList.add('theme-' + saved);
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
