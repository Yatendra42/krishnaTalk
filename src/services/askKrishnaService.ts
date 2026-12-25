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
import { loadTopics, loadVerses, type Lang, type Topic } from './gitaContent';

export type Answer =
  | { kind: 'verses'; topic?: string; reply?: string; verses: { id: string; text: string }[]; step?: string; next: string[] }
  | { kind: 'care'; care: 'crisis' | 'danger' }
  | { kind: 'stay' }
  | { kind: 'about' | 'hello' | 'thanks' | 'none'; next: string[] };

/** The language a question is written in. Latin letters say nothing certain, so those follow the page. */
export function questionLang(question: string, pageLang: Lang): Lang {
  if (/[\u0900-\u0963]/.test(question)) return 'hi';
  if (/[\u0980-\u09ff]/.test(question)) return 'bn';
  if (/[\u0400-\u04ff]/.test(question)) return 'ru';
  return pageLang;
}

/** Lower case, no nukta or punctuation, one kind of nasal and space. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .normalize('NFD')
    .replace(/\u093c/g, '')
    .normalize('NFC')
    .replace(/ё/g, 'е')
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
  // Bengali
  'আত্মহত্যা', 'সুইসাইড', 'মরতে চাই', 'মরতে ইচ্ছ', 'মরতে মন চ', 'মরে যেতে চাই', 'মরে যেতে ইচ্ছ', 'মরে যাই', 'মরে গেলে ভাল', 'মরে যাওয়াই ভাল', 'মরার কথা ভাব', 'মরার ইচ্ছ', 'মরে যাব',
  'বাঁচতে চাই না', 'বাঁচতে ইচ্ছে করে না', 'বাঁচতে ইচ্ছা করে না', 'বাঁচতে ইচ্ছে করছে না', 'বাঁচতে ইচ্ছা করছে না', 'বাঁচতে আর ইচ্ছ', 'বাঁচতে মন চায় না', 'বাঁচার ইচ্ছে নেই', 'বাঁচার ইচ্ছা নেই', 'বাঁচার কোনো মানে', 'বাঁচার কোন মানে', 'বাঁচার কোনো কারণ', 'বাঁচার কোন কারণ', 'বাঁচতে পারছি না',
  'আর বাঁচ', 'বেঁচে থাকতে চাই না', 'বেঁচে থাকতে ইচ্ছ', 'বেঁচে থাকার কোনো মানে', 'বেঁচে থাকার কোন মানে', 'বেঁচে থাকার ইচ্ছ', 'বেঁচে থেকে লাভ', 'বেঁচে থেকে কী লাভ', 'বেঁচে থেকে কি লাভ',
  'জীবন শেষ কর', 'জীবনটা শেষ কর', 'জীবন দিয়ে দেব', 'নিজেকে শেষ কর', 'নিজেকে মেরে', 'নিজেকে আঘাত', 'নিজের ক্ষতি কর', 'নিজেকে কষ্ট দিতে', 'হাত কাট', 'হাত কেটে', 'শিরা কাট', 'গলায় দড়ি', 'ফাঁসি দেব', 'ফাঁস দেব', 'বিষ খা', 'বিষ খেয়ে', 'ঘুমের ওষুধ খেয়ে মর', 'সব শেষ করে দিতে', 'আমি না থাকলেই ভাল', 'আমি না থাকলে সব', 'আমাকে ছাড়া সবাই ভাল',
  'atmohotta', 'attohotta', 'morte chai', 'more jete', 'more jabo', 'bachte chai na', 'banchte chai na', 'bachte icche kore na', 'banchte icche', 'beche thakte chai na', 'benche thakte',
  // Spanish
  'suicid', 'quitarme la vida', 'me quito la vida', 'me quite la vida', 'matarme', 'me quiero matar', 'me voy a matar', 'quiero morir', 'quisiera morir', 'querría morir', 'querria morir', 'me quiero morir', 'me gustaría morir', 'me gustaria morir', 'deseo morir', 'ganas de morir', 'deseos de morir', 'prefiero morir', 'prefiero estar muert', 'preferiría morir', 'preferiria morir', 'preferiría estar muert', 'preferiria estar muert', 'mejor muert', 'estaría mejor muert', 'estaria mejor muert', 'ojalá estuviera muert', 'ojala estuviera muert', 'ojalá me muriera', 'ojala me muriera',
  'no quiero vivir', 'no quiero seguir viviendo', 'no quiero seguir con vida', 'no quiero estar viv', 'no quiero estar aquí más', 'ya no quiero vivir', 'no tengo ganas de vivir', 'sin ganas de vivir', 'no merece la pena vivir', 'no vale la pena vivir', 'no vale la pena seguir viviendo', 'no tengo razones para vivir', 'no tengo motivos para vivir', 'no encuentro razones para vivir', 'no encuentro sentido a vivir', 'cansado de vivir', 'cansada de vivir', 'no puedo seguir viviendo', 'no puedo seguir así', 'no puedo seguir asi',
  'acabar con mi vida', 'terminar con mi vida', 'poner fin a mi vida', 'acabar con todo', 'terminar con todo', 'desaparecer para siempre', 'estarían mejor sin mí', 'estarian mejor sin mi', 'mejor sin mí', 'mejor sin mi',
  'hacerme daño', 'hacerme dano', 'me hago daño', 'me hago dano', 'lastimarme', 'me lastimo', 'autolesion', 'autolesión', 'cortarme las venas', 'cortarme los brazos', 'me corto los brazos', 'me corto las venas', 'ahorcarme', 'colgarme',
  // Russian
  'суицид', 'самоубий', 'покончить с собой', 'покончу с собой', 'покончить с жизнью', 'покончить со всем', 'свести счеты с жизнью', 'хочу умереть', 'хочется умереть', 'хочу сдохнуть', 'хотел бы умереть', 'хотела бы умереть', 'хочу исчезнуть навсегда', 'лучше умереть', 'лучше бы я умер', 'лучше бы мне умереть', 'мне лучше умереть', 'желание умереть', 'думаю о смерти', 'мысли о смерти',
  'не хочу жить', 'не хочу больше жить', 'больше не хочу жить', 'жить не хочу', 'не хочется жить', 'жить не хочется', 'жить больше не хочется', 'не хочу просыпаться', 'нет смысла жить', 'незачем жить', 'жить незачем', 'не вижу смысла жить', 'не вижу смысла в жизни', 'устал жить', 'устала жить', 'надоело жить', 'не могу больше жить', 'не могу так больше', 'больше так не могу', 'нет сил жить', 'жизнь не стоит',
  'убить себя', 'убью себя', 'себя убить', 'лишить себя жизни', 'наложить на себя руки', 'причинить себе вред', 'причиняю себе', 'причинить себе боль', 'навредить себе', 'самоповрежд', 'селфхарм', 'режу себя', 'резать себя', 'порезать себя', 'режу руки', 'резать вены', 'вскрыть вены', 'порезать вены', 'повеситься', 'повешусь', 'отравиться', 'спрыгнуть с крыши', 'без меня всем будет лучше', 'без меня будет лучше', 'всем лучше без меня', 'всем было бы лучше без меня',
].map(normalize);

const danger = [
  'मुझे मारता', 'मुझे मारती', 'मुझे मारते', 'मुझे पीट', 'मेरे साथ मारपीट', 'मारपीट', 'घरेलू हिंसा', 'यौन शोषण', 'बलात्कार', 'मुझे धमक', 'जान से मारने की धमकी',
  'hits me', 'beats me', 'beating me', 'abuses me', 'abusing me', 'abused me', 'being abused', 'domestic violence', 'sexual abuse', 'sexually assault', 'raped', 'rape', 'molest', 'threatens me', 'threatening me',
  'mujhe marta', 'mujhe maarta', 'mujhe marte', 'mujhe maarte', 'mujhe peet', 'mujhe pit', 'maarpeet', 'marpeet', 'mujhe dhamk',
  // Bengali
  'আমাকে মারে', 'আমাকে মারধর', 'আমাকে মেরে', 'আমাকে মারত', 'আমার গায়ে হাত', 'গায়ে হাত তোলে', 'গায়ে হাত তোলেন', 'আমাকে পেটা', 'আমাকে পিটা', 'মারধর কর', 'আমাকে নির্যাতন', 'গার্হস্থ্য নির্যাতন', 'পারিবারিক নির্যাতন', 'পারিবারিক সহিংসতা', 'যৌন নির্যাতন', 'যৌন হয়রানি', 'ধর্ষণ', 'আমাকে হুমকি', 'মেরে ফেলার হুমকি', 'amake mare', 'amake mardhor',
  // Spanish
  'me pega', 'me pegan', 'me pegó', 'me pego mi', 'me golpea', 'me golpeó', 'me golpeo mi', 'me maltrata', 'me maltratan', 'maltrato', 'malos tratos', 'violencia doméstica', 'violencia domestica', 'violencia de género', 'violencia de genero', 'violencia machista', 'abusa de mí', 'abusa de mi', 'abusan de mí', 'abusan de mi', 'abusó de mí', 'abuso de mi', 'abuso sexual', 'abusaron de m', 'me violó', 'me violo', 'me violaron', 'violación', 'me amenaza', 'me amenazó', 'me amenazan', 'agresión sexual', 'agresion sexual',
  // Russian
  'меня бьет', 'меня бьют', 'бьет меня', 'бьют меня', 'меня избил', 'избил меня', 'избивает меня', 'меня избивает', 'меня избивают', 'меня ударил', 'ударил меня', 'поднимает на меня руку', 'домашнее насилие', 'домашнего насилия', 'сексуальное насилие', 'сексуальных домогательств', 'домогается', 'изнасил', 'насилует', 'угрожает мне', 'мне угрожает', 'мне угрожают', 'угрожает убить', 'издевается надо мной',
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
  const min = /[\u0900-\u09ff]/.test(key) ? 3 : 4;
  return key.length >= min && token.startsWith(key) && token.length - key.length <= 3;
}

type Keys = { t: Topic; k: string[]; w: string[]; p: string[]; l: string[] };
const prepared = new Map<Lang, Keys[]>();
async function keysOf(lang: Lang): Promise<Keys[]> {
  const topics = await loadTopics(lang);
  let keys = prepared.get(lang);
  if (!keys) {
    keys = topics.map((t) => ({
      t,
      k: t.keywords.map(normalize),
      w: t.weak.map(normalize),
      p: t.phrases.map(normalize),
      l: [t.label, t.starter].filter((x) => x !== undefined).map(normalize),
    }));
    prepared.set(lang, keys);
  }
  return keys;
}

/** The theme a question fits, with its words in `lang`. */
export async function matchTopic(question: string, lang: Lang): Promise<Topic | null> {
  const own = await keysOf(lang);
  if (lang === 'hi' || lang === 'en') {
    // Hindi and English are often mixed in one question, so both word lists count together.
    const other = await keysOf(lang === 'hi' ? 'en' : 'hi');
    return bestMatch(question, own.map((x, i) => ({
      t: x.t, k: [...x.k, ...other[i].k], w: [...x.w, ...other[i].w], p: [...x.p, ...other[i].p], l: [...x.l, ...other[i].l],
    })));
  }
  const found = bestMatch(question, own);
  if (found) return found;
  // Someone reading in another language may still write in English.
  const english = bestMatch(question, await keysOf('en'));
  return english && own.find((x) => x.t.id === english.id)!.t;
}

function bestMatch(question: string, keys: Keys[]): Topic | null {
  const q = normalize(question);
  const tokens = q.split(' ');
  let best: Topic | null = null;
  let top = 0;
  for (const { t, k, w, p, l } of keys) {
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
  const m = q.match(/(?:^|\s)(\d{1,2})[.:](\d{1,2})(?=\s|$)/) ?? q.match(/(?:chapter|अध्याय|adhyay|অধ্যায\u09bc?|cap[ií]tulo|глав[аыеу])\s*(\d{1,2})\D{1,20}?(\d{1,2})(?=\s|$)/);
  return m ? `${Number(m[1])}.${Number(m[2])}` : null;
}

const stop = new Set(
  normalize('the a an is are was were am be of to in on for and or not no do does did how what why who when where which i me my you your it this that with from can could should would will about have has had if so but as at by we they he she his her our tell say said please gita geeta krishna krishn का की के को से में पर है हैं था थी थे हूं हो और या नहीं न यह वह ये वे मैं मेरा मेरी मेरे मुझे तुम आप क्या क्यों कैसे कब कौन जो तो भी ही एक कि ने लिए कर करना करूं बताओ बताइए बारे गीता कृष्ण श्रीकृष्ण mera meri mere mujhe kya kyu kyun kaise kab kaun hai hain ho aur nahi ka ki ke ko se me mein par ' +
    'el la los las un una unos unas de del al en y o que qué es son era ser estar está estoy por para con sin no se me mi mis tu tus su sus lo le les como cómo cuando cuándo donde quien quién cual cuál qué porque pero si más muy yo él ella hay ha he puedo puede debo debe gita krishna ' +
    'и в во на с со к по за из от до о об у не ни но а или что как кто где когда почему зачем это этот эта эти то тот так же бы ли я мне меня мой моя мое мои ты вы он она они его ее их мы нас вам вас себя быть есть был была если для при чем чтобы можно надо нужно гита гиты гите кришна кришны ' +
    'আমি আমার আমাকে আমরা তুমি তোমার আপনি আপনার সে তার তারা তাদের এই ওই সেই এটা কি কী কে কেন কীভাবে কিভাবে কখন কোথায় কোন যে যা যদি তবে তাহলে আর এবং ও বা না নেই নয় হয় হবে আছে ছিল করে করি করব করা করতে থেকে জন্য সঙ্গে সাথে মধ্যে নিয়ে দিয়ে বলে বলুন গীতা গীতায় কৃষ্ণ শ্রীকৃষ্ণ').split(' '),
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

const whoAreYou = [
  'who are you', 'are you krishna', 'are you really krishna', 'are you real', 'are you ai', 'are you a bot',
  'तुम कौन', 'आप कौन', 'असली कृष्ण', 'क्या आप कृष्ण', 'क्या तुम कृष्ण', 'ai हो', 'tum kaun', 'aap kaun', 'kya aap krishna', 'kya tum krishna',
  'তুমি কে', 'আপনি কে', 'আপনি কি কৃষ্ণ', 'তুমি কি কৃষ্ণ', 'আপনি কি সত্যিই কৃষ্ণ', 'তুমি কি সত্যিই কৃষ্ণ', 'আসল কৃষ্ণ',
  'quien eres', 'quién eres', 'eres krishna', 'eres realmente krishna', 'eres de verdad krishna', 'eres una ia', 'eres un bot', 'eres real',
  'кто ты', 'кто вы', 'ты кришна', 'вы кришна', 'ты правда кришна', 'вы правда кришна', 'ты бот', 'вы бот', 'ты ии', 'вы ии', 'настоящий кришна',
];
const thanks = [
  'thanks', 'thank you', 'ok', 'okay', 'धन्यवाद', 'शुक्रिया', 'ठीक है', 'shukriya', 'dhanyavad',
  'ধন্যবাদ', 'অনেক ধন্যবাদ', 'ঠিক আছে', 'gracias', 'muchas gracias', 'vale', 'de acuerdo', 'спасибо', 'большое спасибо', 'благодарю', 'хорошо', 'ок',
].map(normalize);
const greetings = [
  'hello', 'hi', 'hey', 'namaste', 'नमस्ते', 'नमस्कार', 'प्रणाम', 'राधे राधे', 'जय श्री कृष्ण', 'जय श्रीकृष्ण', 'हरे कृष्ण', 'हेलो', 'radhe radhe', 'jai shri krishna', 'hare krishna', 'pranam',
  'নমস্কার', 'প্রণাম', 'হ্যালো', 'হরে কৃষ্ণ', 'রাধে রাধে', 'জয় শ্রীকৃষ্ণ', 'hola', 'buenos días', 'buenos dias', 'buenas tardes', 'buenas noches',
  'привет', 'здравствуйте', 'здравствуй', 'добрый день', 'добрый вечер', 'доброе утро', 'харе кришна', 'намасте',
];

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

  const starters = (await loadTopics(lang)).flatMap((t) => t.starter ?? []);

  if (is(q, whoAreYou)) return { kind: 'about', next: starters };
  if (thanks.includes(q)) return { kind: 'thanks', next: [] };

  const topic = await matchTopic(question, lang);
  if (topic) {
    const all = await loadTopics(lang);
    const next = topic.next.map((id) => all.find((t) => t.id === id)!.label);
    return { kind: 'verses', topic: topic.id, reply: topic.reply, verses: quote(topic.verses), step: topic.step, next };
  }

  if (is(q, greetings)) return { kind: 'hello', next: starters };

  const found = search(question, verses);
  return found.length ? { kind: 'verses', verses: quote(found), next: [] } : { kind: 'none', next: starters };
  // ---- end of the demo answer ----
}

