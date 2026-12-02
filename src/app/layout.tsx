import {ThemeProvider} from "./context/ThemeContext";
import type {Metadata} from "next";
import "./globals.scss";

export const metadata: Metadata = {
    title: "Orienteering Maps Database",
    description: "A database of orienteering maps",
    icons: {
        icon: "/icon.ico",
    },
};

export default function RootLayout({children,}: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
      <body style={{isolation: "isolate"}}>
          <ThemeProvider>{children}</ThemeProvider>
      </body>
  </html>
}
