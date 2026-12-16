import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toaster";
import { LogOut, RotateCcw } from "@/components/icons";
import { PageHeader, Section } from "@/app/components/layout";
import { PersonAvatar } from "@/app/components/person";
import { useCurrentUser, useSession } from "@/app/session";
import { useTheme } from "@/app/use-theme";
import { formatDate } from "@/services/config";
import { reviewsService } from "@/services/reviewsService";

export const Route = createFileRoute("/_workspace/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Crystal People Lite" },
      { name: "description", content: "Your profile, the light or dark theme, and the demo's sample data." },
      { property: "og:title", content: "Settings — Crystal People Lite" },
      { property: "og:description", content: "Your profile, the light or dark theme, and the demo's sample data." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const user = useCurrentUser();
  const { signOut } = useSession();
  const { dark, setDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [resetting, setResetting] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const profile = [
    ["Name", user.name],
    ["Work email", user.email],
    ["Job title", user.title],
    ["Department", user.department],
    ["Role", user.role === "manager" ? "Manager" : "Employee"],
    ["Joined", formatDate(user.joinedOn)],
  ] as const;

  const reset = async () => {
    setResetting(true);
    await reviewsService.resetDemoData();
    await queryClient.invalidateQueries({ queryKey: ["reviews"] });
    setResetting(false);
    setConfirmOpen(false);
    toast.success("Sample data restored", {
      description: "Reviews submitted or edited on this device were removed.",
    });
  };

  return (
    <>
      <PageHeader eyebrow="Settings" title="Your account" />
      <div className="flex max-w-2xl flex-col gap-10">
        <Section title="Profile" description="Managed by your people team. Ask them to correct anything that is wrong.">
          <div className="flex items-center gap-3">
            <PersonAvatar employee={user} size="lg" />
            <div className="flex flex-col">
              <span className="text-h4 font-semibold">{user.name}</span>
              <span className="text-ui text-muted-foreground">{user.title}</span>
            </div>
          </div>
          <dl className="flex flex-col">
            {profile.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 border-t border-border py-2.5 text-ui">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Appearance">
          <div className="flex items-center justify-between gap-6">
            <label htmlFor="dark-theme" className="flex flex-col gap-0.5">
              <span className="text-ui font-medium">Dark theme</span>
              <Text as="span" size="ui" tone="muted">
                Saved on this device.
              </Text>
            </label>
            <Switch
              id="dark-theme"
              checked={dark}
              onCheckedChange={(next) => {
                setDark(next);
                toast(next ? "Dark theme on" : "Light theme on");
              }}
            />
          </div>
        </Section>

        <Section
          title="Sample data"
          description="This demo keeps the reviews you submit in this browser only. Restoring removes them and brings back the original six months."
        >
          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="self-start">
                <Icon icon={RotateCcw} />
                Restore sample data
              </Button>
            </DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>Restore the sample data?</DialogTitle>
                <DialogDescription>
                  Reviews submitted or edited on this device will be removed. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <Button variant="destructive" loading={resetting} onClick={() => void reset()}>
                  Restore
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Section>

        <Section title="Session" description={`Signed in as ${user.email}.`}>
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => {
              signOut();
              toast("Signed out", { description: "See you at the next check-in." });
              void navigate({ to: "/" });
            }}
          >
            <Icon icon={LogOut} />
            Sign out
          </Button>
        </Section>
      </div>
    </>
  );
}
