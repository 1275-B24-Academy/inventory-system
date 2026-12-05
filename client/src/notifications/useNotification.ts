import { createContext, useContext } from "react";
import type { AlertColor } from "@mui/material";

export type Notify = (message: string, severity?: AlertColor) => void;

export const NotificationContext = createContext<Notify | null>(null);

export function useNotification() {
  const context = useContext(NotificationContext);

  if (context === null) {
    throw new Error("useNotification phải nằm trong NotificationProvider.");
  }

  return context;
}
