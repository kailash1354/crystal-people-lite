import * as React from "react";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Callout,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ChartFrame,
  ChartLegend,
  ChartTooltip,
  chartAxis,
  chartColors,
  chartGrid,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  Heading,
  Icon,
  Input,
  Kbd,
  Label,
  Progress,
  RadialGauge,
  RatingScale,
  Select,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  Stat,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  Timeline,
  TimelineItem,
  Tooltip,
  Trend,
  toast,
} from "@/index";
import { CartesianGrid, Line, LineChart, Tooltip as ChartHover, XAxis, YAxis } from "recharts";
import {
  Bell,
  CalendarClock,
  CircleAlert,
  Download,
  Info,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  Target,
  Trash2,
  TriangleAlert,
  UserPlus,
  CheckCircle2,
} from "@/components/icons";
import { Token } from "./shell";

export interface Section {
  id: string;
  name: string;
  summary: string;
  demo: React.ReactNode;
  code: string;
}

/** A labelled specimen: the live component with its variant name underneath. */
function Spec({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-start gap-2.5 ${className ?? ""}`}>
      <div className="flex min-h-8 w-full items-center">{children}</div>
      <Token>{label}</Token>
    </div>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-caption text-muted-foreground">{title}</p>
      <div className="flex flex-wrap items-start gap-x-8 gap-y-6">{children}</div>
    </div>
  );
}

function Stack({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-10">{children}</div>;
}

const ENGAGEMENT = [
  { quarter: "Q1", engineering: 71, sales: 64 },
  { quarter: "Q2", engineering: 74, sales: 66 },
  { quarter: "Q3", engineering: 73, sales: 70 },
  { quarter: "Q4", engineering: 78, sales: 72 },
];

function RatingScaleDemo() {
  const [value, setValue] = React.useState<number | null>(4);
  const [empty, setEmpty] = React.useState<number | null>(null);
  return (
    <div className="grid max-w-2xl gap-x-10 gap-y-8 sm:grid-cols-2">
      <div className="flex flex-col gap-2.5">
        <Label id="rs-teamwork">Teamwork</Label>
        <RatingScale aria-labelledby="rs-teamwork" value={value} onValueChange={setValue} />
        <Token>value={"{4}"}</Token>
      </div>
      <div className="flex flex-col gap-2.5">
        <Label id="rs-attendance">Attendance</Label>
        <RatingScale aria-labelledby="rs-attendance" value={empty} onValueChange={setEmpty} />
        <Token>value={"{null}"}</Token>
      </div>
      <div className="flex flex-col gap-2.5">
        <Label id="rs-sm">Pulse: I know what is expected of me</Label>
        <RatingScale
          aria-labelledby="rs-sm"
          size="sm"
          value={3}
          onValueChange={() => {}}
          options={[
            { value: 1, label: "Strongly disagree" },
            { value: 2, label: "Disagree" },
            { value: 3, label: "Agree" },
            { value: 4, label: "Strongly agree" },
          ]}
        />
        <Token>size="sm" options</Token>
      </div>
      <div className="flex flex-col gap-2.5">
        <Label id="rs-disabled">Output quality</Label>
        <RatingScale aria-labelledby="rs-disabled" value={5} onValueChange={() => {}} disabled />
        <Token>disabled</Token>
      </div>
    </div>
  );
}

const UNSORTED: Section[] = [
  {
    id: "avatar",
    name: "Avatar",
    summary: "A person, as a photo or their initials. Group them for reviewers and attendees.",
    demo: (
      <Stack>
        <Row title="Sizes">
          {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
            <Spec key={s} label={`size="${s}"`}>
              <Avatar name="Priya Nair" size={s} />
            </Spec>
          ))}
        </Row>
        <Row title="Tones — telling people apart without a second hue">
          {(["neutral", "brand", "accent", "ink", "outline"] as const).map((t) => (
            <Spec key={t} label={`tone="${t}"`}>
              <Avatar name="Priya Nair" tone={t} />
            </Spec>
          ))}
        </Row>
        <Row title="In context — peer reviewers">
          <div className="flex items-center gap-3">
            <AvatarGroup>
              <Avatar name="Tomás Ortega" size="sm" />
              <Avatar name="Hannah Lindqvist" size="sm" />
              <Avatar name="Kofi Mensah" size="sm" />
            </AvatarGroup>
            <Text size="ui" tone="muted">
              3 peers nominated · 2 responded
            </Text>
          </div>
        </Row>
      </Stack>
    ),
    code: `<Avatar name="Priya Nair" size="sm" />

<AvatarGroup>
  <Avatar name="Tomás Ortega" size="sm" />
  <Avatar name="Hannah Lindqvist" size="sm" />
</AvatarGroup>`,
  },
  {
    id: "badge",
    name: "Badge",
    summary: "A compact status or category. Neutral by default; colour only when it carries meaning.",
    demo: (
      <Stack>
        <Row title="Variants">
          <Spec label='variant="neutral"'><Badge>Draft</Badge></Spec>
          <Spec label='variant="outline"'><Badge variant="outline">Not started</Badge></Spec>
          <Spec label='variant="brand"'><Badge variant="brand" dot>In progress</Badge></Spec>
          <Spec label='variant="success"'><Badge variant="success" dot>On track</Badge></Spec>
          <Spec label='variant="warning"'><Badge variant="warning" dot>At risk</Badge></Spec>
          <Spec label='variant="destructive"'><Badge variant="destructive" dot>Overdue</Badge></Spec>
        </Row>
        <Row title="Sizes">
          <Spec label='size="sm"'><Badge size="sm">Contractor</Badge></Spec>
          <Spec label='size="md"'><Badge size="md">Full-time</Badge></Spec>
        </Row>
      </Stack>
    ),
    code: `<Badge variant="success" dot>On track</Badge>
<Badge variant="outline">Not started</Badge>`,
  },
  {
    id: "button",
    name: "Button",
    summary: "Ink is the default action. Use brand once per flow, for the moment that matters most.",
    demo: (
      <Stack>
        <Row title="Variants">
          <Spec label='variant="primary"'><Button>Start review cycle</Button></Spec>
          <Spec label='variant="secondary"'><Button variant="secondary">Save draft</Button></Spec>
          <Spec label='variant="ghost"'><Button variant="ghost">Cancel</Button></Spec>
          <Spec label='variant="brand"'><Button variant="brand">Submit review</Button></Spec>
          <Spec label='variant="destructive"'><Button variant="destructive">Archive cycle</Button></Spec>
          <Spec label='variant="link"'><Button variant="link">View policy</Button></Spec>
        </Row>
        <Row title="Sizes">
          <Spec label='size="sm"'><Button size="sm" variant="secondary">Nudge</Button></Spec>
          <Spec label='size="md"'><Button size="md" variant="secondary">Request feedback</Button></Spec>
          <Spec label='size="lg"'><Button size="lg" variant="secondary">Continue to calibration</Button></Spec>
          <Spec label='size="icon"'>
            <Tooltip content="Add person">
              <Button size="icon" variant="secondary" aria-label="Add person">
                <Icon icon={UserPlus} />
              </Button>
            </Tooltip>
          </Spec>
        </Row>
        <Row title="States — press Tab to see the focus ring">
          <Spec label="with icon"><Button variant="secondary"><Icon icon={Download} />Export CSV</Button></Spec>
          <Spec label="loading"><Button loading>Sending reminders</Button></Spec>
          <Spec label="disabled"><Button disabled>Start review cycle</Button></Spec>
          <Spec label="disabled"><Button variant="secondary" disabled>Save draft</Button></Spec>
        </Row>
      </Stack>
    ),
    code: `<Button>Start review cycle</Button>
<Button variant="secondary"><Icon icon={Download} />Export CSV</Button>
<Button loading>Sending reminders</Button>`,
  },
  {
    id: "callout",
    name: "Callout",
    summary: "An inline message that stays on the page: deadlines, policy notes, blocking errors.",
    demo: (
      <div className="flex max-w-xl flex-col gap-3">
        <Callout icon={<Icon icon={Info} />} title="Reviews are shared after calibration">
          Employees see their manager review from 18 January.
        </Callout>
        <Callout variant="brand" icon={<Icon icon={CalendarClock} />} title="Calibration is scheduled">
          Engineering leads meet 11–15 January.
        </Callout>
        <Callout variant="success" icon={<Icon icon={CheckCircle2} />} title="All self reviews are in">
          Design completed the cycle two days early.
        </Callout>
        <Callout variant="warning" icon={<Icon icon={TriangleAlert} />} title="Self reviews close Friday">
          36 people have not started. Reminders go out tomorrow at 09:00.
        </Callout>
        <Callout variant="destructive" icon={<Icon icon={CircleAlert} />} title="Reminder could not be sent">
          Kofi Mensah has no work email on file.
        </Callout>
      </div>
    ),
    code: `<Callout variant="warning" icon={<Icon icon={TriangleAlert} />} title="Self reviews close Friday">
  36 people have not started.
</Callout>`,
  },
  {
    id: "card",
    name: "Card",
    summary: "A bounded surface for related content. Flat, hairline border, never a shadow.",
    demo: (
      <Stack>
        <Row title="Variants">
          <Spec label='variant="outline"' className="w-full max-w-sm">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Reduce time-to-hire to 30 days</CardTitle>
                <CardDescription>Company goal · Owner Hannah Lindqvist</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between text-ui">
                  <span className="text-muted-foreground">34 days, from 41</span>
                  <span className="font-medium tabular-nums">64%</span>
                </div>
                <Progress value={64} aria-label="Goal progress" />
              </CardContent>
              <CardFooter>
                <Badge variant="success" dot>On track</Badge>
                <Text size="caption" tone="muted" className="ml-auto">Updated 12 Dec</Text>
              </CardFooter>
            </Card>
          </Spec>
          <Spec label='variant="muted"' className="w-full max-w-xs">
            <Card variant="muted" className="w-full">
              <CardContent>
                <Text size="ui" tone="muted">Next one-on-one</Text>
                <Text className="mt-1 font-medium">Thursday 17 Dec, 14:00</Text>
                <Text size="ui" tone="muted">with Arjun Mehta · 3 talking points</Text>
              </CardContent>
            </Card>
          </Spec>
        </Row>
      </Stack>
    ),
    code: `<Card>
  <CardHeader>
    <CardTitle>Reduce time-to-hire to 30 days</CardTitle>
    <CardDescription>Company goal · Owner Hannah Lindqvist</CardDescription>
  </CardHeader>
  <CardContent><Progress value={64} aria-label="Goal progress" /></CardContent>
  <CardFooter><Badge variant="success" dot>On track</Badge></CardFooter>
</Card>`,
  },
  {
    id: "checkbox",
    name: "Checkbox",
    summary: "A binary or partial choice in a list or form. Always paired with a label.",
    demo: (
      <Row title="States">
        {[
          { id: "cb-1", label: "Unchecked", text: "Include contractors", props: {} },
          { id: "cb-2", label: "Checked", text: "Notify managers", props: { defaultChecked: true } },
          { id: "cb-3", label: "Indeterminate", text: "All teams", props: { checked: "indeterminate" as const } },
          { id: "cb-4", label: "Disabled", text: "Include alumni", props: { disabled: true } },
          { id: "cb-5", label: "Disabled checked", text: "Require self review", props: { disabled: true, defaultChecked: true } },
        ].map((c) => (
          <Spec key={c.id} label={c.label}>
            <div className="flex items-center gap-2">
              <Checkbox id={c.id} {...c.props} />
              <Label htmlFor={c.id} className="font-normal">{c.text}</Label>
            </div>
          </Spec>
        ))}
      </Row>
    ),
    code: `<div className="flex items-center gap-2">
  <Checkbox id="notify" defaultChecked />
  <Label htmlFor="notify">Notify managers</Label>
</div>`,
  },
  {
    id: "dialog",
    name: "Dialog",
    summary: "A modal for one short task or a confirmation. Focus is trapped; Escape closes it.",
    demo: (
      <Row title="Sizes">
        <Spec label='size="sm" — confirmation'>
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary">Archive cycle</Button></DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>Archive H1 2026 reviews?</DialogTitle>
                <DialogDescription>
                  248 reviews become read-only. Employees keep access to their own.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild><Button variant="secondary">Keep open</Button></DialogClose>
                <DialogClose asChild><Button variant="destructive">Archive</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Spec>
        <Spec label='size="md" — short form'>
          <Dialog>
            <DialogTrigger asChild><Button>Request feedback</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request feedback</DialogTitle>
                <DialogDescription>
                  Your request is visible to the recipient and your manager.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <Field label="From">
                  <Select defaultValue="tomas">
                    <option value="tomas">Tomás Ortega — Staff Engineer</option>
                    <option value="mei">Mei-Ling Zhao — Data Analyst</option>
                    <option value="kofi">Kofi Mensah — Account Executive</option>
                  </Select>
                </Field>
                <Field label="What would you like feedback on?" hint="One or two sentences is enough.">
                  <Textarea rows={3} defaultValue="How I ran the onboarding research handover in November." />
                </Field>
              </div>
              <DialogFooter>
                <DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose>
                <DialogClose asChild><Button>Send request</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Spec>
      </Row>
    ),
    code: `<Dialog>
  <DialogTrigger asChild><Button variant="secondary">Archive cycle</Button></DialogTrigger>
  <DialogContent size="sm">
    <DialogHeader>
      <DialogTitle>Archive H1 2026 reviews?</DialogTitle>
      <DialogDescription>248 reviews become read-only.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild><Button variant="secondary">Keep open</Button></DialogClose>
      <DialogClose asChild><Button variant="destructive">Archive</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
  },
  {
    id: "dropdown-menu",
    name: "DropdownMenu",
    summary: "Actions for one object, opened from a button. Destructive actions go last.",
    demo: (
      <Row title="Row actions">
        <Spec label="DropdownMenu">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" aria-label="Actions for Priya Nair">
                <Icon icon={MoreHorizontal} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Priya Nair</DropdownMenuLabel>
              <DropdownMenuItem><Icon icon={Bell} />Send reminder<DropdownMenuShortcut>R</DropdownMenuShortcut></DropdownMenuItem>
              <DropdownMenuItem><Icon icon={Pencil} />Change reviewer</DropdownMenuItem>
              <DropdownMenuItem><Icon icon={Mail} />Email manager</DropdownMenuItem>
              <DropdownMenuItem disabled><Icon icon={Download} />Export review</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive"><Icon icon={Trash2} />Remove from cycle</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Spec>
      </Row>
    ),
    code: `<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="secondary" size="icon" aria-label="Actions for Priya Nair">
      <Icon icon={MoreHorizontal} />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem><Icon icon={Bell} />Send reminder</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive"><Icon icon={Trash2} />Remove from cycle</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
  },
  {
    id: "empty-state",
    name: "EmptyState",
    summary: "What belongs here, and the one action that fills it.",
    demo: (
      <EmptyState
        className="max-w-xl"
        icon={<Icon icon={Target} size="lg" />}
        title="No goals for Q1 2027 yet"
        description="Goals you set or are assigned for the quarter appear here, along with the company priorities they support."
      >
        <Button><Icon icon={Plus} />Add goal</Button>
        <Button variant="ghost">Copy from Q4</Button>
      </EmptyState>
    ),
    code: `<EmptyState
  icon={<Icon icon={Target} size="lg" />}
  title="No goals for Q1 2027 yet"
  description="Goals you set or are assigned for the quarter appear here."
>
  <Button><Icon icon={Plus} />Add goal</Button>
</EmptyState>`,
  },
  {
    id: "field",
    name: "Field",
    summary: "Wraps one control with its label, hint and error, and wires them for screen readers.",
    demo: (
      <Stack>
        <div className="grid max-w-2xl gap-x-8 gap-y-6 sm:grid-cols-2">
          <Spec label="default"><Field label="Preferred name" className="w-full"><Input defaultValue="Priya" /></Field></Spec>
          <Spec label="hint"><Field label="Work email" hint="Used for review reminders." className="w-full"><Input type="email" defaultValue="priya.nair@crystalpeople.com" /></Field></Spec>
          <Spec label="error"><Field label="Start date" error="Start date can’t be after the review period ends." className="w-full"><Input defaultValue="14 Feb 2027" /></Field></Spec>
          <Spec label="disabled"><Field label="Employee ID" hint="Assigned by payroll." className="w-full"><Input disabled defaultValue="CP-00418" /></Field></Spec>
        </div>
      </Stack>
    ),
    code: `<Field label="Work email" hint="Used for review reminders.">
  <Input type="email" />
</Field>

<Field label="Start date" error="Start date can’t be after the review period ends.">
  <Input />
</Field>`,
  },
  {
    id: "heading",
    name: "Heading",
    summary: "Serif for display, h1 and h2; sans for h3 and h4. Choose the level and the look separately.",
    demo: (
      <div className="flex flex-col gap-6">
        {(
          [
            ["display", "People are the work."],
            ["h1", "Performance reviews"],
            ["h2", "Goals aligned to company priorities"],
            ["h3", "Engineering · 64 people"],
            ["h4", "Upcoming one-on-ones"],
          ] as const
        ).map(([size, text]) => (
          <div key={size} className="flex flex-col gap-1.5">
            <Heading as="p" size={size}>{text}</Heading>
            <Token>{`size="${size}"`}</Token>
          </div>
        ))}
      </div>
    ),
    code: `<Heading as="h1" size="h1">Performance reviews</Heading>
<Heading as="h2" size="h3">Engineering · 64 people</Heading>`,
  },
  {
    id: "icon",
    name: "Icon",
    summary: "Renders a glyph from the curated set at a fixed size and stroke.",
    demo: (
      <Row title="Sizes">
        {(["sm", "md", "lg"] as const).map((s) => (
          <Spec key={s} label={`size="${s}"`}><Icon icon={Target} size={s} /></Spec>
        ))}
        <Spec label="standalone, with label"><Icon icon={CircleAlert} label="Overdue" className="text-destructive" /></Spec>
      </Row>
    ),
    code: `import { Target } from "@/components/icons";

<Icon icon={Target} size="sm" />
<Icon icon={CircleAlert} label="Overdue" />`,
  },
  {
    id: "input",
    name: "Input",
    summary: "Single-line text entry. Use inside Field for a label and messages.",
    demo: (
      <Stack>
        <Row title="Sizes">
          <Spec label='size="sm"' className="w-48"><Input size="sm" placeholder="Filter by name" aria-label="Filter by name" /></Spec>
          <Spec label='size="md"' className="w-56"><Input placeholder="Search people" aria-label="Search people" /></Spec>
          <Spec label='size="lg"' className="w-64"><Input size="lg" placeholder="you@company.com" aria-label="Email" /></Spec>
        </Row>
        <Row title="States">
          <Spec label="filled" className="w-56"><Input defaultValue="Senior Product Designer" aria-label="Job title" /></Spec>
          <Spec label="aria-invalid" className="w-56"><Input aria-invalid defaultValue="priya.nair@" aria-label="Email" /></Spec>
          <Spec label="disabled" className="w-56"><Input disabled defaultValue="CP-00418" aria-label="Employee ID" /></Spec>
        </Row>
      </Stack>
    ),
    code: `<Input placeholder="Search people" aria-label="Search people" />
<Input size="lg" type="email" aria-invalid />`,
  },
  {
    id: "kbd",
    name: "Kbd",
    summary: "A keyboard key, for shortcut hints.",
    demo: (
      <Row title="In context">
        <Spec label="Kbd">
          <span className="flex items-center gap-1.5 text-ui text-muted-foreground">
            Open search <Kbd>⌘</Kbd><Kbd>K</Kbd>
          </span>
        </Spec>
        <Spec label="Kbd">
          <span className="flex items-center gap-1.5 text-ui text-muted-foreground">
            Submit <Kbd>⌘</Kbd><Kbd>Enter</Kbd>
          </span>
        </Spec>
      </Row>
    ),
    code: `Open search <Kbd>⌘</Kbd><Kbd>K</Kbd>`,
  },
  {
    id: "label",
    name: "Label",
    summary: "The text label for a control. Field uses it for you.",
    demo: (
      <Row title="Wired with htmlFor">
        <Spec label="Label" className="w-56">
          <div className="flex w-full flex-col gap-1.5">
            <Label htmlFor="label-demo">Manager</Label>
            <Input id="label-demo" defaultValue="Arjun Mehta" />
          </div>
        </Spec>
      </Row>
    ),
    code: `<Label htmlFor="manager">Manager</Label>
<Input id="manager" />`,
  },
  {
    id: "progress",
    name: "Progress",
    summary: "Linear completion for goals, cycles and checklists.",
    demo: (
      <div className="grid max-w-2xl gap-x-10 gap-y-6 sm:grid-cols-2">
        {(
          [
            ["brand", 85, "Self reviews submitted"],
            ["neutral", 39, "Manager reviews submitted"],
            ["success", 100, "Onboarding checklist"],
            ["warning", 46, "Hiring plan, at risk"],
            ["destructive", 18, "Compliance training, overdue"],
          ] as const
        ).map(([variant, value, label]) => (
          <div key={variant} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between text-ui">
              <span>{label}</span>
              <span className="text-muted-foreground tabular-nums">{value}%</span>
            </div>
            <Progress variant={variant} value={value} aria-label={label} />
            <Token>{`variant="${variant}"`}</Token>
          </div>
        ))}
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between text-ui">
            <span>Peer feedback</span>
            <span className="text-muted-foreground tabular-nums">72%</span>
          </div>
          <Progress size="sm" value={72} aria-label="Peer feedback" />
          <Token>size="sm"</Token>
        </div>
      </div>
    ),
    code: `<Progress value={85} aria-label="Self reviews submitted" />
<Progress variant="warning" size="sm" value={46} aria-label="Hiring plan" />`,
  },
  {
    id: "select",
    name: "Select",
    summary: "A native select for short, fixed lists.",
    demo: (
      <Row title="Sizes and states">
        <Spec label='size="sm"' className="w-40">
          <Select size="sm" aria-label="Cycle" defaultValue="h2"><option value="h2">H2 2026</option><option value="h1">H1 2026</option></Select>
        </Spec>
        <Spec label='size="md"' className="w-48">
          <Select aria-label="Department" defaultValue="eng">
            <option value="eng">Engineering</option><option value="design">Design</option><option value="people">People</option><option value="sales">Sales</option>
          </Select>
        </Spec>
        <Spec label='size="lg"' className="w-56">
          <Select size="lg" aria-label="Location" defaultValue="blr"><option value="blr">Bengaluru</option><option value="lis">Lisbon</option><option value="tor">Toronto</option></Select>
        </Spec>
        <Spec label="disabled" className="w-48">
          <Select disabled aria-label="Employment type" defaultValue="ft"><option value="ft">Full-time</option></Select>
        </Spec>
      </Row>
    ),
    code: `<Select aria-label="Department" defaultValue="eng">
  <option value="eng">Engineering</option>
  <option value="design">Design</option>
</Select>`,
  },
  {
    id: "separator",
    name: "Separator",
    summary: "A hairline rule — the system’s main structural device.",
    demo: (
      <Row title="Orientations">
        <Spec label='orientation="horizontal"' className="w-64">
          <div className="flex w-full flex-col gap-3 text-ui">
            <span>Compensation</span><Separator /><span>Time off</span>
          </div>
        </Spec>
        <Spec label='orientation="vertical"'>
          <div className="flex h-5 items-center gap-3 text-ui text-muted-foreground">
            <span>Design</span><Separator orientation="vertical" /><span>Bengaluru</span><Separator orientation="vertical" /><span>Joined Mar 2023</span>
          </div>
        </Spec>
      </Row>
    ),
    code: `<Separator />
<Separator orientation="vertical" />`,
  },
  {
    id: "skeleton",
    name: "Skeleton",
    summary: "A loading placeholder shaped like the content it stands in for.",
    demo: (
      <Row title="Loading a person row">
        <Spec label="Skeleton" className="w-72">
          <div className="flex w-full items-center gap-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        </Spec>
      </Row>
    ),
    code: `<Skeleton className="size-8 rounded-full" />
<Skeleton className="h-3 w-32" />`,
  },
  {
    id: "stat",
    name: "Stat",
    summary: "One headline figure with its label and change. Divide a row with hairlines, not cards.",
    demo: (
      <div className="grid gap-y-6 sm:grid-cols-3">
        <Stat label="Engagement score" value="78" delta="+4 pts" trend="positive" caption="vs. March pulse" className="sm:pr-6" />
        <Stat label="Regretted attrition" value="6.2%" delta="+1.1 pts" trend="negative" caption="trailing 12 months" className="border-border sm:border-l sm:px-6" />
        <Stat label="Headcount" value="248" delta="12 open roles" caption="across 5 offices" className="border-border sm:border-l sm:pl-6" />
      </div>
    ),
    code: `<Stat
  label="Engagement score"
  value="78"
  delta="+4 pts"
  trend="positive"
  caption="vs. March pulse"
/>`,
  },
  {
    id: "switch",
    name: "Switch",
    summary: "An instant on/off setting. Takes effect without a save step.",
    demo: (
      <Row title="States">
        {[
          { id: "sw-1", label: "Off", text: "Anonymous peer feedback", props: {} },
          { id: "sw-2", label: "On", text: "Weekly digest", props: { defaultChecked: true } },
          { id: "sw-3", label: "Disabled", text: "Share compensation bands", props: { disabled: true } },
          { id: "sw-4", label: "Disabled on", text: "Single sign-on", props: { disabled: true, defaultChecked: true } },
        ].map((s) => (
          <Spec key={s.id} label={s.label}>
            <div className="flex items-center gap-2.5">
              <Switch id={s.id} {...s.props} />
              <Label htmlFor={s.id} className="font-normal">{s.text}</Label>
            </div>
          </Spec>
        ))}
      </Row>
    ),
    code: `<div className="flex items-center gap-2.5">
  <Switch id="digest" defaultChecked />
  <Label htmlFor="digest">Weekly digest</Label>
</div>`,
  },
  {
    id: "table",
    name: "Table",
    summary: "Hairline rows, no stripes, right-aligned tabular figures.",
    demo: (
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Team</TableHead>
            <TableHead>Lead</TableHead>
            <TableHead align="right">Headcount</TableHead>
            <TableHead align="right">Open roles</TableHead>
            <TableHead align="right">Engagement</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(
            [
              ["Engineering", "Arjun Mehta", 64, 5, 81],
              ["Sales", "Kofi Mensah", 52, 4, 74],
              ["Design", "Priya Nair", 18, 1, 86],
              ["People", "Hannah Lindqvist", 11, 0, 79],
            ] as const
          ).map(([team, lead, hc, open, eng], i) => (
            <TableRow key={team} data-state={i === 2 ? "selected" : undefined}>
              <TableCell className="font-medium">{team}</TableCell>
              <TableCell>
                <span className="flex items-center gap-2"><Avatar name={lead} size="xs" />{lead}</span>
              </TableCell>
              <TableCell align="right">{hc}</TableCell>
              <TableCell align="right" className="text-muted-foreground">{open}</TableCell>
              <TableCell align="right">{eng}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    code: `<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Team</TableHead>
      <TableHead align="right">Headcount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow data-state="selected">
      <TableCell>Design</TableCell>
      <TableCell align="right">18</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
  },
  {
    id: "tabs",
    name: "Tabs",
    summary: "Sibling views of one object. Arrow keys move between tabs.",
    demo: (
      <Tabs defaultValue="goals" className="max-w-xl">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="goals">Goals <Badge size="sm">4</Badge></TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
          <TabsTrigger value="comp" disabled>Compensation</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Text size="ui" tone="muted">Senior Product Designer · Design · Reports to Arjun Mehta</Text>
        </TabsContent>
        <TabsContent value="goals">
          <Text size="ui" tone="muted">4 goals this quarter — 3 on track, 1 at risk.</Text>
        </TabsContent>
        <TabsContent value="feedback">
          <Text size="ui" tone="muted">7 pieces of feedback received since July.</Text>
        </TabsContent>
      </Tabs>
    ),
    code: `<Tabs defaultValue="goals">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="goals">Goals</TabsTrigger>
  </TabsList>
  <TabsContent value="goals">…</TabsContent>
</Tabs>`,
  },
  {
    id: "text",
    name: "Text",
    summary: "Running text at five sizes and six tones.",
    demo: (
      <Stack>
        <div className="flex flex-col gap-4">
          {(
            [
              ["lead", "A review is a conversation with a paper trail."],
              ["body", "Priya led the redesign of the onboarding checklist."],
              ["ui", "Tomás Ortega submitted his self review 2 hours ago"],
              ["caption", "Last synced 16 Dec 2026 at 09:42"],
              ["overline", "Review cycle"],
            ] as const
          ).map(([size, text]) => (
            <div key={size} className="flex flex-col gap-1">
              <Text size={size}>{text}</Text>
              <Token>{`size="${size}"`}</Token>
            </div>
          ))}
        </div>
        <Row title="Tones">
          {(["default", "muted", "brand", "success", "warning", "destructive"] as const).map((tone) => (
            <Spec key={tone} label={`tone="${tone}"`}><Text size="ui" tone={tone}>Due 18 December</Text></Spec>
          ))}
        </Row>
      </Stack>
    ),
    code: `<Text size="lead">A review is a conversation with a paper trail.</Text>
<Text size="ui" tone="muted">Last synced 16 Dec 2026 at 09:42</Text>`,
  },
  {
    id: "textarea",
    name: "Textarea",
    summary: "Multi-line entry for feedback, notes and review answers.",
    demo: (
      <div className="grid max-w-2xl gap-x-8 gap-y-6 sm:grid-cols-2">
        <Spec label="default">
          <Textarea aria-label="Review answer" placeholder="What went well this half?" />
        </Spec>
        <Spec label="disabled">
          <Textarea disabled aria-label="Submitted answer" defaultValue="Shipped the onboarding checklist redesign with no follow-up release." />
        </Spec>
      </div>
    ),
    code: `<Field label="What went well this half?">
  <Textarea rows={4} />
</Field>`,
  },
  {
    id: "tooltip",
    name: "Tooltip",
    summary: "A short hint on hover or focus. Required on icon-only buttons.",
    demo: (
      <Row title="Hover or focus">
        <Spec label="Tooltip">
          <Tooltip content="Send reminder">
            <Button variant="secondary" size="icon" aria-label="Send reminder"><Icon icon={Bell} /></Button>
          </Tooltip>
        </Spec>
        <Spec label="with shortcut">
          <Tooltip content={<>New goal <Kbd className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground">G</Kbd></>}>
            <Button variant="secondary"><Icon icon={Plus} />New goal</Button>
          </Tooltip>
        </Spec>
      </Row>
    ),
    code: `<Tooltip content="Send reminder">
  <Button variant="secondary" size="icon" aria-label="Send reminder">
    <Icon icon={Bell} />
  </Button>
</Tooltip>`,
  },
  {
    id: "chart",
    name: "Chart",
    summary: "A frame, tooltip and legend that style Recharts from the system's tokens.",
    demo: (
      <div className="flex max-w-2xl flex-col gap-4">
        <ChartLegend
          items={[
            { label: "Engineering", color: chartColors.series[0] },
            { label: "Sales", color: chartColors.series[3], dash: "5 4" },
          ]}
        />
        <ChartFrame aria-label="Engagement score by quarter for Engineering and Sales">
          <LineChart data={ENGAGEMENT} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid {...chartGrid} />
            <XAxis dataKey="quarter" {...chartAxis} />
            <YAxis domain={[60, 80]} {...chartAxis} />
            <ChartHover content={<ChartTooltip />} />
            <Line dataKey="engineering" name="Engineering" stroke={chartColors.series[0]} strokeWidth={1.75} isAnimationActive={false} />
            <Line dataKey="sales" name="Sales" stroke={chartColors.series[3]} strokeDasharray="5 4" strokeWidth={1.75} isAnimationActive={false} />
          </LineChart>
        </ChartFrame>
      </div>
    ),
    code: `<ChartFrame aria-label="Engagement score by quarter">
  <LineChart data={data}>
    <CartesianGrid {...chartGrid} />
    <XAxis dataKey="quarter" {...chartAxis} />
    <YAxis {...chartAxis} />
    <Tooltip content={<ChartTooltip />} />
    <Line dataKey="engineering" stroke={chartColors.series[0]} />
  </LineChart>
</ChartFrame>`,
  },
  {
    id: "radial-gauge",
    name: "RadialGauge",
    summary: "A ring that fills in proportion to a value, with the figure itself inside.",
    demo: (
      <Stack>
        <Row title="Sizes">
          {(["sm", "md", "lg"] as const).map((size) => (
            <Spec key={size} label={`size="${size}"`} className="min-h-28 justify-end">
              <RadialGauge value={4} max={5} size={size} aria-label="Teamwork score: 4 out of 5">
                {size === "sm" ? (
                  <span className="text-caption font-medium tabular-nums">4</span>
                ) : (
                  <span className="font-display text-h2 tabular-nums">4</span>
                )}
              </RadialGauge>
            </Spec>
          ))}
        </Row>
        <Row title="Variants">
          {(
            [
              ["brand", 12, 20],
              ["neutral", 3, 5],
              ["success", 5, 5],
              ["warning", 2, 5],
              ["destructive", 1, 5],
            ] as const
          ).map(([variant, value, max]) => (
            <Spec key={variant} label={`variant="${variant}"`}>
              <RadialGauge value={value} max={max} variant={variant} aria-label={`${value} of ${max}`}>
                <span className="font-display text-h3 tabular-nums">{value}</span>
                <span className="text-overline tracking-normal text-muted-foreground">of {max}</span>
              </RadialGauge>
            </Spec>
          ))}
        </Row>
      </Stack>
    ),
    code: `<RadialGauge value={12} max={20} size="lg" aria-label="December reviews submitted">
  <span className="font-display text-h2 tabular-nums">12</span>
  <span className="text-caption text-muted-foreground">of 20</span>
</RadialGauge>`,
  },
  {
    id: "rating-scale",
    name: "RatingScale",
    summary: "A labelled numeric scale for scoring one thing. Arrow keys move between points.",
    demo: <RatingScaleDemo />,
    code: `<Label id="teamwork">Teamwork</Label>
<RatingScale aria-labelledby="teamwork" value={score} onValueChange={setScore} />`,
  },
  {
    id: "sheet",
    name: "Sheet",
    summary: "A panel that slides in from the edge: navigation on a phone, details beside a list.",
    demo: (
      <Row title="Sides">
        {(["left", "right"] as const).map((side) => (
          <Spec key={side} label={`side="${side}"`}>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="secondary">Open {side} sheet</Button>
              </SheetTrigger>
              <SheetContent side={side}>
                <SheetTitle>Review cycle</SheetTitle>
                <SheetDescription>H2 2026 performance reviews close on Friday 18 December.</SheetDescription>
                <Progress value={72} aria-label="Self reviews submitted" />
                <Text size="ui" tone="muted">
                  178 of 248 self reviews submitted.
                </Text>
              </SheetContent>
            </Sheet>
          </Spec>
        ))}
      </Row>
    ),
    code: `<Sheet>
  <SheetTrigger asChild><Button variant="secondary">Open</Button></SheetTrigger>
  <SheetContent side="right">
    <SheetTitle>Review cycle</SheetTitle>
    <SheetDescription>Closes Friday 18 December.</SheetDescription>
  </SheetContent>
</Sheet>`,
  },
  {
    id: "timeline",
    name: "Timeline",
    summary: "A vertical sequence of dated entries. Mark the current one with the accent.",
    demo: (
      <Timeline className="max-w-xl">
        <TimelineItem variant="brand" title="December 2026" meta="Submitted 11 Dec 2026">
          <Text size="ui" tone="muted">
            Closed the year by landing the audit log ahead of the compliance deadline.
          </Text>
        </TimelineItem>
        <TimelineItem title="November 2026" meta="Submitted 27 Nov 2026">
          <Text size="ui" tone="muted">
            Cut dashboard load time from 4.1s to 1.6s and documented the approach for the team.
          </Text>
        </TimelineItem>
        <TimelineItem title="October 2026" meta="Submitted 28 Oct 2026">
          <Text size="ui" tone="muted">
            Ran the incident review for the 14 October outage calmly.
          </Text>
        </TimelineItem>
      </Timeline>
    ),
    code: `<Timeline>
  <TimelineItem variant="brand" title="December 2026" meta="Submitted 11 Dec 2026">
    <Text size="ui" tone="muted">Closed the year by landing the audit log.</Text>
  </TimelineItem>
  <TimelineItem title="November 2026" meta="Submitted 27 Nov 2026">…</TimelineItem>
</Timeline>`,
  },
  {
    id: "toaster",
    name: "Toaster",
    summary: "Brief confirmation that an action happened. Mount once; call toast() anywhere.",
    demo: (
      <Row title="Types">
        <Spec label="toast()">
          <Button variant="secondary" onClick={() => toast("Draft saved", { description: "Goal: reduce time-to-hire" })}>
            Default
          </Button>
        </Spec>
        <Spec label="toast.success()">
          <Button variant="secondary" onClick={() => toast.success("Review submitted", { description: "Priya Nair · December 2026" })}>
            Success
          </Button>
        </Spec>
        <Spec label="toast.error()">
          <Button variant="secondary" onClick={() => toast.error("The review was not saved", { description: "Check your connection and try again." })}>
            Error
          </Button>
        </Spec>
      </Row>
    ),
    code: `// once, near the root
<Toaster />

toast.success("Review submitted", { description: "Priya Nair · December 2026" });`,
  },
  {
    id: "trend",
    name: "Trend",
    summary: "The direction of a change as an arrow plus the amount, announced in words too.",
    demo: (
      <Stack>
        <Row title="Directions">
          <Spec label={`direction="up"`}><Trend direction="up">+0.4</Trend></Spec>
          <Spec label={`direction="down"`}><Trend direction="down">−1.3</Trend></Spec>
          <Spec label={`direction="flat"`}><Trend direction="flat">0.0</Trend></Spec>
        </Row>
        <Row title="Sizes">
          <Spec label={`size="sm"`}><Trend direction="up" size="sm">Improving</Trend></Spec>
          <Spec label={`size="md"`}><Trend direction="down" size="md">Declining</Trend></Spec>
        </Row>
      </Stack>
    ),
    code: `<Trend direction="up">+0.4</Trend>
<Trend direction="down" size="md">Declining</Trend>`,
  },
];

export const SECTIONS: Section[] = [...UNSORTED].sort((a, b) => a.name.localeCompare(b.name));
