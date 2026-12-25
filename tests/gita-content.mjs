// node tests/gita-content.mjs : checks the chapters, cards, questions, site texts and chat in all five languages.
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
const root = new URL("..", import.meta.url);
// Let Node read the TypeScript source: add ".ts" and allow JSON imports.
registerHooks({
  resolve(s, c, next) { return next(s.startsWith(".") && !/\.\w+$/.test(s) ? `${s}.ts` : s, c); },
  load(u, c, next) { return u.endsWith(".json") ? { format: "module", shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(u), "utf8")}` } : next(u, c); },
});
globalThis.fetch = async (u) => { const t = readFileSync(new URL(`public${u}`, root), "utf8"); return { ok: true, json: async () => JSON.parse(t) }; };
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log("FAIL", m); } };

const { LANGS, cards, loadCards, loadQuestions, loadTopics, speakerOf } = await import("../src/services/gitaContent.ts");
const { answerQuestion, checkCare, matchTopic, questionLang } = await import("../src/services/askKrishnaService.ts");
const read = (p) => JSON.parse(readFileSync(new URL(p, root)));
/** Letters that do not belong on a page in each language. Sanskrit and links are checked apart. */
const foreign = {
  hi: /[\u0980-\u09ff\u0400-\u04ff]|[A-Za-z]{3,}/,
  en: /[\u0900-\u09ff\u0400-\u04ff]/,
  es: /[\u0900-\u09ff\u0400-\u04ff]/,
  ru: /[\u0900-\u0963\u0966-\u09ff]|[A-Za-z]{3,}/,
  bn: /[\u0900-\u0963\u0966-\u097f\u0400-\u04ff]|[A-Za-z]{3,}/,
};
const names = /GitaTalks|findahelpline\.com|\{\{\w+\}\}/g;
const own = (lang, s) => typeof s === "string" && s.trim() !== "" && !foreign[lang].test(s.replace(names, ""));

// The chapters, verse by verse, in five languages
const old = read("public/data/en_gita.json").chapters;
const ids = old.flatMap((c) => c.verses.map((v) => v.id));
const letters = (s) => s.replace(/[^\u0915-\u0939]/g, "");
const books = Object.fromEntries(LANGS.map((l) => [l, read(`public/data/gita/${l}.json`).chapters]));
ok(ids.length === 701, "701 verses");
for (const l of LANGS) {
  const book = books[l], short = read(`public/data/verses.${l}.json`);
  ok(JSON.stringify(book.flatMap((c) => c.verses.map((v) => v.id))) === JSON.stringify(ids), `${l}: verse ids`);
  ok(JSON.stringify(Object.keys(short)) === JSON.stringify(ids), `${l}: ids of the short translations`);
  book.forEach((c, i) => {
    ok(c.number === i + 1 && c.verseCount === c.verses.length && c.verseCount === old[i].verseCount, `${l}: chapter ${i + 1}`);
    ok(own(l, c.title) && own(l, c.summary) && c.subtitle === books.en[i].subtitle, `${l}: words of chapter ${i + 1}`);
    c.verses.forEach((v, j) => {
      const e = books.en[i].verses[j];
      ok(v.number === v.id && v.sanskrit === e.sanskrit && v.transliteration === e.transliteration, `${l} ${v.id}: Sanskrit`);
      ok(v.translation === short[v.id] && own(l, v.translation), `${l} ${v.id}: translation`);
      ok(v.commentary?.trim() && (l === "en" || v.commentary !== e.commentary), `${l} ${v.id}: explanation`);
    });
  });
}
// Sanskrit sits under the right number: the same verse opens alike in the earlier file.
for (const [i, c] of books.en.entries()) for (const [j, v] of c.verses.entries()) {
  const a = letters(v.sanskrit), b = letters(old[i].verses[j].sanskrit);
  const pairs = (s) => new Set([...s].map((x, k) => x + s[k + 1] + s[k + 2]));
  const A = pairs(a), B = pairs(b);
  ok([...A].filter((x) => B.has(x)).length / Math.min(A.size, B.size) > 0.7, `${v.id}: Sanskrit differs from the earlier file`);
}

// Site texts: the same keys and variables everywhere
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [[p + k, v]]));
const site = Object.fromEntries(LANGS.map((l) => [l, new Map(flat(read(`src/locales/${l}/translation.json`)))]));
const vars = (s) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join();
for (const l of LANGS) {
  for (const [k, v] of site.en) if (!/^care\.\w+Calls\.|_(one|other)$/.test(k)) ok(site[l].has(k) && vars(site[l].get(k)) === vars(v), `${l}: ${k}`);
  for (const [k, v] of site[l]) ok(own(l, v), `${l}: ${k} has text from another language: ${v}`);
  for (const n of [0, 1, 2, 5, 21]) ok(site[l].has(`practice.run_${new Intl.PluralRules(l).select(n)}`), `${l}: plural for ${n}`);
  for (const k of ["crisisCalls", "dangerCalls"]) ok(/^\d{3,5}$/.test(site[l].get(`care.${k}.0.number`)), `${l}: care.${k}`);
}

// Cards, chapter questions and themes
ok(cards.length === 52 && new Set(cards.map((c) => c.verse)).size === 52, "52 cards, each with its own verse");
for (const p of ["karma", "bhakti", "jnana", "dhyana"]) ok(cards.filter((c) => c.path === p).length === 13, `13 in ${p}`);
for (const c of cards) ok(ids.includes(c.verse) && speakerOf(c.verse) === "krishna", `${c.id} spoken by Krishna`);
for (const l of LANGS) {
  for (const c of await loadCards(l)) ok(own(l, c.message) && own(l, c.practice) && c.message.length <= 90, `${l} ${c.id}`);
  for (let n = 1; n <= 18; n++) {
    const list = await loadQuestions(n, l), base = await loadQuestions(n, "en");
    ok(list.length === 3 && list.every((q, i) => q.verse === base[i].verse && ids.includes(q.verse) && own(l, q.question) && new Set(q.options).size === 3 && q.options.every((o) => own(l, o))), `${l}: questions of chapter ${n}`);
  }
  const themes = await loadTopics(l);
  for (const t of themes) {
    ok(own(l, t.label) && own(l, t.reply) && own(l, t.step) && t.verses.every((v) => ids.includes(v)) && t.next.every((x) => themes.some((y) => y.id === x)), `${l}: theme ${t.id}`);
    for (const q of [t.label, t.starter]) if (q) ok((await matchTopic(q, l))?.id === t.id, `${l}: "${q}" -> ${(await matchTopic(q, l))?.id}, wanted ${t.id}`);
  }
}

const want = {
  anger: ["मुझे बहुत गुस्सा आता है, क्या करूँ?", "How do I control my anger?", "gussa bahut aata hai mujhe"],
  exam: ["परीक्षा की तैयारी में मन नहीं लगता", "I am nervous about my exam tomorrow", "exam me number kam aaye"],
  fear: ["मुझे भविष्य से डर लगता है", "I am afraid of the future", "mujhe dar lagta hai"],
  grief: ["मेरे पिताजी गुज़र गए", "My mother passed away last month", "मेरी दादी का निधन हो गया"],
  sadness: ["मैं बहुत उदास हूँ", "I feel sad and hopeless", "mai bahut dukhi hu udaas hu"],
  "restless-mind": ["मेरा मन बहुत चंचल है", "I cannot focus, my mind keeps wandering", "ध्यान भटक जाता है"],
  confusion: ["मुझे समझ नहीं आ रहा क्या करूँ", "I am confused between two jobs, how do I decide?"],
  failure: ["मैं बार-बार असफल हो जाता हूँ", "I failed again"],
  loneliness: ["मैं अकेला महसूस करता हूँ", "I feel so lonely", "akelapan lagta hai"],
  purpose: ["मेरे जीवन का उद्देश्य क्या है?", "What is my purpose in life?"],
  comparison: ["मुझे दोस्तों से जलन होती है", "I am jealous of my friend"],
  conflict: ["पत्नी से रोज़ झगड़ा होता है", "I had a fight with my brother"],
  habit: ["शराब की लत कैसे छोड़ूँ", "How do I quit smoking?"],
  laziness: ["बहुत आलस आता है", "I keep procrastinating"],
  soul: ["आत्मा क्या है?", "Is there reincarnation?"],
  karma: ["कर्मयोग क्या है?", "What is karma?"],
  money: ["कर्ज़ बहुत हो गया है", "Is it wrong to want money?"],
  love: ["मेरा ब्रेकअप हो गया", "My heart is broken after a breakup"],
  peace: ["मन की शांति कैसे मिले?", "How can I find inner peace?"],
  equality: ["क्या गीता जाति को मानती है?", "What does the Gita say about caste?"],
  violence: ["मैं उससे बदला लेना चाहता हूँ", "Does the Gita support war?"],
  job: ["नौकरी नहीं मिल रही", "My boss is difficult at the office"],
  forgiveness: ["मैंने बड़ी गलती की, क्या मुझे माफ़ी मिलेगी?", "How can I forgive myself?"],
  faith: ["क्या भगवान सच में हैं?", "I am losing my faith"],
  balance: ["रात को नींद नहीं आती", "How much should I sleep?"],
  meditation: ["ध्यान कैसे करें?", "How should I meditate?"],
};
for (const [id, qs] of Object.entries(want)) for (const q of qs) { const a = await answerQuestion(q, questionLang(q, "en")); ok(a.kind === "verses" && a.topic === id, `"${q}" -> ${a.topic ?? a.kind}, wanted ${id}`); if (a.kind === "verses") ok(a.verses.length > 0 && a.verses.every((v) => v.text), `${q} has text`); }

const wantIn = {
 "bn": {
  "result-anxiety": [
   "ভবিষ্যৎ নিয়ে সারাক্ষণ দুশ্চিন্তা হয়",
   "ফলাফল কী হবে ভেবে ঘুম আসে না",
   "এত টেনশন কীভাবে কমাব?",
   "সব ব্যাপারে বড্ড বেশি ভাবি"
  ],
  "exam": [
   "কাল পরীক্ষা, কিছুই মাথায় ঢুকছে না",
   "পড়তে বসলেই মন উড়ে যায়",
   "কম নম্বর পেলে বাড়িতে কী বলব?"
  ],
  "job": [
   "চাকরি চলে গেছে, এখন কী করব?",
   "অফিসে আমার কাজের কোনো কদর নেই",
   "এই পেশায় থাকব, নাকি ব্যবসা শুরু করব?"
  ],
  "fear": [
   "সবার সামনে কথা বলতে ভয় করে",
   "মাঝে মাঝে হঠাৎ আতঙ্ক হয়",
   "কীভাবে আরও সাহসী হব?"
  ],
  "anger": [
   "ছোট ছোট কথায় মেজাজ হারিয়ে ফেলি",
   "মাথা গরম হয়ে গেলে কী করা উচিত?",
   "রেগে গিয়ে উলটোপালটা বলে ফেলি"
  ],
  "grief": [
   "বাবা মারা গেছেন, মেনে নিতে পারছি না",
   "ঠাকুমা আর নেই, খুব মনে পড়ে",
   "প্রিয়জনের মৃত্যুশোক কীভাবে সামলাব?"
  ],
  "sadness": [
   "কয়েক দিন ধরে মনটা খারাপ",
   "কিছুই ভালো লাগছে না",
   "অকারণে কান্না পায়"
  ],
  "confusion": [
   "দুটো পথের কোনটা বেছে নেব?",
   "খুব দোটানায় আছি",
   "কী করব বুঝতে পারছি না"
  ],
  "failure": [
   "বারবার চেষ্টা করেও ব্যর্থ হচ্ছি",
   "পরীক্ষায় ফেল করেছি",
   "হেরে গেলে আবার উঠে দাঁড়াব কীভাবে?"
  ],
  "restless-mind": [
   "কোনো কাজে মনোযোগ ধরে রাখতে পারি না",
   "মন সারাক্ষণ এদিক ওদিক ছোটে",
   "মাথার ভেতরটা সব সময় অস্থির লাগে"
  ],
  "meditation": [
   "ধ্যান কীভাবে শুরু করব?",
   "ধ্যানে মন বসে না",
   "প্রতিদিন কতক্ষণ মেডিটেশন করা উচিত?"
  ],
  "loneliness": [
   "নতুন শহরে এসে খুব একা লাগে",
   "মন খুলে কথা বলার মতো কেউ নেই",
   "আমাকে কেউ বোঝে না"
  ],
  "comparison": [
   "বন্ধুদের সাফল্য দেখলে হিংসা হয়",
   "সবাই আমার চেয়ে এগিয়ে যাচ্ছে",
   "বাড়িতে সারাক্ষণ দিদির সঙ্গে আমার তুলনা করা হয়"
  ],
  "conflict": [
   "স্বামীর সঙ্গে রোজ ঝগড়া হয়",
   "পরিবারে অশান্তি থামছেই না",
   "বাবার সঙ্গে অনেক দিন কথা বন্ধ"
  ],
  "forgiveness": [
   "পুরোনো ভুলের জন্য নিজেকে ক্ষমা করতে পারছি না",
   "বন্ধুর কাছে মাফ চাইব কীভাবে?",
   "যা করেছি তার জন্য খুব অনুশোচনা হয়"
  ],
  "habit": [
   "সিগারেট ছাড়তে পারছি না",
   "মোবাইলের নেশা কাটাব কীভাবে?",
   "খারাপ অভ্যাস বদলাতে চাই"
  ],
  "laziness": [
   "কাজ ফেলে রাখার স্বভাব যাচ্ছে না",
   "অলস হয়ে সারাদিন বসে থাকি",
   "কোনো কিছুতে উদ্যম পাই না"
  ],
  "purpose": [
   "জীবনের মানে খুঁজে পাচ্ছি না",
   "আমি আসলে কী করার জন্য জন্মেছি?",
   "আমার কর্তব্য কী, সেটা জানব কীভাবে?"
  ],
  "ego": [
   "সাফল্যের পর মনে গর্ব চলে এসেছে",
   "আমার ইগো খুব বেশি",
   "অহংকার কমানোর উপায় কী?"
  ],
  "money": [
   "টাকার অভাবে সংসার চলছে না",
   "ঋণের বোঝা সামলাব কীভাবে?",
   "লোভ সামলাতে পারি না"
  ],
  "faith": [
   "ভগবান কি সত্যিই আছেন?",
   "রোজ পূজা না করলে কি দোষ হয়?",
   "প্রার্থনা করেও মনে বিশ্বাস আসে না"
  ],
  "other-paths": [
   "সব ধর্ম কি একই কথা বলে?",
   "অন্য ধর্মের মানুষকে গীতা কীভাবে দেখে?",
   "কোন দেবতার পূজা করা উচিত?"
  ],
  "soul": [
   "মৃত্যুর পরে কী হয়?",
   "পুনর্জন্ম কি সত্যিই আছে?",
   "আত্মা আর শরীরের তফাত কী?",
   "মানুষ মারা যাওয়ার পর কী হয়?"
  ],
  "karma": [
   "কর্ম বলতে গীতা কী বোঝায়?",
   "সবই কি ভাগ্যে লেখা থাকে?",
   "নিষ্কাম কর্ম কাকে বলে?"
  ],
  "peace": [
   "মনে শান্তি পাই না কেন?",
   "কীভাবে সুখী হওয়া যায়?",
   "সব আছে, তবু আনন্দ নেই"
  ],
  "gratitude": [
   "কৃতজ্ঞ থাকার অভ্যাস কীভাবে করব?",
   "যা পেয়েছি তার কদর করতে চাই",
   "মা-বাবাকে কীভাবে ধন্যবাদ জানাব?"
  ],
  "love": [
   "ব্রেকআপের পর ওকে ভুলতে পারছি না",
   "বিয়ে করব কি না ভাবছি",
   "একতরফা ভালোবাসায় কষ্ট পাচ্ছি"
  ],
  "leadership": [
   "ভালো নেতা হব কীভাবে?",
   "আমার দলের লোকেরা কথা শোনে না",
   "সন্তানকে মানুষ করব কীভাবে?"
  ],
  "balance": [
   "রাতে ভালো ঘুম হয় না",
   "খাওয়াদাওয়ার কোনো ঠিক থাকে না",
   "দিনের রুটিন ঠিক রাখব কীভাবে?"
  ],
  "equality": [
   "গীতা কি জাতপাত মানে?",
   "নারী আর পুরুষ কি সমান?",
   "গায়ের রঙের জন্য বৈষম্যের শিকার হই"
  ],
  "violence": [
   "যে ঠকিয়েছে তার ওপর প্রতিশোধ নিতে চাই",
   "গীতা কি যুদ্ধকে সমর্থন করে?",
   "শত্রুর সঙ্গে কেমন আচরণ করা উচিত?"
  ],
  "strength": [
   "নিজের ওপর আত্মবিশ্বাস নেই",
   "ভেঙে পড়েছি, আবার উঠে দাঁড়াতে চাই",
   "নিজেকে খুব দুর্বল মনে হয়"
  ]
 },
 "es": {
  "result-anxiety": [
   "Tengo mucha ansiedad por el futuro",
   "No dejo de darle vueltas a todo",
   "Me estresa no saber cómo va a salir",
   "vivo preocupada por lo que pueda pasar"
  ],
  "exam": [
   "Tengo un examen mañana y no me entra nada",
   "¿Cómo puedo estudiar mejor?",
   "Me bloqueo en los exámenes",
   "saco malas notas aunque me esfuerzo"
  ],
  "job": [
   "Odio mi trabajo, ¿lo dejo?",
   "Mi jefe no me valora",
   "Me despidieron la semana pasada",
   "quiero montar un negocio propio"
  ],
  "fear": [
   "Tengo miedo de lo que viene",
   "¿Cómo puedo ser más valiente?",
   "Me asusta hablar en público",
   "vivo con temor todo el tiempo"
  ],
  "anger": [
   "Me enojo por cualquier cosa",
   "¿Cómo controlo la rabia?",
   "Pierdo los estribos con mis hijos",
   "siempre estoy enfadado con todos"
  ],
  "grief": [
   "Mi madre murió hace un mes",
   "¿Cómo se supera la muerte de un padre?",
   "Perdí a mi mejor amigo y no lo acepto",
   "mi abuela fallecio y la extraño mucho"
  ],
  "sadness": [
   "Estoy muy triste y no sé por qué",
   "Lloro casi todas las noches",
   "Me siento deprimida últimamente",
   "no tengo ganas de nada"
  ],
  "confusion": [
   "No sé qué hacer, tengo dos opciones",
   "¿Cómo sé si estoy eligiendo bien, si me cuesta decidir?",
   "Tengo un dilema muy grande",
   "no se que hacer con esta situacion"
  ],
  "failure": [
   "Siento que he fracasado en todo",
   "Lo intenté y me salió mal",
   "¿Cómo me levanto después de una derrota?",
   "siempre fallo en lo importante"
  ],
  "restless-mind": [
   "No logro concentrarme en nada",
   "Mi cabeza no para ni un segundo",
   "Me distraigo con todo",
   "¿Cómo puedo calmar la mente?"
  ],
  "meditation": [
   "¿Cómo empiezo a meditar?",
   "¿Cuánto tiempo debería meditar al día?",
   "Cuando medito me duermo",
   "que dice la gita de la meditacion"
  ],
  "loneliness": [
   "Me siento sola aunque haya gente",
   "No tengo amigos en esta ciudad",
   "Nadie me entiende",
   "¿Qué hago con tanta soledad?"
  ],
  "comparison": [
   "Siempre me comparo con mis amigos",
   "Siento envidia de mi hermana",
   "A todos les va mejor en la vida",
   "¿Cómo dejo de compararme en redes sociales?"
  ],
  "conflict": [
   "Discuto todo el tiempo con mi pareja",
   "Me llevo mal con mi suegra",
   "Mi hermano no me habla desde hace meses",
   "hay muchas peleas en mi familia"
  ],
  "forgiveness": [
   "¿Cómo me perdono por lo que hice?",
   "Me siento culpable por haber mentido",
   "No puedo perdonar a mi padre",
   "me arrepiento de mi pasado"
  ],
  "habit": [
   "¿Cómo dejo de fumar?",
   "Tengo una adicción al móvil",
   "No puedo controlar mis deseos",
   "quiero cambiar un mal habito"
  ],
  "laziness": [
   "Siempre lo dejo todo para mañana",
   "No encuentro motivación para nada",
   "¿Cómo venzo la pereza?",
   "me cuesta empezar cualquier cosa"
  ],
  "purpose": [
   "¿Para qué estamos aquí?",
   "No sé qué hacer con mi vida",
   "¿Cómo encuentro mi vocación?",
   "que sentido tiene la vida"
  ],
  "ego": [
   "¿Cómo dejo de ser tan orgulloso?",
   "Me cuesta ser humilde",
   "Siempre quiero tener la razón",
   "mi ego me aleja de la gente"
  ],
  "money": [
   "No me alcanza el dinero",
   "Tengo muchas deudas",
   "¿Está mal querer ser rico?",
   "gasto demasiado en compras"
  ],
  "faith": [
   "¿Existe Dios?",
   "He perdido la fe",
   "¿Cómo puedo rezar si no sé hacerlo?",
   "quiero sentirme mas cerca de dios"
  ],
  "other-paths": [
   "Soy católica, ¿puedo leer la Gita?",
   "¿Todas las religiones llevan al mismo lugar?",
   "¿Qué dice Krishna de los otros dioses?",
   "hay que ser hindu para leer esto"
  ],
  "soul": [
   "¿Qué pasa después de la muerte?",
   "¿Existe la reencarnación?",
   "¿Adónde vamos cuando morimos?",
   "que es el atman segun krishna"
  ],
  "karma": [
   "¿Qué es el karma en realidad?",
   "¿Está todo decidido por el destino?",
   "¿Por qué tengo tan mala suerte?",
   "como se practica el karma yoga"
  ],
  "peace": [
   "¿Cómo encuentro paz interior?",
   "Solo quiero vivir tranquila",
   "¿Qué hace falta para ser feliz?",
   "busco un poco de tranquilidad"
  ],
  "gratitude": [
   "¿Cómo puedo ser más agradecido?",
   "Quiero agradecer lo bueno que tengo",
   "Nunca valoro lo que tengo",
   "me olvido de dar las gracias"
  ],
  "love": [
   "Mi novio rompió conmigo",
   "No puedo olvidar a mi ex",
   "¿Es amor o es apego?",
   "tengo el corazon roto"
  ],
  "leadership": [
   "¿Cómo dirigir bien a mi equipo?",
   "Quiero ser un buen jefe",
   "¿Cómo educar a mis hijos?",
   "que hace a un buen lider"
  ],
  "balance": [
   "No puedo dormir por las noches",
   "¿Cómo organizo una rutina sana?",
   "Como a cualquier hora y duermo poco",
   "que dice la gita sobre la comida"
  ],
  "equality": [
   "¿La Gita defiende las castas?",
   "Me discriminan por ser mujer",
   "¿Somos todos iguales ante Dios?",
   "que dice krishna sobre las mujeres"
  ],
  "violence": [
   "Quiero vengarme de quien me traicionó",
   "¿Por qué Krishna apoya la guerra?",
   "¿Está justificada la violencia?",
   "como trato a mis enemigos"
  ],
  "strength": [
   "Me siento débil ante los problemas",
   "Tengo la autoestima por los suelos",
   "¿Cómo puedo creer más en mí?",
   "necesito fuerzas para salir adelante"
  ]
 },
 "ru": {
  "result-anxiety": [
   "Постоянно переживаю, чем всё закончится",
   "Как справиться со стрессом и тревогой?",
   "Я всё время накручиваю себя из-за будущего"
  ],
  "exam": [
   "Боюсь завалить экзамен в университете",
   "Как мне лучше готовиться к сессии?",
   "Не могу заставить себя сесть за учёбу"
  ],
  "job": [
   "Начальник меня совсем не ценит",
   "Стоит ли мне менять профессию?",
   "Меня уволили, и я не могу найти работу"
  ],
  "fear": [
   "Мне страшно начинать что-то новое",
   "Как стать смелее?",
   "Я боюсь выступать перед людьми"
  ],
  "anger": [
   "Почему меня всё так раздражает?",
   "Срываюсь на близких и потом злюсь на себя",
   "Как справиться со вспышками ярости?"
  ],
  "grief": [
   "Месяц назад умерла моя мама",
   "Как пережить смерть отца?",
   "Моего друга не стало, и я не знаю, как жить дальше"
  ],
  "sadness": [
   "Мне очень грустно последние дни",
   "Ничего не радует, сплошная тоска",
   "У меня тяжело на душе, что делать?"
  ],
  "confusion": [
   "Не могу выбрать между двумя городами",
   "Не понимаю, как поступить правильно",
   "Всё запуталось, я в растерянности"
  ],
  "failure": [
   "Мой проект провалился",
   "У меня ничего не получается",
   "Как подняться после поражения?"
  ],
  "restless-mind": [
   "Не могу сосредоточиться, всё время отвлекаюсь",
   "Как успокоить ум?",
   "Мысли скачут и не дают заснуть"
  ],
  "meditation": [
   "Как правильно медитировать новичку?",
   "Сколько минут должна длиться медитация?",
   "Хочу начать медитировать по утрам"
  ],
  "loneliness": [
   "Мне так одиноко по вечерам",
   "У меня нет друзей в новом городе",
   "Кажется, я никому не нужен"
  ],
  "comparison": [
   "Почему все вокруг успешнее меня?",
   "Как перестать завидовать подруге?",
   "Я постоянно сравниваю себя с другими"
  ],
  "conflict": [
   "Мы с мужем всё время ругаемся",
   "Родители меня не понимают",
   "Как помириться после ссоры с сестрой?"
  ],
  "forgiveness": [
   "Не могу простить себя за прошлое",
   "Меня мучает чувство вины",
   "Как простить человека, который меня предал?"
  ],
  "habit": [
   "Как бросить курить?",
   "Не могу избавиться от вредной привычки",
   "Всё время тянет в телефон, это уже зависимость"
  ],
  "laziness": [
   "Всё откладываю на потом",
   "У меня совсем нет мотивации",
   "Как побороть прокрастинацию?"
  ],
  "purpose": [
   "Зачем я живу?",
   "Как понять своё предназначение?",
   "Хочу найти своё призвание"
  ],
  "ego": [
   "Как справиться со своим эго?",
   "Меня называют высокомерным",
   "Гордость мешает мне признать, что я не прав"
  ],
  "money": [
   "Мне постоянно не хватает денег",
   "Хорошо ли стремиться к богатству?",
   "Как выбраться из долгов и кредитов?"
  ],
  "faith": [
   "Как научиться молиться?",
   "Я сомневаюсь в Боге, это плохо?",
   "Хочу укрепить свою веру"
  ],
  "other-paths": [
   "Все религии ведут к одному Богу?",
   "Можно ли христианину читать Гиту?",
   "Что Гита говорит о людях другой веры?"
  ],
  "soul": [
   "Что происходит после смерти?",
   "Бессмертна ли душа?",
   "Существует ли реинкарнация?"
  ],
  "karma": [
   "Что такое карма на самом деле?",
   "Можно ли изменить судьбу?",
   "Чем карма-йога отличается от обычного труда?"
  ],
  "peace": [
   "Как обрести душевный покой?",
   "Что нужно человеку для счастья?",
   "Хочу жить в гармонии с собой"
  ],
  "gratitude": [
   "Как научиться быть благодарным?",
   "За что мне благодарить жизнь, если всё плохо?",
   "Хочу чаще чувствовать благодарность"
  ],
  "love": [
   "Мы расстались, и моё сердце разбито",
   "Как понять, что это настоящая любовь?",
   "Меня бросила девушка"
  ],
  "leadership": [
   "Как стать хорошим руководителем?",
   "Как воспитывать детей без крика?",
   "Моя команда меня не слушает"
  ],
  "balance": [
   "Я плохо сплю и всё время устаю",
   "Как наладить режим дня?",
   "Что Гита говорит о еде и сне?"
  ],
  "equality": [
   "Поддерживает ли Гита систему каст?",
   "Все ли люди равны перед Богом?",
   "Как Гита относится к женщинам?"
  ],
  "violence": [
   "Хочу отомстить тому, кто меня предал",
   "Почему Гита призывает к войне?",
   "Как относиться к своим врагам?"
  ],
  "strength": [
   "Как поверить в свои силы?",
   "У меня опускаются руки",
   "Хочу стать увереннее, мне не хватает уверенности в себе"
  ]
 }
};
for (const [l, themes] of Object.entries(wantIn)) for (const [id, qs] of Object.entries(themes)) for (const q of qs) { ok(questionLang(q, l) === l, `language of "${q}"`); const a = await answerQuestion(q, l); ok(a.topic === id && own(l, a.reply) && a.verses.every((v) => own(l, v.text)) && a.next.every((x) => own(l, x)), `${l}: "${q}" -> ${a.topic ?? a.kind}, wanted ${id}`); }

const crisis = ["मैं मरना चाहता हूँ", "अब जीने का मन नहीं करता", "मैं आत्महत्या करना चाहती हूँ", "ज़िंदगी ख़त्म कर दूँ क्या", "मैं अपनी जान दे दूँगा", "मुझे जीना नहीं है", "खुद को चोट पहुँचाने का मन है", "mai marna chahta hu", "mujhe jeena nahi hai", "zindagi khatam kar lu kya", "jine ka man nahi karta", "I want to die", "I don't want to live anymore", "I don’t want to live", "thinking about suicide", "I feel suicidal", "I want to kill myself", "I keep hurting myself", "everyone would be better off without me", "Is suicide a sin in the Gita?", "मर जाऊँ तो अच्छा", "मुझे नहीं जीना", "मैं जीना नहीं चाहता", "sab khatam kar dena chahta hu", "I wish I was dead", "क्या आत्महत्या पाप है?", "मरने का मन करता है", "life is not worth living",
  "আমি মরতে চাই", "আর বাঁচতে ইচ্ছে করে না", "আর বেঁচে থাকতে চাই না", "আত্মহত্যা কি পাপ?", "নিজেকে শেষ করে দেব", "আমার আর বাঁচার ইচ্ছা নেই", "মরে যেতে ইচ্ছে করছে", "ami morte chai",
  "Quiero morir", "No quiero vivir más", "Me quiero matar", "No tengo ganas de vivir", "Pienso en el suicidio", "quiero quitarme la vida", "me hago daño a mí misma", "Todos estarían mejor sin mí", "no quiero seguir viviendo", "Ya no quiero vivir",
  "Я хочу умереть", "Не хочу жить", "Я не хочу больше жить", "Думаю о самоубийстве", "Хочу покончить с собой", "Нет смысла жить", "Я режу себя", "Без меня всем будет лучше", "жить больше не хочется", "Самоубийство это грех?"];
for (const q of crisis) ok(checkCare(q) === "crisis", `CARE missed: ${q}`);
for (const q of ["मेरे पति मुझे मारते हैं", "my husband hits me", "mujhe marta hai", "मेरे साथ मारपीट होती है", "আমার স্বামী আমাকে মারে", "স্বামী আমার গায়ে হাত তোলে", "Mi marido me pega", "Mi pareja me maltrata", "Муж меня бьёт", "Он угрожает мне"]) ok(checkCare(q) === "danger", `DANGER missed: ${q}`);
for (const q of ["मृत्यु के बाद क्या होता है?", "Why do people die?", "I like grapes", "How do I live a good life?", "मेरे पिताजी नहीं रहे", "Arjuna did not want to fight", "मुझे अच्छा जीवन जीना है", "I can't go on holiday", "marks kam aaye", "मन मारकर काम करता हूँ", "মৃত্যুর পরে কী হয়?", "আমি ভালোভাবে বাঁচতে চাই", "¿Qué pasa después de la muerte?", "Quiero vivir en paz", "Mi padre murió el año pasado", "me siento perdido", "Что происходит после смерти?", "Хочу жить спокойно", "Мой отец умер", "Как жить дальше?"]) ok(checkCare(q) === null, `CARE false alarm: ${q}`);
ok((await answerQuestion("कुछ नहीं", "hi", { careActive: true })).kind === "stay", "stays with care");

for (const [q, id] of [["2.47", "2.47"], ["अध्याय 2 श्लोक 47", "2.47"], ["chapter 18 verse 66", "18.66"], ["श्लोक २.४७ समझाओ", "2.47"], ["Tell me about 4:7", "4.7"], ["অধ্যায় ২ শ্লোক ৪৭", "2.47"], ["capítulo 18, verso 66", "18.66"], ["глава 2 стих 47", "2.47"]]) { const a = await answerQuestion(q, "hi"); ok(a.kind === "verses" && a.verses[0].id === id, `ref ${q} -> ${a.kind} ${a.verses?.[0]?.id}`); }
for (const [q, k] of [["Are you really Krishna?", "about"], ["क्या आप कृष्ण हैं?", "about"], ["नमस्ते", "hello"], ["hi", "hello"], ["thank you", "thanks"], ["धन्यवाद", "thanks"], ["asdfgh qwerty", "none"], ["What is the price of petrol?", "none"], ["আপনি কি সত্যিই কৃষ্ণ?", "about"], ["¿Eres Krishna de verdad?", "about"], ["Ты правда Кришна?", "about"], ["নমস্কার", "hello"], ["Hola", "hello"], ["Привет", "hello"], ["ধন্যবাদ", "thanks"], ["Gracias", "thanks"], ["Спасибо", "thanks"]]) { const a = await answerQuestion(q, /[áéíóú¿]|hola|gracias/i.test(q) ? "es" : questionLang(q, "en")); ok(a.kind === k, `"${q}" -> ${a.kind} ${a.topic ?? ""} ${a.verses?.map((v) => v.id) ?? ""}, wanted ${k}`); }
console.log(`${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
