import type React from "react"
import type { Metadata, Viewport } from "next"
import { LanguageProvider } from "@/lib/language-context"
import { AuthProvider } from "@/lib/auth-context"
import { AdminProvider } from "@/lib/admin-context"
import { GlobalLoading } from "@/components/globalLoading"
import "./globals.css"

export const metadata: Metadata = {
  title: "Event Venues | Find & Book Spaces",
  description:
    "Discover and book unique apartments, rooftops, villas, and event spaces across Georgia.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased overscroll-none">
        <GlobalLoading />
        <AuthProvider>
          <AdminProvider>
            <LanguageProvider>
              {children}
            </LanguageProvider>
          </AdminProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
