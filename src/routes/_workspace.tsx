import * as React from "react";
import { Outlet, createFileRoute, useLocation, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toaster";
import { canAccess, homeFor } from "@/app/access";
import { useSession } from "@/app/session";
import { AppShell } from "@/app/shell";

export const Route = createFileRoute("/_workspace")({
  component: WorkspaceLayout,
});

/** Guards every signed-in page: no session goes to sign-in, the wrong role goes home. */
function WorkspaceLayout() {
  const { status, user } = useSession();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const allowed = user ? canAccess(user.role, pathname) : false;

  React.useEffect(() => {
    if (status !== "ready") return;
    if (!user) {
      void navigate({ to: "/", replace: true });
    } else if (!allowed) {
      toast("That page is not part of your account", {
        description: user.role === "manager" ? "Showing the team overview instead." : "Showing your dashboard instead.",
      });
      void navigate({ to: homeFor(user.role), replace: true });
    }
  }, [status, user, allowed, navigate]);

  if (status !== "ready" || !user || !allowed) {
    return (
      <div role="status" aria-label="Loading" className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-12 md:px-10">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
    );
  }

  return (
    <AppShell user={user}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        <Outlet />
      </motion.div>
    </AppShell>
  );
}
