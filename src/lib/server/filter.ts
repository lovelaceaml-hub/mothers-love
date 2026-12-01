export type FilterResult = { disposition: "publish" | "hold"; categories: string[] };

// Only bad language holds a recognition for review (Anthony, 2026-12-01: "just remove all of them except for bad languages").
const RULES: Array<[string, RegExp]> = [
  ["profanity", /\b(?:fuck|fucking|shit|bitch|asshole|cunt|motherfucker)\b/i],
];

export function screenRecognition(submittedName: string, recipient: string, message: string): FilterResult {
  try {
    const text = `${submittedName}\n${recipient}\n${message}`;
    const categories = RULES.filter(([, pattern]) => pattern.test(text)).map(([category]) => category);
    return categories.length ? { disposition: "hold", categories } : { disposition: "publish", categories: [] };
  } catch {
    return { disposition: "hold", categories: ["filter_error"] };
  }
}
