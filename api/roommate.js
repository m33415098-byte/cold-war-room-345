const SCENES = ['she watches reels loudly while you study', 'she interrupts your study with gossip', 'she talks loudly on the balcony at 2 AM', 'she used your electric kettle without asking', 'it is exam morning and she asks if you two are okay'];
const CHOICES = ['spoke honestly and gently', 'gave an unclear hint', 'stayed silent', 'snapped angrily'];
const TYPES = ['honest', 'hint', 'silent', 'snap'];
const NATURES = ['Talkative', 'Careless', 'Sensitive', 'Understanding', 'Defensive'];
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const { day, choice, nature, bond, history } = body || {};
  if (![0, 1, 2, 3, 4].includes(day) || ![0, 1, 2, 3].includes(choice) || !NATURES.includes(nature)) {
    return res.status(400).json({ error: 'bad input' });
  }
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'no key' });

  const past = (Array.isArray(history) ? history : []).filter(t => TYPES.includes(t)).slice(-5);
  const prompt = `You are Tara, a hostel roommate. You are not evil. Personality: ${nature}.
Situation: ${SCENES[day]}. Your roommate just ${CHOICES[choice]}.
Their past choices, oldest first, including this one: ${past.join(', ')}.
Friendship level from 0 to 100: ${Number(bond) || 50}.
Reply as Tara in simple English, at most 25 words. You may add one small action.
Return JSON only: {"line": "your reply"}`;

  let problem = 'no reply';
  for (const model of MODELS) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        }),
        signal: AbortSignal.timeout(4000)
      });
      if (!response.ok) {
        problem = 'gemini ' + response.status;
        continue;
      }
      const data = await response.json();
      const line = JSON.parse(data.candidates[0].content.parts[0].text).line;
      return res.status(200).json({ line: String(line).slice(0, 200), model });
    } catch (error) {
      problem = 'no reply';
    }
  }
  return res.status(502).json({ error: problem });
};
