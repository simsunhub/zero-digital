import { GoogleGenAI, Type } from '@google/genai';

interface BriefRequestBody {
  idea?: unknown;
  language?: unknown;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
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

    const ai = new GoogleGenAI({ apiKey });
    const targetLang = lang === 'kg' ? 'Kyrgyz' : lang === 'en' ? 'English' : 'Russian';

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a Principal Solutions Architect at Zero Digital (Central Asia IT studio building IT products, AI systems, mobile & web apps). Analyze this project idea and produce a concise, realistic MVP brief with Central Asia market pricing:\n\n"${idea}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedTimeline: { type: Type.STRING },
            estimatedBudget: { type: Type.STRING },
            keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['summary', 'technologies', 'estimatedTimeline', 'keyFeatures'],
        },
        systemInstruction: `Respond strictly in ${targetLang}. Keep tone crisp, engineering-focused, and practical. Budget in USD ($450-$2,500 for MVPs).`,
      },
    });

    const rawText = (result.text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const parsed = JSON.parse(rawText);
    return res.status(200).json(parsed);
  } catch {
    return res.status(502).json({ error: 'Failed to generate brief' });
  }
}
