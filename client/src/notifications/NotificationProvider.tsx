import { useCallback, useRef, useState } from "react";
import type { ReactNode, SyntheticEvent } from "react";
import { Alert, Snackbar } from "@mui/material";
import type { AlertColor, SnackbarCloseReason } from "@mui/material";
import { NotificationContext } from "./useNotification";
import type { Notify } from "./useNotification";

type NotificationState = {
  id: number;
  message: string;
  severity: AlertColor;
};

export default function NotificationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [notification, setNotification] = useState<NotificationState | null>(
    null,
  );
  const nextId = useRef(0);

  const notify = useCallback<Notify>((message, severity = "success") => {
    nextId.current += 1;

    setNotification({
      id: nextId.current,
      message,
      severity,
    });
  }, []);

  function handleClose(
    _event: Event | SyntheticEvent,
    reason?: SnackbarCloseReason,
  ) {
    if (reason === "clickaway") return;
    setNotification(null);
  }

  return (
    <NotificationContext.Provider value={notify}>
      {children}

      {notification && (
        <Snackbar
          key={notification.id}
          open
          autoHideDuration={4000}
          onClose={handleClose}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            severity={notification.severity}
            variant="filled"
            onClose={handleClose}
            sx={{ width: "100%" }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      )}
    </NotificationContext.Provider>
  );
}
