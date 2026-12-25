/**
 * Ask Krishna
 *
 * The answer step of 'Ask Krishna', behind one function: answerQuestion().
 *
 * DEMO: no AI model is connected. The question is matched to themes and to the
 * translations of all verses, in the browser. To connect a real model, replace
 * the marked block with a call to your own server route, and keep checkCare()
 * in front of it.
 */
import { loadVerses, topics, topicById, type Lang, type Topic } from './gitaContent';

export type Answer =
  | { kind: 'verses'; topic?: string; reply?: string; verses: { id: string; text: string }[]; step?: string; next: string[] }
  | { kind: 'care'; care: 'crisis' | 'danger' }
  | { kind: 'stay' }
  | { kind: 'about' | 'hello' | 'thanks' | 'none' };

/** Lower case, no nukta or punctuation, one kind of nasal and space. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .normalize('NFD')
    .replace(/\u093c/g, '')
    .normalize('NFC')
    .replace(/ँ/g, 'ं')
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}'.:]+/gu, " ")
    .replace(/[.:](?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const crisis = [
  'आत्महत्या', 'खुदकुशी', 'सुसाइड', 'मरना चाह', 'मर जाना', 'मर जाऊ', 'मरने का मन', 'मरने का दिल', 'मरने के बारे में', 'मरने के ख्याल', 'मरने के विचार',
  'जीना नहीं', 'जीना नही', 'सब खत्म कर देना', 'सब कुछ खत्म कर', 'जीने का मन नहीं', 'जीने की इच्छा नहीं', 'जीने का कोई मतलब नहीं', 'जीने की वजह नहीं', 'नहीं जीना', 'और नहीं जी सक', 'अब नहीं जी',
  'जान दे दू', 'जान देना', 'जान देने', 'अपनी जान ले', 'खुद को मार', 'खुद को खत्म', 'खुद को चोट', 'खुद को नुकसान', 'खुद को काट', 'जिंदगी खत्म कर', 'जीवन खत्म कर', 'जीवन समाप्त कर',
  'फांसी लगा', 'जहर खा', 'नस काट', 'मेरे बिना सब', 'मेरे मरने',
  'suicid', 'kill myself', 'killing myself', 'end my life', 'ending my life', 'end it all', 'take my life', 'take my own life', 'want to die', 'wanna die', 'wish i was dead', 'wish i were dead',
  "better off dead", "better off without me", "don't want to live", "dont want to live", "do not want to live", "don't want to be alive", "no reason to live", "can't go on anymore", "can't go on like this", "cant go on anymore", "cannot go on anymore",
  'hurt myself', 'hurting myself', 'harm myself', 'self harm', 'selfharm', 'cut myself', 'cutting myself', 'not worth living',
  'marna chah', 'mar jana chah', 'mar jaana chah', 'mar jau', 'mar jaau', 'marne ka man', 'marne ka dil', 'jeena nahi', 'jina nahi', 'jeene ka man nahi', 'jine ka man nahi', 'jeene ki ichha nahi', 'nahi jeena', 'nahi jina',
  'khudkushi', 'khudkhushi', 'aatmhatya', 'atmahatya', 'aatmahatya', 'apni jaan', 'sab khatam kar', 'sab kuch khatam kar', 'jaan de du', 'jaan dena', 'khud ko maar', 'khud ko mar', 'khud ko khatam', 'zindagi khatam kar', 'jindagi khatam kar', 'zindagi khatm kar', 'zeher kha', 'zehar kha', 'phansi laga',
].map(normalize);

const danger = [
  'मुझे मारता', 'मुझे मारती', 'मुझे मारते', 'मुझे पीट', 'मेरे साथ मारपीट', 'मारपीट', 'घरेलू हिंसा', 'यौन शोषण', 'बलात्कार', 'मुझे धमक', 'जान से मारने की धमकी',
  'hits me', 'beats me', 'beating me', 'abuses me', 'abusing me', 'abused me', 'being abused', 'domestic violence', 'sexual abuse', 'sexually assault', 'raped', 'rape', 'molest', 'threatens me', 'threatening me',
  'mujhe marta', 'mujhe maarta', 'mujhe marte', 'mujhe maarte', 'mujhe peet', 'mujhe pit', 'maarpeet', 'marpeet', 'mujhe dhamk',
].map(normalize);

/** Runs before any matching or model. Real help comes first; no verse is offered. */
export function checkCare(question: string): 'crisis' | 'danger' | null {
  const q = ` ${normalize(question)}`; // phrases must start at a word, so 'grape' is not a match
  if (crisis.some((p) => q.includes(` ${p}`))) return 'crisis';
  if (danger.some((p) => q.includes(` ${p}`))) return 'danger';
  return null;
}

const is = (q: string, words: string[]) => words.some((w) => (w.includes(' ') ? q.includes(normalize(w)) : q.split(' ').includes(normalize(w))));

/** Word match that allows endings (anger/angry forms, Hindi case endings) on longer words. */
function hits(token: string, key: string): boolean {
  if (token === key) return true;
  const min = /[\u0900-\u097f]/.test(key) ? 3 : 4;
  return key.length >= min && token.startsWith(key) && token.length - key.length <= 3;
}

const prepared = topics.map((t) => ({ t, k: t.keywords.map(normalize), w: t.weak.map(normalize), p: t.phrases.map(normalize), l: [normalize(t.label.hi), normalize(t.label.en)] }));

export function matchTopic(question: string): Topic | null {
  const q = normalize(question);
  const tokens = q.split(' ');
  let best: Topic | null = null;
  let top = 0;
  for (const { t, k, w, p, l } of prepared) {
    if (l.includes(q)) return t; // a suggestion that was tapped
    let s = 0;
    for (const x of p) if (q.includes(x)) s += 4;
    for (const x of w) if (x.includes(' ') && q.includes(x)) s += 1;
    for (const tok of tokens) {
      if (k.some((x) => hits(tok, x))) s += 2;
      else if (w.some((x) => hits(tok, x))) s += 1;
    }
    if (s > top) [top, best] = [s, t];
  }
  return top >= 1 ? best : null;
}

/** '2.47', '2:47', 'chapter 2 verse 47', 'अध्याय 2 श्लोक 47'. */
export function verseReference(question: string): string | null {
  const q = normalize(question);
  const m = q.match(/(?:^|\s)(\d{1,2})[.:](\d{1,2})(?=\s|$)/) ?? q.match(/(?:chapter|अध्याय|adhyay)\s*(\d{1,2})\D{1,20}?(\d{1,2})(?=\s|$)/);
  return m ? `${Number(m[1])}.${Number(m[2])}` : null;
}

const stop = new Set(
  normalize('the a an is are was were am be of to in on for and or not no do does did how what why who when where which i me my you your it this that with from can could should would will about have has had if so but as at by we they he she his her our tell say said please gita geeta krishna krishn का की के को से में पर है हैं था थी थे हूं हो और या नहीं न यह वह ये वे मैं मेरा मेरी मेरे मुझे तुम आप क्या क्यों कैसे कब कौन जो तो भी ही एक कि ने लिए कर करना करूं बताओ बताइए बारे गीता कृष्ण श्रीकृष्ण mera meri mere mujhe kya kyu kyun kaise kab kaun hai hain ho aur nahi ka ki ke ko se me mein par').split(' '),
);

/** Plain word search over every translation, used when no theme fits. */
function search(question: string, verses: Record<string, string>): string[] {
  const words = [...new Set(normalize(question).split(' '))].filter((w) => w.length > 2 && !stop.has(w));
  if (!words.length) return [];
  const rows = Object.entries(verses).map(([id, text]) => ({ id, tokens: normalize(text).split(' ') }));
  const weight = words.map((w) => {
    const n = rows.filter((r) => r.tokens.some((t) => hits(t, w))).length;
    return n ? Math.log(rows.length / n) : 0;
  });
  return rows
    .map((r) => ({ id: r.id, s: words.reduce((s, w, i) => s + (weight[i] && r.tokens.some((t) => hits(t, w)) ? weight[i] : 0), 0) }))
    .filter((r) => r.s >= 3.5)
    .sort((a, b) => b.s - a.s)
    .slice(0, 2)
    .map((r) => r.id);
}

export async function answerQuestion(question: string, lang: Lang, context: { careActive?: boolean } = {}): Promise<Answer> {
  const care = checkCare(question);
  if (care) return { kind: 'care', care };
  // Once someone has said they may be at risk, the talk stays about their safety.
  if (context.careActive) return { kind: 'stay' };

  // ---- DEMO ANSWER: replace from here with your server route when a model is ready ----
  const q = normalize(question);
  const verses = await loadVerses(lang);
  const quote = (ids: string[]) => ids.filter((id) => verses[id]).map((id) => ({ id, text: verses[id] }));

  const ref = verseReference(question);
  if (ref && verses[ref]) return { kind: 'verses', verses: quote([ref]), next: [] };

  if (is(q, ['who are you', 'are you krishna', 'are you real', 'are you ai', 'are you a bot', 'तुम कौन', 'आप कौन', 'असली कृष्ण', 'क्या आप कृष्ण', 'क्या तुम कृष्ण', 'ai हो', 'tum kaun', 'aap kaun', 'kya aap krishna', 'kya tum krishna'])) return { kind: 'about' };

  if (['thanks', 'thank you', 'धन्यवाद', 'शुक्रिया', 'shukriya', 'dhanyavad', 'ok', 'okay', 'ठीक है'].map(normalize).includes(q)) return { kind: 'thanks' };

  const topic = matchTopic(question);
  if (topic) {
    return { kind: 'verses', topic: topic.id, reply: topic.reply[lang], verses: quote(topic.verses), step: topic.step[lang], next: topic.next };
  }

  if (is(q, ['hello', 'hi', 'hey', 'namaste', 'नमस्ते', 'नमस्कार', 'प्रणाम', 'राधे राधे', 'जय श्री कृष्ण', 'जय श्रीकृष्ण', 'हरे कृष्ण', 'हेलो', 'radhe radhe', 'jai shri krishna', 'hare krishna', 'pranam'])) return { kind: 'hello' };

  const found = search(question, verses);
  return found.length ? { kind: 'verses', verses: quote(found), next: [] } : { kind: 'none' };
  // ---- end of the demo answer ----
}

export const starters = topics.filter((t) => t.starter);
export { topicById };
