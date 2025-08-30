import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthSessionProvider from "../components/auth/SessionProvider";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DevDocs Pro - Transform Postman Collections into Beautiful Docs",
  description: "Convert your Postman JSON collections into stunning, interactive API documentation. Built for developers, by developers.",
  keywords: "postman, api documentation, developer tools, api testing, documentation generator",
  authors: [{ name: "EasyTechInnovate" }],
  creator: "EasyTechInnovate",
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <AuthSessionProvider>
          <main className="flex-grow">
            {children}
          </main>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
