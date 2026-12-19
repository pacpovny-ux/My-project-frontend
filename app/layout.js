import "./globals.css";
import { Inter } from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import TaskModal from "@/components/TaskModal";
import Toaster from "@/components/Toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "TaskFlow",
  description: "Plan, track and finish your work with TaskFlow.",
};

// Applies the saved theme before first paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem('taskflow:theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={inter.className}>
        <AppProvider>
          {children}
          <TaskModal />
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
