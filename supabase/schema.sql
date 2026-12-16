-- Crystal People Lite — database schema and seed data.
-- This file is NOT connected to the app. Run it in the Supabase SQL editor
-- when you are ready to replace the mock services in src/services/.
-- Generated from src/services/seed/, so it matches the in-app sample data.

create extension if not exists pgcrypto;

create table if not exists public.employees (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null unique,
  title       text not null,
  department  text not null check (department in ('Engineering', 'Design', 'Sales', 'Operations', 'HR')),
  role        text not null default 'employee' check (role in ('manager', 'employee')),
  manager_id  uuid references public.employees (id) on delete set null,
  joined_on   date not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.reviews (
  id              uuid primary key default gen_random_uuid(),
  employee_id     uuid not null references public.employees (id) on delete cascade,
  manager_id      uuid not null references public.employees (id),
  -- The month under review, as YYYY-MM (matches the `Month` type in the app).
  month           text not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  output_quality  smallint not null check (output_quality between 1 and 5),
  attendance      smallint not null check (attendance between 1 and 5),
  teamwork        smallint not null check (teamwork between 1 and 5),
  comment         text not null check (char_length(comment) between 40 and 600),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz,
  -- One review per employee per month. The app maps a violation (23505) to DuplicateReviewError.
  constraint reviews_one_per_month unique (employee_id, month)
);

create index if not exists reviews_month_idx on public.reviews (month);

-- Row level security. These policies assume each employees row is linked to
-- a Supabase Auth user by email; adjust if you add an auth_user_id column.
-- Roles live on employees.role for this demo. For a production system, move
-- them to a separate user_roles table so a user can never edit their own role.
alter table public.employees enable row level security;
alter table public.reviews enable row level security;

create or replace function public.current_employee_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.employees where email = (auth.jwt() ->> 'email')
$$;

create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.employees
    where email = (auth.jwt() ->> 'email') and role = 'manager'
  )
$$;

create policy "Managers read everyone, employees read themselves"
  on public.employees for select to authenticated
  using (public.is_manager() or id = public.current_employee_id());

create policy "Managers read all reviews, employees read their own"
  on public.reviews for select to authenticated
  using (public.is_manager() or employee_id = public.current_employee_id());

create policy "Managers write reviews as themselves"
  on public.reviews for insert to authenticated
  with check (public.is_manager() and manager_id = public.current_employee_id());

create policy "Managers edit their own reviews"
  on public.reviews for update to authenticated
  using (public.is_manager() and manager_id = public.current_employee_id())
  with check (public.is_manager() and manager_id = public.current_employee_id());

grant select on public.employees to authenticated;
grant select, insert, update on public.reviews to authenticated;

-- ---------------------------------------------------------------------------
-- Seed: 1 manager, 20 employees, 112 reviews (July to December 2026).
-- ---------------------------------------------------------------------------

insert into public.employees (id, name, email, title, department, role, manager_id, joined_on) values
  ('10000000-0000-4000-8000-000000000100', 'Ananya Krishnan', 'ananya.krishnan@crystalpeople.in', 'Head of People and Operations', 'HR', 'manager', null, '2019-02-04'),
  ('10000000-0000-4000-8000-000000000001', 'Arjun Mehta', 'arjun.mehta@crystalpeople.in', 'Senior Software Engineer', 'Engineering', 'employee', '10000000-0000-4000-8000-000000000100', '2022-03-14'),
  ('10000000-0000-4000-8000-000000000002', 'Kavya Reddy', 'kavya.reddy@crystalpeople.in', 'Frontend Engineer', 'Engineering', 'employee', '10000000-0000-4000-8000-000000000100', '2023-08-01'),
  ('10000000-0000-4000-8000-000000000003', 'Rohan Deshmukh', 'rohan.deshmukh@crystalpeople.in', 'Backend Engineer', 'Engineering', 'employee', '10000000-0000-4000-8000-000000000100', '2021-11-08'),
  ('10000000-0000-4000-8000-000000000004', 'Sneha Iyer', 'sneha.iyer@crystalpeople.in', 'QA Engineer', 'Engineering', 'employee', '10000000-0000-4000-8000-000000000100', '2026-05-18'),
  ('10000000-0000-4000-8000-000000000005', 'Vikram Rathore', 'vikram.rathore@crystalpeople.in', 'DevOps Engineer', 'Engineering', 'employee', '10000000-0000-4000-8000-000000000100', '2022-09-05'),
  ('10000000-0000-4000-8000-000000000006', 'Farhan Qureshi', 'farhan.qureshi@crystalpeople.in', 'Software Engineer', 'Engineering', 'employee', '10000000-0000-4000-8000-000000000100', '2026-06-15'),
  ('10000000-0000-4000-8000-000000000007', 'Meera Pillai', 'meera.pillai@crystalpeople.in', 'Product Designer', 'Design', 'employee', '10000000-0000-4000-8000-000000000100', '2021-06-21'),
  ('10000000-0000-4000-8000-000000000008', 'Aditya Banerjee', 'aditya.banerjee@crystalpeople.in', 'UX Researcher', 'Design', 'employee', '10000000-0000-4000-8000-000000000100', '2023-02-13'),
  ('10000000-0000-4000-8000-000000000009', 'Tanvi Kulkarni', 'tanvi.kulkarni@crystalpeople.in', 'Visual Designer', 'Design', 'employee', '10000000-0000-4000-8000-000000000100', '2025-10-06'),
  ('10000000-0000-4000-8000-000000000010', 'Karan Malhotra', 'karan.malhotra@crystalpeople.in', 'Account Executive', 'Sales', 'employee', '10000000-0000-4000-8000-000000000100', '2022-01-17'),
  ('10000000-0000-4000-8000-000000000011', 'Pooja Agarwal', 'pooja.agarwal@crystalpeople.in', 'Sales Development Representative', 'Sales', 'employee', '10000000-0000-4000-8000-000000000100', '2026-06-01'),
  ('10000000-0000-4000-8000-000000000012', 'Imran Sheikh', 'imran.sheikh@crystalpeople.in', 'Account Manager', 'Sales', 'employee', '10000000-0000-4000-8000-000000000100', '2021-04-12'),
  ('10000000-0000-4000-8000-000000000013', 'Nandini Rao', 'nandini.rao@crystalpeople.in', 'Sales Operations Analyst', 'Sales', 'employee', '10000000-0000-4000-8000-000000000100', '2023-11-20'),
  ('10000000-0000-4000-8000-000000000014', 'Siddharth Joshi', 'siddharth.joshi@crystalpeople.in', 'Account Executive', 'Sales', 'employee', '10000000-0000-4000-8000-000000000100', '2025-03-03'),
  ('10000000-0000-4000-8000-000000000015', 'Lakshmi Venkataraman', 'lakshmi.venkataraman@crystalpeople.in', 'Operations Lead', 'Operations', 'employee', '10000000-0000-4000-8000-000000000100', '2020-07-27'),
  ('10000000-0000-4000-8000-000000000016', 'Harpreet Kaur', 'harpreet.kaur@crystalpeople.in', 'Office and Facilities Coordinator', 'Operations', 'employee', '10000000-0000-4000-8000-000000000100', '2022-12-05'),
  ('10000000-0000-4000-8000-000000000017', 'Manoj Tiwari', 'manoj.tiwari@crystalpeople.in', 'Finance Operations Associate', 'Operations', 'employee', '10000000-0000-4000-8000-000000000100', '2024-04-22'),
  ('10000000-0000-4000-8000-000000000018', 'Divya Menon', 'divya.menon@crystalpeople.in', 'Customer Support Lead', 'Operations', 'employee', '10000000-0000-4000-8000-000000000100', '2021-09-13'),
  ('10000000-0000-4000-8000-000000000019', 'Ritika Chopra', 'ritika.chopra@crystalpeople.in', 'Talent Partner', 'HR', 'employee', '10000000-0000-4000-8000-000000000100', '2023-05-29'),
  ('10000000-0000-4000-8000-000000000020', 'Joseph Thomas', 'joseph.thomas@crystalpeople.in', 'HR Generalist', 'HR', 'employee', '10000000-0000-4000-8000-000000000100', '2024-08-19')
on conflict (id) do nothing;

insert into public.reviews (employee_id, manager_id, month, output_quality, attendance, teamwork, comment, created_at) values
  ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 5, 4, 'Led the payments retry rework and shipped it a sprint early with no rollbacks. Reviews for the two newer engineers were thorough. Next step is delegating more of the on-call triage.', '2026-07-25T04:00:00.000Z'),
  ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000100', '2026-08', 5, 5, 4, 'The invoice export bug that had been open since May is finally closed, and the write-up Arjun shared was clear enough for support to use directly. Perfect attendance at standups and planning.', '2026-08-26T05:11:00.000Z'),
  ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 5, 4, 'Solid month on the reporting API, though the pagination change needed a follow-up fix after release. Arjun flagged it himself within the hour, which I appreciated.', '2026-09-27T06:22:00.000Z'),
  ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000100', '2026-10', 5, 4, 5, 'Ran the incident review for the 14 October outage calmly and pulled in Sneha and Vikram early. Missed two planning sessions while heads-down, so let''s protect those next month.', '2026-10-28T07:33:00.000Z'),
  ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000100', '2026-11', 5, 5, 4, 'Cut dashboard load time from 4.1s to 1.6s and documented the approach for the team. Pairing sessions with Farhan are visibly paying off in Farhan''s pull requests.', '2026-11-29T08:44:00.000Z'),
  ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000100', '2026-12', 5, 5, 5, 'Closed the year by landing the audit log ahead of the compliance deadline and running a knowledge-share on it. The whole engineering group now leans on Arjun''s design notes.', '2026-12-08T09:55:00.000Z'),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 4, 4, 'Rebuilt the onboarding checklist screens to match Meera''s new designs with very few review comments. Reliable in standups and quick to unblock QA.', '2026-07-26T07:17:00.000Z'),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 5, 'Paired with Tanvi on the settings page and the hand-off was the smoothest we have had. The accessibility fixes on the form components were a welcome extra.', '2026-08-27T08:28:00.000Z'),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000100', '2026-09', 3, 4, 4, 'The table filters shipped with two regressions that Sneha caught late. Kavya fixed both the same day; adding a test pass before hand-off would prevent a repeat.', '2026-09-28T09:39:00.000Z'),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 4, 'Steady delivery on the notifications panel. Estimates were accurate and the pull requests were small and easy to review.', '2026-10-29T10:50:00.000Z'),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 4, 'Did not miss a single ceremony this month and still shipped the mobile navigation on schedule. Keep sharing work-in-progress screens in the design channel.', '2026-11-25T11:01:00.000Z'),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000100', '2026-12', 4, 4, 5, 'Volunteered to run the frontend guild session and walked the team through the new form patterns. The December release notes she drafted were used as written.', '2026-12-09T04:12:00.000Z'),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000100', '2026-07', 5, 4, 4, 'Excellent month. The queue migration went live with zero downtime and Rohan''s runbook is now the template for the team. Proactive in design reviews.', '2026-07-27T10:34:00.000Z'),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 4, 'Search indexing work landed on time. Quality remains high, though Rohan took on three parallel tickets and the last one slipped by a few days.', '2026-08-28T11:45:00.000Z'),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 4, 3, 'Delivered the rate limiter but skipped two design reviews and gave short answers in retro. Worth a conversation about workload: he has been on call three of the last five weeks.', '2026-09-29T04:56:00.000Z'),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 3, 3, 'Work is still correct but arriving later than estimated, and Rohan was late to standup six times. He mentioned the weekend deploys are wearing him down; we agreed to rotate those.', '2026-10-25T05:07:00.000Z'),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000100', '2026-11', 3, 3, 3, 'The webhook retries shipped with a bug that reached two customers. Rohan was quiet in planning and declined pairing. I have taken him off the on-call rota for December.', '2026-11-26T06:18:00.000Z'),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000100', '2026-12', 3, 2, 3, 'Four unplanned absences and the billing sync is a week behind. This is unlike the Rohan of the summer. We have agreed a lighter January scope and a weekly one-to-one to rebuild momentum.', '2026-12-10T07:29:00.000Z'),
  ('10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000100', '2026-07', 3, 5, 4, 'Still getting to know the codebase, so a few release checks ran long. Attendance is spotless and the bug reports are precise, with clear steps to reproduce.', '2026-07-28T05:51:00.000Z'),
  ('10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 5, 4, 'Caught the currency rounding issue before release, which would have affected every invoice. Test plans are now shared in advance of each sprint.', '2026-08-29T06:02:00.000Z'),
  ('10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 5, 3, 'Regression coverage for checkout is up from 61% to 84%. Feedback to developers was sometimes blunt in pull request threads; try a quick call for the contentious ones.', '2026-09-25T07:13:00.000Z'),
  ('10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 4, 'Automated the smoke suite so it runs in nine minutes instead of forty. Missed two retros because of a clashing vendor call, which we have now moved.', '2026-10-26T08:24:00.000Z'),
  ('10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 4, 'Consistent, careful testing on the mobile navigation release. Sneha''s hand-off notes to Kavya made the fixes straightforward.', '2026-11-27T09:35:00.000Z'),
  ('10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 4, 3, 'Kept deploys stable through the queue migration and wrote the rollback script we ended up needing. Tends to solve things alone; loop the backend team in earlier.', '2026-07-29T08:08:00.000Z'),
  ('10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 3, 'Cloud spend is down 11% after the instance right-sizing. The change was announced only after it shipped, which surprised two teams.', '2026-08-25T09:19:00.000Z'),
  ('10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 3, 4, 'Good recovery on communication: every infrastructure change this month had a notice in the channel a day ahead. Two late starts during the on-call week.', '2026-09-26T10:30:00.000Z'),
  ('10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000100', '2026-10', 5, 4, 3, 'Handled the 14 October outage with a clean failover in under twelve minutes. The post-incident fixes are thorough. Still prefers working solo over pairing.', '2026-10-27T11:41:00.000Z'),
  ('10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 4, 4, 'Staging environments now spin up in four minutes. Vikram ran a walkthrough for the engineers and took questions patiently, a clear step forward on collaboration.', '2026-11-28T04:52:00.000Z'),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000100', '2026-07', 2, 4, 3, 'First full month. Pull requests needed several rounds of changes and two tickets rolled over. Shows up prepared and asks good questions in standup.', '2026-07-25T11:25:00.000Z'),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000100', '2026-08', 3, 4, 3, 'Review rounds are down from four to two on average. The CSV import task was scoped well. Keep writing tests before asking for review.', '2026-08-26T04:36:00.000Z'),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000100', '2026-09', 3, 4, 3, 'Delivered the profile settings endpoints on time. Still hesitant to speak up in design discussions; the question about caching last week was exactly the right one.', '2026-09-27T05:47:00.000Z'),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000100', '2026-10', 3, 5, 4, 'Attended every ceremony and started pairing with Arjun twice a week. The difference shows: the audit trail ticket passed review on the first attempt.', '2026-10-28T06:58:00.000Z'),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 4, 4, 'Owned the email preferences feature end to end, including the migration. Estimates were accurate for the first time. Starting to help Sneha reproduce bugs.', '2026-11-29T07:09:00.000Z'),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000100', '2026-12', 4, 5, 4, 'Shipped the export scheduler with full test coverage and no review rework. Farhan is now the person newer joiners ask about the import pipeline.', '2026-12-13T08:20:00.000Z'),
  ('10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000100', '2026-07', 5, 4, 5, 'The onboarding redesign tested well with all eight pilot customers. Meera ran the sessions with Aditya and shared a concise summary the same week.', '2026-07-26T06:42:00.000Z'),
  ('10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000100', '2026-08', 5, 5, 5, 'Flawless month. Design specs for the settings area were complete before sprint planning, and engineering raised no clarifying questions.', '2026-08-27T07:53:00.000Z'),
  ('10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 5, 5, 'Notification designs needed a second pass after the research findings came in, which Meera took in her stride. She also coached Tanvi through her first design critique.', '2026-09-28T08:04:00.000Z'),
  ('10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000100', '2026-10', 5, 5, 4, 'The component audit removed 23 duplicate patterns from the product. Meera presented it to the whole company clearly. One hand-off to sales went out without a walkthrough.', '2026-10-29T09:15:00.000Z'),
  ('10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000100', '2026-11', 5, 4, 5, 'Strong work on the mobile navigation, shaped closely with Kavya. Two late arrivals to Monday planning; otherwise an excellent month.', '2026-11-25T10:26:00.000Z'),
  ('10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000100', '2026-12', 5, 5, 5, 'Led the 2027 design roadmap workshop and brought sales, support and engineering to an agreed top five. The quality and the way she gets there are both exemplary.', '2026-12-14T11:37:00.000Z'),
  ('10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 3, 4, 'Ran eight onboarding interviews and synthesised them into three clear themes. Missed a few standups while travelling for sessions; send a short written update on those days.', '2026-07-27T09:59:00.000Z'),
  ('10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 4, 'The churn interview report gave sales two concrete talking points. Attendance improved and the research calendar is now visible to everyone.', '2026-08-28T10:10:00.000Z'),
  ('10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000100', '2026-09', 3, 4, 4, 'The notifications study started late and the findings arrived after design had begun. Plan recruitment two weeks ahead so results land before the sprint.', '2026-09-29T11:21:00.000Z'),
  ('10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 5, 'Excellent collaboration this month: Aditya invited engineers to observe sessions, and five came. The pricing page study was well scoped.', '2026-10-25T04:32:00.000Z'),
  ('10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 4, 4, 'Dependable work on the navigation usability tests, delivered on the agreed date with clear recommendations.', '2026-11-26T05:43:00.000Z'),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000100', '2026-07', 3, 4, 3, 'Illustration work for the help centre is on brand, but two deliverables came in after the agreed date. Ask for feedback earlier rather than polishing alone.', '2026-07-28T04:16:00.000Z'),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000100', '2026-08', 3, 4, 4, 'Shared drafts midweek this month, which made critique much easier. The settings page icons still needed rework for small sizes.', '2026-08-29T05:27:00.000Z'),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 4, 3, 'The email templates look sharp and were delivered on schedule. Tanvi was quiet in critique; her eye for spacing is strong and the group would benefit from hearing it.', '2026-09-25T06:38:00.000Z'),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 4, 'Presented her first design critique with Meera''s support and handled questions well. The pricing page visuals shipped without revisions.', '2026-10-26T07:49:00.000Z'),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 4, 'Perfect attendance and a confident month. The mobile navigation icon set was ready ahead of Kavya''s build.', '2026-11-27T08:00:00.000Z'),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000100', '2026-12', 5, 4, 4, 'The year-in-review customer email is the best visual work the team produced this year, with a 41% open rate. Tanvi drove it from brief to send.', '2026-12-09T09:11:00.000Z'),
  ('10000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000100', '2026-07', 5, 4, 4, 'Closed Northwind Logistics and Sahyadri Foods, 128% of monthly target. Shared both call recordings with the team as examples.', '2026-07-29T07:33:00.000Z'),
  ('10000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 4, 'On target at 102%. Pipeline notes in the CRM are thinner than last month; keep next steps recorded after each call.', '2026-08-25T08:44:00.000Z'),
  ('10000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 4, 3, 'Hit 96% of target. Karan skipped the two deal reviews where Pooja had asked for his help on enterprise objections.', '2026-09-26T09:55:00.000Z'),
  ('10000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 3, 'Target met, but the Kaveri Textiles handover to Imran had no notes and the customer had to repeat their requirements. Handover documentation is part of the job.', '2026-10-27T10:06:00.000Z'),
  ('10000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000100', '2026-11', 3, 4, 2, '74% of target and two forecasted deals slipped without warning. Karan dismissed Nandini''s forecast questions in the team meeting. We spoke about tone and about updating the forecast weekly.', '2026-11-28T11:17:00.000Z'),
  ('10000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000100', '2026-12', 3, 3, 2, '68% of target. Missed three pipeline reviews and still has not handed over two accounts properly. We have set a written plan for January: weekly forecast, shared notes and joint calls with Imran.', '2026-12-10T04:28:00.000Z'),
  ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000100', '2026-07', 2, 4, 4, 'Booked 9 qualified meetings against a goal of 18 in her first full month. Call notes are careful and she is a generous teammate. Focus on opening lines for cold calls.', '2026-07-25T10:50:00.000Z'),
  ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000100', '2026-08', 3, 4, 4, '14 qualified meetings. The new call script is working; conversion from connect to meeting rose from 6% to 11%.', '2026-08-26T11:01:00.000Z'),
  ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000100', '2026-09', 3, 5, 4, '16 meetings and not a single missed call block. Pooja asked Karan for help on enterprise objections and did not get it, so I will pair her with Imran instead.', '2026-09-27T04:12:00.000Z'),
  ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 4, 'Reached goal with 19 qualified meetings. Three of them have already become proposals. Shared her objection notes with the other representatives.', '2026-10-28T05:23:00.000Z'),
  ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 5, '22 meetings, the team''s best month this year. Pooja also ran the Thursday role-play session without being asked.', '2026-11-29T06:34:00.000Z'),
  ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000100', '2026-12', 4, 5, 5, '20 meetings in a short month and two of her November leads closed. She has become the person new hires shadow. Ready to discuss the account executive track.', '2026-12-11T07:45:00.000Z'),
  ('10000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 4, 4, 'Renewed all five accounts due this month. Customers consistently mention how quickly Imran responds.', '2026-07-26T05:07:00.000Z'),
  ('10000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 5, 4, 'Net revenue retention at 104%. Attended every customer review and shared the Lotus Retail expansion plan with the team.', '2026-08-27T06:18:00.000Z'),
  ('10000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 4, 4, 'Steady month with no churn. The quarterly account plans were complete and on time.', '2026-09-28T07:29:00.000Z'),
  ('10000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000100', '2026-10', 3, 4, 4, 'Lost the Malabar Traders renewal after a pricing objection that surfaced late. Imran has since added a 90-day check-in for every account to catch this earlier.', '2026-10-29T08:40:00.000Z'),
  ('10000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 4, 4, 'Recovered well: took over Kaveri Textiles without handover notes and rebuilt the relationship in two calls.', '2026-11-25T09:51:00.000Z'),
  ('10000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 5, 3, 'Forecast accuracy within 4% this month. The reports are excellent; presenting them live rather than by email would give the team a chance to ask questions.', '2026-07-27T08:24:00.000Z'),
  ('10000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 5, 4, 'Rebuilt the pipeline dashboard and walked the representatives through it. Lead routing errors dropped from 31 to 7.', '2026-08-28T09:35:00.000Z'),
  ('10000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 5, 3, 'Accurate, punctual reporting as always. Nandini reworked the commission sheet alone when a quick check with finance would have saved a day.', '2026-09-29T10:46:00.000Z'),
  ('10000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000100', '2026-10', 5, 5, 4, 'Her territory analysis led directly to the regional reassignment that lifted meeting volume 18%. Outstanding, careful work.', '2026-10-25T11:57:00.000Z'),
  ('10000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 4, 'Forecast held within 5% despite two slipped deals. Nandini raised the risk early and stayed composed when challenged in the team meeting.', '2026-11-26T04:08:00.000Z'),
  ('10000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000100', '2026-07', 3, 4, 4, '83% of target. Discovery calls are friendly but end without a clear next step. Use the closing checklist on every call.', '2026-07-28T11:41:00.000Z'),
  ('10000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000100', '2026-08', 3, 3, 4, '79% of target and four late starts to the morning pipeline call. Proposal quality is fine; volume is the issue.', '2026-08-29T04:52:00.000Z'),
  ('10000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 4, 4, 'Best month so far at 101%, helped by the Deccan Pharma deal. Prepared thoroughly for that pitch and it showed.', '2026-09-25T05:03:00.000Z'),
  ('10000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000100', '2026-10', 3, 4, 4, 'Back to 84%. The pipeline is thin at the top; block two hours a day for outreach as we discussed.', '2026-10-26T06:14:00.000Z'),
  ('10000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000100', '2026-11', 3, 4, 3, '81% of target. Siddharth kept to himself this month and passed on the role-play sessions, which is where the outreach practice happens.', '2026-11-27T07:25:00.000Z'),
  ('10000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000100', '2026-07', 5, 5, 4, 'Renegotiated the courier contract for a 14% saving and had the new process documented before it went live. Every vendor review happened on schedule.', '2026-07-29T06:58:00.000Z'),
  ('10000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 5, 5, 'Coordinated the office move across four teams with no lost working days. A longer lead time on the furniture order would have avoided the last-minute rush.', '2026-08-25T07:09:00.000Z'),
  ('10000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000100', '2026-09', 5, 5, 5, 'Exceptional month. The quarterly close finished two days early and Lakshmi''s checklist is now used by finance as well.', '2026-09-26T08:20:00.000Z'),
  ('10000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000100', '2026-10', 5, 5, 4, 'Introduced the shared operations calendar that every department now relies on. Took one decision on vendor access without consulting HR; minor, and already corrected.', '2026-10-27T09:31:00.000Z'),
  ('10000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000100', '2026-11', 5, 4, 5, 'Ran the business continuity drill and closed all nine findings within the month. Out for three days, with handover notes so thorough that nothing stalled.', '2026-11-28T10:42:00.000Z'),
  ('10000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000100', '2026-12', 5, 5, 5, 'Finished the year by onboarding two new vendors and mentoring Manoj through his first audit. Lakshmi makes the whole operation calmer.', '2026-12-08T11:53:00.000Z'),
  ('10000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 5, 4, 'The new visitor process is working well and reception coverage was complete all month. Vendors and colleagues alike find Harpreet easy to work with.', '2026-07-25T09:15:00.000Z'),
  ('10000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 4, 'Managed the move-day logistics with Lakshmi. A couple of late arrivals, but nothing that affected coverage.', '2026-08-26T10:26:00.000Z'),
  ('10000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 4, 4, 'Reliable month. The pantry and supplies budget came in 8% under plan.', '2026-09-27T11:37:00.000Z'),
  ('10000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000100', '2026-10', 3, 3, 4, 'Front desk was uncovered on five mornings and two maintenance requests went unanswered for over a week. Harpreet mentioned a longer commute since moving house.', '2026-10-28T04:48:00.000Z'),
  ('10000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 3, 4, 'The annual fire-safety inspection was organised well. Late on seven days, though; we have agreed a 9:30 start to fit the new commute.', '2026-11-29T05:59:00.000Z'),
  ('10000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000100', '2026-12', 3, 2, 4, 'Still late on six days under the adjusted schedule, with three absences not reported in advance. The work itself is fine and colleagues value her. Attendance needs to stabilise in January.', '2026-12-09T06:10:00.000Z'),
  ('10000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 4, 3, 'Vendor payments went out on time and reconciliations were clean. Manoj rarely asks for help; a quick question to Lakshmi would have saved him a day on the GST filing.', '2026-07-26T04:32:00.000Z'),
  ('10000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 3, 'Processed 212 invoices with two errors, both caught internally. Good, steady work.', '2026-08-27T05:43:00.000Z'),
  ('10000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000100', '2026-09', 3, 4, 3, 'The quarterly close had three reconciliation mismatches that needed rework. Use the checklist Lakshmi shared before submitting.', '2026-09-28T06:54:00.000Z'),
  ('10000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 4, 4, 'Clean month, and Manoj walked Harpreet through the new expense tool patiently.', '2026-10-29T07:05:00.000Z'),
  ('10000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 4, 3, 'Accurate work on the vendor audit preparation. Queries from sales about commission payouts sat unanswered for several days.', '2026-11-25T08:16:00.000Z'),
  ('10000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 5, 5, 'First-response time held at 2h 10m during the busiest month of the year. Divya covered two shifts herself and kept the team steady.', '2026-07-27T07:49:00.000Z'),
  ('10000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000100', '2026-08', 5, 4, 5, 'Customer satisfaction reached 94%. She rewrote 30 help articles with Tanvi. Two days of unplanned leave were handled with a clear handover.', '2026-08-28T08:00:00.000Z'),
  ('10000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000100', '2026-09', 4, 5, 5, 'Resolution time is down to 9 hours. One escalation on the invoicing issue was closed before the fix was verified; otherwise an excellent month.', '2026-09-29T09:11:00.000Z'),
  ('10000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000100', '2026-10', 5, 5, 5, 'The best support month on record: 96% satisfaction and no escalations to engineering without a reproducible case.', '2026-10-25T10:22:00.000Z'),
  ('10000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 5, 'Handled the webhook incident communication with care and accuracy. A few macros still reference the old pricing and need updating.', '2026-11-26T11:33:00.000Z'),
  ('10000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000100', '2026-12', 5, 5, 5, 'Trained two new agents and still kept satisfaction at 95%. Divya''s weekly summary of customer themes is now required reading for product.', '2026-12-11T04:44:00.000Z'),
  ('10000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000100', '2026-07', 4, 4, 5, 'Filled the backend and sales roles within 34 days each. Candidates describe the process as warm and well organised.', '2026-07-28T10:06:00.000Z'),
  ('10000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 4, 4, 'Three offers out, two accepted. Interview scorecards were chased inconsistently, which delayed one decision.', '2026-08-29T11:17:00.000Z'),
  ('10000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000100', '2026-09', 5, 4, 5, 'Excellent month. Ritika redesigned the interview loop with the engineering leads and time-to-offer fell from 29 to 21 days.', '2026-09-25T04:28:00.000Z'),
  ('10000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 3, 5, 'Hiring stayed on plan while she was out for a week. A couple of candidate updates were missed in that window; set up cover before leave.', '2026-10-26T05:39:00.000Z'),
  ('10000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 4, 5, 'The campus hiring day went smoothly and brought in 14 strong applicants. Hiring managers value how she prepares them.', '2026-11-27T06:50:00.000Z'),
  ('10000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000100', '2026-12', 4, 4, 4, 'Closed the QA hire and prepared the 2027 hiring plan. A quieter month for collaboration as she worked largely alone on the plan.', '2026-12-12T07:01:00.000Z'),
  ('10000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000100', '2026-07', 3, 5, 4, 'Payroll inputs were late by a day because of a spreadsheet error. Always present and responsive to employee questions.', '2026-07-29T05:23:00.000Z'),
  ('10000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000100', '2026-08', 4, 5, 4, 'Clean payroll and a well-run benefits enrolment. Joseph answered 46 employee queries within a day.', '2026-08-25T06:34:00.000Z'),
  ('10000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000100', '2026-09', 3, 5, 4, 'The policy handbook update contained outdated leave rules that Ritika caught. Proofread against the current policy before publishing.', '2026-09-26T07:45:00.000Z'),
  ('10000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000100', '2026-10', 4, 5, 3, 'Leave records are now fully reconciled. Joseph updated the travel policy without consulting operations, which caused confusion for a week.', '2026-10-27T08:56:00.000Z'),
  ('10000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000100', '2026-11', 4, 5, 4, 'Accurate payroll, timely letters and a helpful session explaining the new insurance plan to the team.', '2026-11-28T09:07:00.000Z')
on conflict (employee_id, month) do nothing;

-- DEMO policies (hiring demo, sample data only): allow anon read + review insert/update
-- so the deployed demo works without auth. Remove before any real employee data.
create policy "demo anon read employees" on public.employees for select to anon using (true);
create policy "demo anon read reviews" on public.reviews for select to anon using (true);
create policy "demo anon insert reviews" on public.reviews for insert to anon with check (true);
create policy "demo anon update reviews" on public.reviews for update to anon using (true) with check (true);
grant select on public.employees to anon;
grant select, insert, update on public.reviews to anon;
