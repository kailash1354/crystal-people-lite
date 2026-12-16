import { HISTORY_MONTHS } from "../config";
import type { Review, Score } from "../types";
import { MANAGER_ID, SEED_TEAM } from "./people";

/** One month's entry: [output quality, attendance, teamwork, manager comment]. */
type Entry = [Score, Score, Score, string];

/**
 * Six months of check-ins per person, July to December 2026, oldest first.
 * People with five entries have not been reviewed for December yet.
 */
const HISTORY: Record<string, Entry[]> = {
  "Arjun Mehta": [
    [4, 5, 4, "Led the payments retry rework and shipped it a sprint early with no rollbacks. Reviews for the two newer engineers were thorough. Next step is delegating more of the on-call triage."],
    [5, 5, 4, "The invoice export bug that had been open since May is finally closed, and the write-up Arjun shared was clear enough for support to use directly. Perfect attendance at standups and planning."],
    [4, 5, 4, "Solid month on the reporting API, though the pagination change needed a follow-up fix after release. Arjun flagged it himself within the hour, which I appreciated."],
    [5, 4, 5, "Ran the incident review for the 14 October outage calmly and pulled in Sneha and Vikram early. Missed two planning sessions while heads-down, so let's protect those next month."],
    [5, 5, 4, "Cut dashboard load time from 4.1s to 1.6s and documented the approach for the team. Pairing sessions with Farhan are visibly paying off in Farhan's pull requests."],
    [5, 5, 5, "Closed the year by landing the audit log ahead of the compliance deadline and running a knowledge-share on it. The whole engineering group now leans on Arjun's design notes."],
  ],
  "Kavya Reddy": [
    [4, 4, 4, "Rebuilt the onboarding checklist screens to match Meera's new designs with very few review comments. Reliable in standups and quick to unblock QA."],
    [4, 4, 5, "Paired with Tanvi on the settings page and the hand-off was the smoothest we have had. The accessibility fixes on the form components were a welcome extra."],
    [3, 4, 4, "The table filters shipped with two regressions that Sneha caught late. Kavya fixed both the same day; adding a test pass before hand-off would prevent a repeat."],
    [4, 4, 4, "Steady delivery on the notifications panel. Estimates were accurate and the pull requests were small and easy to review."],
    [4, 5, 4, "Did not miss a single ceremony this month and still shipped the mobile navigation on schedule. Keep sharing work-in-progress screens in the design channel."],
    [4, 4, 5, "Volunteered to run the frontend guild session and walked the team through the new form patterns. The December release notes she drafted were used as written."],
  ],
  "Rohan Deshmukh": [
    [5, 4, 4, "Excellent month. The queue migration went live with zero downtime and Rohan's runbook is now the template for the team. Proactive in design reviews."],
    [4, 4, 4, "Search indexing work landed on time. Quality remains high, though Rohan took on three parallel tickets and the last one slipped by a few days."],
    [4, 4, 3, "Delivered the rate limiter but skipped two design reviews and gave short answers in retro. Worth a conversation about workload: he has been on call three of the last five weeks."],
    [4, 3, 3, "Work is still correct but arriving later than estimated, and Rohan was late to standup six times. He mentioned the weekend deploys are wearing him down; we agreed to rotate those."],
    [3, 3, 3, "The webhook retries shipped with a bug that reached two customers. Rohan was quiet in planning and declined pairing. I have taken him off the on-call rota for December."],
    [3, 2, 3, "Four unplanned absences and the billing sync is a week behind. This is unlike the Rohan of the summer. We have agreed a lighter January scope and a weekly one-to-one to rebuild momentum."],
  ],
  "Sneha Iyer": [
    [3, 5, 4, "Still getting to know the codebase, so a few release checks ran long. Attendance is spotless and the bug reports are precise, with clear steps to reproduce."],
    [4, 5, 4, "Caught the currency rounding issue before release, which would have affected every invoice. Test plans are now shared in advance of each sprint."],
    [4, 5, 3, "Regression coverage for checkout is up from 61% to 84%. Feedback to developers was sometimes blunt in pull request threads; try a quick call for the contentious ones."],
    [4, 4, 4, "Automated the smoke suite so it runs in nine minutes instead of forty. Missed two retros because of a clashing vendor call, which we have now moved."],
    [4, 5, 4, "Consistent, careful testing on the mobile navigation release. Sneha's hand-off notes to Kavya made the fixes straightforward."],
  ],
  "Vikram Rathore": [
    [4, 4, 3, "Kept deploys stable through the queue migration and wrote the rollback script we ended up needing. Tends to solve things alone; loop the backend team in earlier."],
    [4, 4, 3, "Cloud spend is down 11% after the instance right-sizing. The change was announced only after it shipped, which surprised two teams."],
    [4, 3, 4, "Good recovery on communication: every infrastructure change this month had a notice in the channel a day ahead. Two late starts during the on-call week."],
    [5, 4, 3, "Handled the 14 October outage with a clean failover in under twelve minutes. The post-incident fixes are thorough. Still prefers working solo over pairing."],
    [4, 4, 4, "Staging environments now spin up in four minutes. Vikram ran a walkthrough for the engineers and took questions patiently, a clear step forward on collaboration."],
  ],
  "Farhan Qureshi": [
    [2, 4, 3, "First full month. Pull requests needed several rounds of changes and two tickets rolled over. Shows up prepared and asks good questions in standup."],
    [3, 4, 3, "Review rounds are down from four to two on average. The CSV import task was scoped well. Keep writing tests before asking for review."],
    [3, 4, 3, "Delivered the profile settings endpoints on time. Still hesitant to speak up in design discussions; the question about caching last week was exactly the right one."],
    [3, 5, 4, "Attended every ceremony and started pairing with Arjun twice a week. The difference shows: the audit trail ticket passed review on the first attempt."],
    [4, 4, 4, "Owned the email preferences feature end to end, including the migration. Estimates were accurate for the first time. Starting to help Sneha reproduce bugs."],
    [4, 5, 4, "Shipped the export scheduler with full test coverage and no review rework. Farhan is now the person newer joiners ask about the import pipeline."],
  ],
  "Meera Pillai": [
    [5, 4, 5, "The onboarding redesign tested well with all eight pilot customers. Meera ran the sessions with Aditya and shared a concise summary the same week."],
    [5, 5, 5, "Flawless month. Design specs for the settings area were complete before sprint planning, and engineering raised no clarifying questions."],
    [4, 5, 5, "Notification designs needed a second pass after the research findings came in, which Meera took in her stride. She also coached Tanvi through her first design critique."],
    [5, 5, 4, "The component audit removed 23 duplicate patterns from the product. Meera presented it to the whole company clearly. One hand-off to sales went out without a walkthrough."],
    [5, 4, 5, "Strong work on the mobile navigation, shaped closely with Kavya. Two late arrivals to Monday planning; otherwise an excellent month."],
    [5, 5, 5, "Led the 2027 design roadmap workshop and brought sales, support and engineering to an agreed top five. The quality and the way she gets there are both exemplary."],
  ],
  "Aditya Banerjee": [
    [4, 3, 4, "Ran eight onboarding interviews and synthesised them into three clear themes. Missed a few standups while travelling for sessions; send a short written update on those days."],
    [4, 4, 4, "The churn interview report gave sales two concrete talking points. Attendance improved and the research calendar is now visible to everyone."],
    [3, 4, 4, "The notifications study started late and the findings arrived after design had begun. Plan recruitment two weeks ahead so results land before the sprint."],
    [4, 4, 5, "Excellent collaboration this month: Aditya invited engineers to observe sessions, and five came. The pricing page study was well scoped."],
    [4, 4, 4, "Dependable work on the navigation usability tests, delivered on the agreed date with clear recommendations."],
  ],
  "Tanvi Kulkarni": [
    [3, 4, 3, "Illustration work for the help centre is on brand, but two deliverables came in after the agreed date. Ask for feedback earlier rather than polishing alone."],
    [3, 4, 4, "Shared drafts midweek this month, which made critique much easier. The settings page icons still needed rework for small sizes."],
    [4, 4, 3, "The email templates look sharp and were delivered on schedule. Tanvi was quiet in critique; her eye for spacing is strong and the group would benefit from hearing it."],
    [4, 4, 4, "Presented her first design critique with Meera's support and handled questions well. The pricing page visuals shipped without revisions."],
    [4, 5, 4, "Perfect attendance and a confident month. The mobile navigation icon set was ready ahead of Kavya's build."],
    [5, 4, 4, "The year-in-review customer email is the best visual work the team produced this year, with a 41% open rate. Tanvi drove it from brief to send."],
  ],
  "Karan Malhotra": [
    [5, 4, 4, "Closed Northwind Logistics and Sahyadri Foods, 128% of monthly target. Shared both call recordings with the team as examples."],
    [4, 4, 4, "On target at 102%. Pipeline notes in the CRM are thinner than last month; keep next steps recorded after each call."],
    [4, 4, 3, "Hit 96% of target. Karan skipped the two deal reviews where Pooja had asked for his help on enterprise objections."],
    [4, 4, 3, "Target met, but the Kaveri Textiles handover to Imran had no notes and the customer had to repeat their requirements. Handover documentation is part of the job."],
    [3, 4, 2, "74% of target and two forecasted deals slipped without warning. Karan dismissed Nandini's forecast questions in the team meeting. We spoke about tone and about updating the forecast weekly."],
    [3, 3, 2, "68% of target. Missed three pipeline reviews and still has not handed over two accounts properly. We have set a written plan for January: weekly forecast, shared notes and joint calls with Imran."],
  ],
  "Pooja Agarwal": [
    [2, 4, 4, "Booked 9 qualified meetings against a goal of 18 in her first full month. Call notes are careful and she is a generous teammate. Focus on opening lines for cold calls."],
    [3, 4, 4, "14 qualified meetings. The new call script is working; conversion from connect to meeting rose from 6% to 11%."],
    [3, 5, 4, "16 meetings and not a single missed call block. Pooja asked Karan for help on enterprise objections and did not get it, so I will pair her with Imran instead."],
    [4, 4, 4, "Reached goal with 19 qualified meetings. Three of them have already become proposals. Shared her objection notes with the other representatives."],
    [4, 5, 5, "22 meetings, the team's best month this year. Pooja also ran the Thursday role-play session without being asked."],
    [4, 5, 5, "20 meetings in a short month and two of her November leads closed. She has become the person new hires shadow. Ready to discuss the account executive track."],
  ],
  "Imran Sheikh": [
    [4, 4, 4, "Renewed all five accounts due this month. Customers consistently mention how quickly Imran responds."],
    [4, 5, 4, "Net revenue retention at 104%. Attended every customer review and shared the Lotus Retail expansion plan with the team."],
    [4, 4, 4, "Steady month with no churn. The quarterly account plans were complete and on time."],
    [3, 4, 4, "Lost the Malabar Traders renewal after a pricing objection that surfaced late. Imran has since added a 90-day check-in for every account to catch this earlier."],
    [4, 4, 4, "Recovered well: took over Kaveri Textiles without handover notes and rebuilt the relationship in two calls."],
  ],
  "Nandini Rao": [
    [4, 5, 3, "Forecast accuracy within 4% this month. The reports are excellent; presenting them live rather than by email would give the team a chance to ask questions."],
    [4, 5, 4, "Rebuilt the pipeline dashboard and walked the representatives through it. Lead routing errors dropped from 31 to 7."],
    [4, 5, 3, "Accurate, punctual reporting as always. Nandini reworked the commission sheet alone when a quick check with finance would have saved a day."],
    [5, 5, 4, "Her territory analysis led directly to the regional reassignment that lifted meeting volume 18%. Outstanding, careful work."],
    [4, 5, 4, "Forecast held within 5% despite two slipped deals. Nandini raised the risk early and stayed composed when challenged in the team meeting."],
  ],
  "Siddharth Joshi": [
    [3, 4, 4, "83% of target. Discovery calls are friendly but end without a clear next step. Use the closing checklist on every call."],
    [3, 3, 4, "79% of target and four late starts to the morning pipeline call. Proposal quality is fine; volume is the issue."],
    [4, 4, 4, "Best month so far at 101%, helped by the Deccan Pharma deal. Prepared thoroughly for that pitch and it showed."],
    [3, 4, 4, "Back to 84%. The pipeline is thin at the top; block two hours a day for outreach as we discussed."],
    [3, 4, 3, "81% of target. Siddharth kept to himself this month and passed on the role-play sessions, which is where the outreach practice happens."],
  ],
  "Lakshmi Venkataraman": [
    [5, 5, 4, "Renegotiated the courier contract for a 14% saving and had the new process documented before it went live. Every vendor review happened on schedule."],
    [4, 5, 5, "Coordinated the office move across four teams with no lost working days. A longer lead time on the furniture order would have avoided the last-minute rush."],
    [5, 5, 5, "Exceptional month. The quarterly close finished two days early and Lakshmi's checklist is now used by finance as well."],
    [5, 5, 4, "Introduced the shared operations calendar that every department now relies on. Took one decision on vendor access without consulting HR; minor, and already corrected."],
    [5, 4, 5, "Ran the business continuity drill and closed all nine findings within the month. Out for three days, with handover notes so thorough that nothing stalled."],
    [5, 5, 5, "Finished the year by onboarding two new vendors and mentoring Manoj through his first audit. Lakshmi makes the whole operation calmer."],
  ],
  "Harpreet Kaur": [
    [4, 5, 4, "The new visitor process is working well and reception coverage was complete all month. Vendors and colleagues alike find Harpreet easy to work with."],
    [4, 4, 4, "Managed the move-day logistics with Lakshmi. A couple of late arrivals, but nothing that affected coverage."],
    [4, 4, 4, "Reliable month. The pantry and supplies budget came in 8% under plan."],
    [3, 3, 4, "Front desk was uncovered on five mornings and two maintenance requests went unanswered for over a week. Harpreet mentioned a longer commute since moving house."],
    [4, 3, 4, "The annual fire-safety inspection was organised well. Late on seven days, though; we have agreed a 9:30 start to fit the new commute."],
    [3, 2, 4, "Still late on six days under the adjusted schedule, with three absences not reported in advance. The work itself is fine and colleagues value her. Attendance needs to stabilise in January."],
  ],
  "Manoj Tiwari": [
    [4, 4, 3, "Vendor payments went out on time and reconciliations were clean. Manoj rarely asks for help; a quick question to Lakshmi would have saved him a day on the GST filing."],
    [4, 4, 3, "Processed 212 invoices with two errors, both caught internally. Good, steady work."],
    [3, 4, 3, "The quarterly close had three reconciliation mismatches that needed rework. Use the checklist Lakshmi shared before submitting."],
    [4, 4, 4, "Clean month, and Manoj walked Harpreet through the new expense tool patiently."],
    [4, 4, 3, "Accurate work on the vendor audit preparation. Queries from sales about commission payouts sat unanswered for several days."],
  ],
  "Divya Menon": [
    [4, 5, 5, "First-response time held at 2h 10m during the busiest month of the year. Divya covered two shifts herself and kept the team steady."],
    [5, 4, 5, "Customer satisfaction reached 94%. She rewrote 30 help articles with Tanvi. Two days of unplanned leave were handled with a clear handover."],
    [4, 5, 5, "Resolution time is down to 9 hours. One escalation on the invoicing issue was closed before the fix was verified; otherwise an excellent month."],
    [5, 5, 5, "The best support month on record: 96% satisfaction and no escalations to engineering without a reproducible case."],
    [4, 5, 5, "Handled the webhook incident communication with care and accuracy. A few macros still reference the old pricing and need updating."],
    [5, 5, 5, "Trained two new agents and still kept satisfaction at 95%. Divya's weekly summary of customer themes is now required reading for product."],
  ],
  "Ritika Chopra": [
    [4, 4, 5, "Filled the backend and sales roles within 34 days each. Candidates describe the process as warm and well organised."],
    [4, 4, 4, "Three offers out, two accepted. Interview scorecards were chased inconsistently, which delayed one decision."],
    [5, 4, 5, "Excellent month. Ritika redesigned the interview loop with the engineering leads and time-to-offer fell from 29 to 21 days."],
    [4, 3, 5, "Hiring stayed on plan while she was out for a week. A couple of candidate updates were missed in that window; set up cover before leave."],
    [4, 4, 5, "The campus hiring day went smoothly and brought in 14 strong applicants. Hiring managers value how she prepares them."],
    [4, 4, 4, "Closed the QA hire and prepared the 2027 hiring plan. A quieter month for collaboration as she worked largely alone on the plan."],
  ],
  "Joseph Thomas": [
    [3, 5, 4, "Payroll inputs were late by a day because of a spreadsheet error. Always present and responsive to employee questions."],
    [4, 5, 4, "Clean payroll and a well-run benefits enrolment. Joseph answered 46 employee queries within a day."],
    [3, 5, 4, "The policy handbook update contained outdated leave rules that Ritika caught. Proofread against the current policy before publishing."],
    [4, 5, 3, "Leave records are now fully reconciled. Joseph updated the travel policy without consulting operations, which caused confusion for a week."],
    [4, 5, 4, "Accurate payroll, timely letters and a helpful session explaining the new insurance plan to the team."],
  ],
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Check-ins are written in the last days of the month; December's so far this month. */
function submittedAt(month: string, personIndex: number, monthIndex: number) {
  const isLatest = monthIndex === HISTORY_MONTHS.length - 1;
  const day = isLatest ? 8 + (personIndex % 7) : 25 + ((personIndex + monthIndex) % 5);
  const hour = 4 + ((personIndex * 3 + monthIndex) % 8); // 09:30–17:30 IST, stored as UTC
  const minute = (personIndex * 17 + monthIndex * 11) % 60;
  return `${month}-${pad(day)}T${pad(hour)}:${pad(minute)}:00.000Z`;
}

export const SEED_REVIEWS: Review[] = SEED_TEAM.flatMap((employee, personIndex) => {
  const entries = HISTORY[employee.name] ?? [];
  return entries.map(([outputQuality, attendance, teamwork, comment], monthIndex) => {
    const month = HISTORY_MONTHS[monthIndex] ?? "";
    return {
      id: `rev-${pad(personIndex + 1)}-${month}`,
      employeeId: employee.id,
      managerId: MANAGER_ID,
      month,
      outputQuality,
      attendance,
      teamwork,
      comment,
      createdAt: submittedAt(month, personIndex, monthIndex),
      updatedAt: null,
    };
  });
});
