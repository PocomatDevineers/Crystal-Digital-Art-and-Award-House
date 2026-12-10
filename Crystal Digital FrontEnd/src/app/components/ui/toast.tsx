import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

// Global toast/notification layer. Every mutation in the app — product/gallery/
// testimonial CRUD, quote + subscriber actions, settings, accounts, newsletter,
// the public contact + subscribe forms — reports its result here, so the user
// always gets a visible popup instead of a silent "nothing happened".

type ToastKind = "success" | "error" | "info";

type Toast = {
  id: number;
  kind: ToastKind;
  message: string;
};

type ToastApi = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastApi | undefined>(undefined);

let nextId = 0;

const STYLE: Record<
  ToastKind,
  { icon: typeof CheckCircle2; color: string; bg: string; border: string }
> = {
  success: { icon: CheckCircle2, color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  error: { icon: AlertCircle, color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
  info: { icon: Info, color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE" },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (kind: ToastKind, message: string, duration: number) => {
      const id = ++nextId;
      setToasts((prev) => [...prev, { id, kind, message }]);
      const timer = setTimeout(() => dismiss(id), duration);
      timers.current.set(id, timer);
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push("success", message, 3500),
      error: (message) => push("error", message, 6000),
      info: (message) => push("info", message, 4500),
      dismiss,
    }),
    [push, dismiss]
  );

  // Clear every pending auto-dismiss timer if the provider ever unmounts.
  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed top-4 right-4 z-[200] flex flex-col gap-3 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((t) => {
          const style = STYLE[t.kind];
          const Icon = style.icon;
          return (
            <div
              key={t.id}
              role={t.kind === "error" ? "alert" : "status"}
              className="toast-in pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-2xl"
              style={{ background: style.bg, border: `1px solid ${style.border}` }}
            >
              <Icon size={18} className="mt-0.5 flex-shrink-0" style={{ color: style.color }} />
              <p className="flex-1 text-sm font-medium text-gray-800 leading-snug break-words">
                {t.message}
              </p>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="flex-shrink-0 -mt-1 -mr-1 p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-black/5 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
