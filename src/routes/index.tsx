import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Heading } from "@/components/ui/heading";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toaster";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";
import { homeFor } from "@/app/access";
import { PersonAvatar } from "@/app/components/person";
import { firstName } from "@/app/format";
import { useSession } from "@/app/session";
import { employeesService } from "@/services/employeesService";
import type { Employee } from "@/services/types";

const DESCRIPTION =
  "Sign in to Crystal People Lite, the monthly performance check-in tool: three scores, one comment, and the trend over time.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — Crystal People Lite" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Sign in — Crystal People Lite" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your work email.")
  .email("That does not look like an email address.");

const FACTS = [
  ["One check-in a month", "Every person gets a single review each month. No cycles to launch, no forms to configure."],
  ["Three scores and a comment", "Output quality, attendance and teamwork on a five-point scale, with the reasoning written out."],
  ["A history that shows the trend", "Six months side by side, so a slow decline or a steady climb is visible before it becomes a surprise."],
] as const;

function LoginPage() {
  const { status, user, signIn } = useSession();
  const navigate = useNavigate();
  const demo = useQuery({
    queryKey: ["employees", "demo"],
    queryFn: () => employeesService.listDemoAccounts(),
    staleTime: Infinity,
  });
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<string | null>(null);

  // Already signed in: go straight to the right home.
  React.useEffect(() => {
    if (status === "ready" && user) void navigate({ to: homeFor(user.role), replace: true });
  }, [status, user, navigate]);

  const enter = (account: Employee) => {
    signIn(account);
    toast.success(`Signed in as ${account.name}`, {
      description: account.role === "manager" ? "Manager view" : "Employee view",
    });
    void navigate({ to: homeFor(account.role) });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter your work email.");
      return;
    }
    setError(null);
    setPending("form");
    const account = await employeesService.findByEmail(parsed.data);
    setPending(null);
    if (!account) {
      setError("No account uses that email. Try one of the demo accounts below.");
      return;
    }
    enter(account);
  };

  return (
    <div className="grid min-h-dvh bg-background text-foreground lg:grid-cols-2">
      <main className="flex flex-col px-6 py-8 md:px-14 md:py-12">
        <p className="flex items-center gap-2">
          <span className="font-display text-h3">Crystal People</span>
          <Badge variant="outline" size="sm">
            Lite
          </Badge>
        </p>

        <div className="my-auto flex w-full max-w-md flex-col gap-10 py-12">
          <div className="flex flex-col gap-3">
            <Heading as="h1" size="h1">
              Sign in
            </Heading>
            <Text tone="muted">Use your work email, or pick a demo account to look around.</Text>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <Field label="Work email" {...(error ? { error } : {})}>
              <Input
                type="email"
                size="lg"
                autoComplete="email"
                placeholder="name@crystalpeople.in"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
              />
            </Field>
            <Button type="submit" size="lg" loading={pending === "form"}>
              Continue
            </Button>
          </form>

          <section aria-labelledby="demo-heading" className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
              <h2 id="demo-heading" className="text-h4 font-semibold">
                Demo accounts
              </h2>
              <Text size="caption" tone="muted">
                No password needed
              </Text>
            </div>
            {demo.data ? (
              <ul className="flex flex-col">
                {demo.data.map((account) => (
                  <li key={account.id} className="border-b border-border last:border-0">
                    <button
                      type="button"
                      onClick={() => enter(account)}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-md py-3 text-left transition-colors hover:bg-muted/60",
                        focusRing,
                      )}
                    >
                      <PersonAvatar employee={account} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex items-center gap-2 text-ui font-medium">
                          {account.name}
                          <Badge variant={account.role === "manager" ? "brand" : "neutral"} size="sm">
                            {account.role === "manager" ? "Manager" : "Employee"}
                          </Badge>
                        </span>
                        <span className="truncate text-caption text-muted-foreground">
                          {account.email}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 pr-1 text-caption font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                        <span className="hidden sm:inline">Sign in as {firstName(account.name)}</span>
                        <Icon icon={ArrowRight} size="sm" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col gap-4 py-3" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-full" />
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-3 w-36" />
                      <Skeleton className="h-3 w-52" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <Button asChild variant="secondary" size="lg" className="w-full border-brand/50 text-brand hover:bg-brand/10">
            <a href="https://kailashaghav.vercel.app/" target="_blank" rel="noreferrer">
              Built by Kailash Aghav — Portfolio
              <Icon icon={ArrowUpRight} size="sm" />
            </a>
          </Button>
        </div>

        <Text size="caption" tone="muted">
          Sample data only.
        </Text>
      </main>

      <aside className="hidden border-l border-border bg-muted px-14 py-12 lg:flex lg:flex-col lg:justify-center">
        <div className="flex max-w-md flex-col gap-10">
          <p className="font-display text-h1 text-balance">
            A monthly check-in for a team of twenty.
          </p>
          <ol className="flex flex-col">
            {FACTS.map(([title, body], index) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] border-t border-border-strong py-5">
                <span className="font-mono text-caption text-muted-foreground">0{index + 1}</span>
                <span className="flex flex-col gap-1">
                  <span className="text-h4 font-semibold">{title}</span>
                  <span className="text-ui text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
