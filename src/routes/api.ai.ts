import { createFileRoute } from "@tanstack/react-router";

/** Server-only Gemini call. Key from GEMINI_API_KEY env, never shipped to browser.
 *  Grounded prompt: rewrite only manager's own words + scores, invent nothing. */
export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env.GEMINI_API_KEY;
        if (!key) return Response.json({ error: "ai_not_configured" }, { status: 503 });
        const { task, input } = (await request.json()) as any;
        const prompt = [
          "You are a review-writing coach. STRICT RULES:",
          "- Use ONLY the manager's note and the scores below. Invent NO facts, examples, projects, behaviours or causes.",
          "- If the note has no concrete example, end with: [Add one concrete example from this month before sending.]",
          "- Keep it 60-110 words, specific, constructive, balanced. Plain text only.",
          `Task: ${task === "draft" ? "draft a review comment" : "improve the manager's comment"}`,
          `Employee: ${input?.employeeName ?? ""} Month: ${input?.month ?? ""}`,
          `Scores: ${JSON.stringify(input?.scores ?? {})}`,
          `Manager's note: ${input?.comment ?? "(none)"}`,
        ].join("\n");
        const res = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent",
          {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          },
        );
        if (!res.ok) return Response.json({ error: "ai_upstream" }, { status: 502 });
        const data: any = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ?? "";
        return Response.json({ text });
      },
    },
  },
});
