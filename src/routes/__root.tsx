import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { MotionConfig } from "motion/react";
import { Toaster } from "@/components/ui/toaster";
import { SessionProvider } from "@/app/session";
import { THEME_BOOT_SCRIPT } from "@/app/use-theme";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Crystal People Lite" },
      { name: "description", content: "Monthly performance check-ins for a team of 20: three scores, one comment, and the trend over time." },
      { name: "author", content: "Crystal People" },
      { property: "og:title", content: "Crystal People Lite" },
      { property: "og:description", content: "Monthly performance check-ins for a team of 20: three scores, one comment, and the trend over time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
    scripts: [{ children: THEME_BOOT_SCRIPT }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Keep this root providers-only: canvas preview routes (/__mockup,
// /__component) render inside it, so any chrome leaks into every frame.
// The toast outlet is invisible until a toast is shown, so it lives here too.
function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <MotionConfig reducedMotion="user">
        <SessionProvider>
          <Outlet />
        </SessionProvider>
      </MotionConfig>
      <Toaster />
    </QueryClientProvider>
  );
}
