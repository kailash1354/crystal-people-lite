import { createFileRoute, redirect } from "@tanstack/react-router";

// The preview can retain /index as its selected address; the app home is /.
export const Route = createFileRoute("/index")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});