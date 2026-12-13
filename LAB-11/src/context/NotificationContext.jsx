import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const NotificationContext = createContext(null);
let nextId = 0;

export function NotificationProvider({ children }) {
  const [items, setItems] = useState([]);
  const dismiss = useCallback(
    (id) => setItems((current) => current.filter((item) => item.id !== id)),
    [],
  );
  const notify = useCallback(
    (message, kind = "success") => {
      const id = ++nextId;
      setItems((current) => [...current.slice(-2), { id, message, kind }]);
      window.setTimeout(() => dismiss(id), 4500);
      return id;
    },
    [dismiss],
  );
  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);
  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="demo-toasts" aria-live="polite" aria-atomic="false">
        {items.map((item) => (
          <div
            className={`alert ${item.kind === "error" ? "alert-danger" : "alert-success"}`}
            role={item.kind === "error" ? "alert" : "status"}
            key={item.id}
          >
            <span>{item.message}</span>
            <button
              type="button"
              className="btn-close ms-3"
              aria-label="Dismiss notification"
              onClick={() => dismiss(item.id)}
            />
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

// Context hooks stay beside their providers so consumers share one context contract.
// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context)
    throw new Error(
      "useNotifications must be used inside NotificationProvider.",
    );
  return context;
}
