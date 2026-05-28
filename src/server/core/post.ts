const TOXIC_PATTERNS = [
  // Direct insults
  /\b(stupid|idiot|moron|retard|dumb|imbecile|dimwit|numbskull)\b/i,
  /\b(ugly|disgusting|pathetic|worthless|useless|trash|garbage|scum)\b/i,
  /\b(loser|failure|freak|weirdo|creep|psycho|lunatic|maniac)\b/i,

  // Profanity
  /\b(fuck|shit|bitch|asshole|bastard|cunt|damn|hell|piss)\b/i,
  /\b(wtf|stfu|gtfo|kys|fuk|fck|sht|b1tch|a55)\b/i,

  // Threats and violence
  /\b(kill|murder|die|death|suicide|hang|shoot|stab|beat)\s*(your?self|himself|herself|themselves|urself|you|him|her)?\b/i,
  /\b(go\s+to\s+hell|burn\s+in\s+hell|drop\s+dead|keel\s+over)\b/i,
  /\b(i\s+will\s+kill|i\s+will\s+hurt|i\s+will\s+find\s+you)\b/i,

  // Hate speech
  /\b(racist|nazi|fascist|terrorist|extremist)\b/i,
  /\b(hate\s+you|despise\s+you|loathe\s+you)\b/i,

  // Harassment
  /\b(nobody\s+likes\s+you|everyone\s+hates\s+you|go\s+away|get\s+lost)\b/i,
  /\b(shut\s+up|shut\s+it|piss\s+off|get\s+lost|drop\s+dead)\b/i,

  // Self harm encouragement
  /\b(kill\s+your\s*self|end\s+your\s*self|end\s+it\s+all)\b/i,
];

export function analyzeToxicity(text: string): number {
  if (!text || text.trim().length === 0) return 0;

  const lower = text.toLowerCase();
  let score = 0;

  for (const pattern of TOXIC_PATTERNS) {
    if (pattern.test(lower)) {
      score += 0.25;
    }
  }

  return Math.min(score, 1.0);
}

export function isToxic(text: string, threshold = 0.25): boolean {
  return analyzeToxicity(text) >= threshold;
}