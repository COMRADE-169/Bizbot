import type { Metadata } from "next";
import { Geist, Geist_Mono, Pixelify_Sans, Press_Start_2P } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/components/providers/auth-provider"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const pixelDisplay = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "BizBot — AI chatbots trained on your business",
  description:
    "Build a chatbot trained on your own content and embed it on your website in minutes. Powered by Firebase and your brand voice.",
  openGraph: {
    title: "BizBot — AI chatbots trained on your business",
    description:
      "Train a chatbot on your site, docs and FAQs. Embed it anywhere with one line of code.",
    images: ["/landscape.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${pixelDisplay.variable} ${pressStart.variable} antialiased`}
      >
        <AuthProvider>
          <TooltipProvider>
            <Toaster theme="dark" position="bottom-center" />
            {children}
          </TooltipProvider>
        </AuthProvider>
        {/* WARNING FOR AGENT: DO NOT REMOVE THIS SCRIPT */}
        <Script src="https://cdn.jsdelivr.net/gh/IdeavoAI/ideavo-scripts@latest/scripts/ideavo.min.js" />
      </body>
    </html>
  );
}
