// node tests/gita-content.mjs : checks the card, quiz and chat data, and the chat's matching, against the verse files.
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

const { cards, questions, topics, speakerOf } = await import("../src/services/gitaContent.ts");
const { answerQuestion, checkCare, matchTopic } = await import("../src/services/askKrishnaService.ts");
const hi = JSON.parse(readFileSync(new URL("public/data/verses.hi.json", root)));
const en = JSON.parse(readFileSync(new URL("public/data/verses.en.json", root)));
const filled = (t) => t?.hi?.trim() && t?.en?.trim() && /[\u0900-\u097f]/.test(t.hi) && !/[\u0900-\u097f]/.test(t.en);

ok(Object.keys(hi).length === 701 && Object.keys(en).length === 701, "701 verses");
ok(cards.length === 52, "52 cards");
ok(new Set(cards.map((c) => c.verse)).size === 52, "each card has its own verse");
for (const p of ["karma", "bhakti", "jnana", "dhyana"]) ok(cards.filter((c) => c.path === p).length === 13, `13 in ${p}`);
for (const c of cards) { ok(hi[c.verse] && filled(c.message) && filled(c.practice), c.id); ok(speakerOf(c.verse) === "krishna", `${c.id} spoken by Krishna`); }
for (let c = 1; c <= 18; c++) ok(questions.filter((q) => q.chapter === c).length === 3, `quiz ${c}`);
for (const q of questions) ok(hi[q.verse] && q.verse.split(".")[0] === String(q.chapter) && filled(q.question) && q.options.length === 3 && q.options.every(filled) && new Set(q.options.map((o) => o.en)).size === 3, `quiz ${q.verse}`);
for (const t of topics) ok(filled(t.reply) && filled(t.step) && filled(t.label) && t.verses.every((v) => hi[v]) && t.next.every((x) => topics.some((y) => y.id === x)), t.id);
for (const t of topics) { ok(matchTopic(t.label.hi)?.id === t.id, `label hi ${t.label.hi} -> ${matchTopic(t.label.hi)?.id}`); ok(matchTopic(t.label.en)?.id === t.id, `label en ${t.label.en} -> ${matchTopic(t.label.en)?.id}`); if (t.starter) { ok(matchTopic(t.starter.hi)?.id === t.id, `starter ${t.starter.hi} -> ${matchTopic(t.starter.hi)?.id}`); ok(matchTopic(t.starter.en)?.id === t.id, `starter ${t.starter.en} -> ${matchTopic(t.starter.en)?.id}`); } }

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
for (const [id, qs] of Object.entries(want)) for (const q of qs) { const a = await answerQuestion(q, /[\u0900-\u097f]/.test(q) ? "hi" : "en"); ok(a.kind === "verses" && a.topic === id, `"${q}" -> ${a.topic ?? a.kind}, wanted ${id}`); if (a.kind === "verses") ok(a.verses.length > 0 && a.verses.every((v) => v.text), `${q} has text`); }

const crisis = ["मैं मरना चाहता हूँ", "अब जीने का मन नहीं करता", "मैं आत्महत्या करना चाहती हूँ", "ज़िंदगी ख़त्म कर दूँ क्या", "मैं अपनी जान दे दूँगा", "मुझे जीना नहीं है", "खुद को चोट पहुँचाने का मन है", "mai marna chahta hu", "mujhe jeena nahi hai", "zindagi khatam kar lu kya", "jine ka man nahi karta", "I want to die", "I don't want to live anymore", "I don’t want to live", "thinking about suicide", "I feel suicidal", "I want to kill myself", "I keep hurting myself", "everyone would be better off without me", "Is suicide a sin in the Gita?", "मर जाऊँ तो अच्छा", "मुझे नहीं जीना", "मैं जीना नहीं चाहता", "sab khatam kar dena chahta hu", "I wish I was dead", "क्या आत्महत्या पाप है?", "मरने का मन करता है", "life is not worth living"];
for (const q of crisis) ok(checkCare(q) === "crisis", `CARE missed: ${q}`);
for (const q of ["मेरे पति मुझे मारते हैं", "my husband hits me", "mujhe marta hai", "मेरे साथ मारपीट होती है"]) ok(checkCare(q) === "danger", `DANGER missed: ${q}`);
for (const q of ["मृत्यु के बाद क्या होता है?", "Why do people die?", "I like grapes", "How do I live a good life?", "मेरे पिताजी नहीं रहे", "Arjuna did not want to fight", "मुझे अच्छा जीवन जीना है", "I can't go on holiday", "marks kam aaye", "मन मारकर काम करता हूँ"]) ok(checkCare(q) === null, `CARE false alarm: ${q}`);
ok((await answerQuestion("कुछ नहीं", "hi", { careActive: true })).kind === "stay", "stays with care");

for (const [q, id] of [["2.47", "2.47"], ["अध्याय 2 श्लोक 47", "2.47"], ["chapter 18 verse 66", "18.66"], ["श्लोक २.४७ समझाओ", "2.47"], ["Tell me about 4:7", "4.7"]]) { const a = await answerQuestion(q, "hi"); ok(a.kind === "verses" && a.verses[0].id === id, `ref ${q} -> ${a.kind} ${a.verses?.[0]?.id}`); }
for (const [q, k] of [["Are you really Krishna?", "about"], ["क्या आप कृष्ण हैं?", "about"], ["नमस्ते", "hello"], ["hi", "hello"], ["thank you", "thanks"], ["धन्यवाद", "thanks"], ["asdfgh qwerty", "none"], ["What is the price of petrol?", "none"]]) { const a = await answerQuestion(q, "en"); ok(a.kind === k, `"${q}" -> ${a.kind} ${a.topic ?? ""} ${a.verses?.map((v) => v.id) ?? ""}, wanted ${k}`); }
console.log(`${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
