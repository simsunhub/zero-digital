interface BriefRequestBody {
  idea?: unknown;
  language?: unknown;
}

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    return res.status(503).json({ error: 'AI service not configured' });
  }

  try {
    const body: BriefRequestBody =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const idea = typeof body.idea === 'string' ? body.idea.trim().slice(0, 500) : '';
    const lang = body.language === 'en' || body.language === 'kg' ? body.language : 'ru';

    if (idea.length < 3) {
      return res.status(400).json({ error: 'Idea is required' });
    }

    const targetLang = lang === 'kg' ? 'Kyrgyz' : lang === 'en' ? 'English' : 'Russian';
    let lastStatus = 502;
    let lastReason = 'unknown';

    for (const model of GEMINI_MODELS) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: `Respond strictly in ${targetLang}. Keep tone crisp, engineering-focused, and practical. Budget in USD ($450-$2,500 for MVPs). Return ONLY valid JSON with keys: summary (string), technologies (string[]), estimatedTimeline (string), estimatedBudget (string), keyFeatures (string[]).`,
                },
              ],
            },
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are a Principal Solutions Architect at Zero Digital (Central Asia IT studio building IT products, AI systems, mobile & web apps). Analyze this project idea and produce a concise, realistic MVP brief with Central Asia market pricing:\n\n"${idea}"`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.4,
            },
          }),
          signal: AbortSignal.timeout(12000),
        }
      );

      if (!response.ok) {
        lastStatus = response.status;
        const errJson = await response.json().catch(() => null);
        lastReason = errJson?.error?.status || errJson?.error?.message?.slice(0, 80) || String(response.status);
        continue;
      }

      const data = await response.json();
      const rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '');
      if (!rawText) continue;

      const parsed = JSON.parse(rawText);
      return res.status(200).json(parsed);
    }

    return res.status(502).json({ error: 'Failed to generate brief', upstreamStatus: lastStatus, reason: lastReason });
  } catch {
    return res.status(502).json({ error: 'Failed to generate brief' });
  }
}
