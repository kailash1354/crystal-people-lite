import * as React from "react";
import { employeesService } from "@/services/employeesService";
import type { Employee } from "@/services/types";

/**
 * Demo session: remembers which seed user is signed in, on this device only.
 * There is no password and no real authentication. When Supabase Auth is
 * connected, replace this provider's internals with `supabase.auth` and keep
 * the `useSession()` shape.
 */
const KEY = "cp-lite:session";

interface SessionValue {
  /** `loading` until the saved session has been read after the page loads. */
  status: "loading" | "ready";
  user: Employee | null;
  signIn: (user: Employee) => void;
  signOut: () => void;
}

const SessionContext = React.createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<Pick<SessionValue, "status" | "user">>({
    status: "loading",
    user: null,
  });

  React.useEffect(() => {
    let cancelled = false;
    let savedId: string | null = null;
    try {
      savedId = window.localStorage.getItem(KEY);
    } catch {
      savedId = null;
    }
    if (!savedId) {
      setState({ status: "ready", user: null });
      return;
    }
    void employeesService.getById(savedId).then((user) => {
      if (!cancelled) setState({ status: "ready", user });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = React.useMemo<SessionValue>(
    () => ({
      ...state,
      signIn(user) {
        try {
          window.localStorage.setItem(KEY, user.id);
        } catch {
          // Storage blocked: the session lasts until the page is closed.
        }
        setState({ status: "ready", user });
      },
      signOut() {
        try {
          window.localStorage.removeItem(KEY);
        } catch {
          // Nothing to clear.
        }
        setState({ status: "ready", user: null });
      },
    }),
    [state],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = React.useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

/** The signed-in user. Only call inside the workspace layout, which guarantees one. */
export function useCurrentUser(): Employee {
  const { user } = useSession();
  if (!user) throw new Error("No signed-in user");
  return user;
}
