"use client";

import { Toaster } from "react-hot-toast";

export const ToastProvider = () => {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "var(--popover)",
          color: "var(--popover-foreground)",
          border: "1px solid var(--border)",
          borderRadius: "14px",
          padding: "10px 14px",
          fontSize: "14px",
          boxShadow: "0 18px 50px -18px rgba(0,0,0,.45)",
        },
        success: { iconTheme: { primary: "var(--chart)", secondary: "var(--popover)" } },
        error: { iconTheme: { primary: "var(--destructive)", secondary: "var(--popover)" } },
      }}
    />
  );
};
