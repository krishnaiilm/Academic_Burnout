const router  = require('express').Router();
const protect = require('../middleware/auth');

// POST /api/chat
router.post('/', protect, async (req, res) => {
  const { message } = req.body;

  try {
    // Option A: Use Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: `You are Seren, an empathetic AI wellness assistant for students. 
Keep responses concise (3–5 sentences), warm, and actionable. 
Focus on burnout prevention, mental health, sleep, and study balance.`,
        messages: [{ role: 'user', content: message }]
      })
    });

    const data = await response.json();
    res.json({ reply: data.content[0].text });

  } catch (err) {
    // Fallback to keyword replies if API fails
    res.json({ reply: getFallbackReply(message) });
  }
});

function getFallbackReply(msg) {
  const m = msg.toLowerCase();
  if (m.includes('stress'))  return "Feeling stressed is valid. Try breaking tasks into small chunks. What's stressing you most?";
  if (m.includes('sleep'))   return "For better sleep: consistent bedtime, no screens 45 mins before, keep room cool at 18–20°C.";
  if (m.includes('focus'))   return "Try 25-minute focus sessions with 5-minute breaks (Pomodoro). Remove phone from your study space.";
  if (m.includes('anxious')) return "Take 3 slow breaths right now. Write down your biggest worry and one small step you can take today.";
  return "You're doing your best, and that matters. Tell me more about how you're feeling.";
}

module.exports = router;