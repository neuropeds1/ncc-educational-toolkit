/*
  LANGUAGES
  ---------
  - Interface text: NCC.t("English text", {vars}) returns the text in the chosen language (English if no entry).
  - Content: each module / question / pathway / About section may carry tr.<lang> with translated fields.
    NCC.loc*() return a copy with the translation applied, and _tr = the language used (null = English shown).
  - Calculators stay in English so that doses and units are never mistranslated.
  - The choice is stored on this device (ncc.lang).
*/
(function () {
  "use strict";
  const NCC = (window.NCC = window.NCC || {});
  NCC.LANGS = { en: { name: "English", short: "EN" }, hi: { name: "हिन्दी", short: "हि" } };
  let lang = "en";
  try { const v = JSON.parse(localStorage.getItem("ncc.lang") || "null"); if (NCC.LANGS[v]) lang = v; } catch (e) { /* ignore */ }
  NCC.lang = () => lang;
  NCC.setLang = function (l) {
    if (!NCC.LANGS[l]) return;
    lang = l;
    try { localStorage.setItem("ncc.lang", JSON.stringify(l)); } catch (e) { /* ignore */ }
    document.documentElement.lang = l;
  };
  document.documentElement.lang = lang;

  const HI = {
    // chrome
    "Home": "होम", "Learn": "सीखें", "Quiz": "क्विज़", "Tools": "टूल्स", "Pathways": "पाथवे", "Saved": "सहेजे गए",
    "Search": "खोजें", "Practice": "अभ्यास", "Question of the day": "आज का प्रश्न", "Review missed": "गलत उत्तर दोहराएँ",
    "Bedside tools": "बेडसाइड टूल्स", "More": "और", "References": "संदर्भ", "About": "परिचय", "Topics": "विषय",
    "Offline: everything you have opened still works.": "ऑफ़लाइन: जो कुछ आप खोल चुके हैं, वह अब भी काम करता है।",
    "Language": "भाषा",
    // home
    "Welcome": "स्वागत है",
    "Learn <em>neurocritical</em> care, anywhere": "<em>न्यूरोक्रिटिकल</em> केयर सीखें, कहीं भी",
    "Continue": "जारी रखें", "Section {a} of {b}": "अनुभाग {a} / {b}", "Finished reading": "पढ़ना पूरा हुआ",
    "Test yourself: {n} questions": "स्वयं को परखें: {n} प्रश्न", "Start here": "यहाँ से शुरू करें",
    "Tap to answer": "उत्तर देने के लिए टैप करें", "{n} modules": "{n} मॉड्यूल", "{a}/{b} answered": "{a}/{b} उत्तर दिए",
    "{n} calculators": "{n} कैलकुलेटर", "{n} algorithms": "{n} एल्गोरिद्म",
    "Core topics in neurocritical care": "न्यूरोक्रिटिकल केयर के मुख्य विषय",
    "Calculators that work offline": "ऑफ़लाइन चलने वाले कैलकुलेटर", "All {n} tools ›": "सभी {n} टूल्स ›",
    "Step through a decision, one question at a time": "एक-एक प्रश्न के साथ निर्णय तक पहुँचें",
    "Search: nimodipine, ICP, reversal…": "खोजें: nimodipine, ICP, reversal…",
    "Educational use": "शैक्षिक उपयोग",
    "This toolkit supports learning. It does not replace clinical judgement or your institution's protocols. Content marked Draft has not yet been faculty reviewed.":
      "यह टूलकिट सीखने में सहायता करता है। यह क्लिनिकल निर्णय या आपके संस्थान के प्रोटोकॉल का स्थान नहीं लेता। ‘ड्राफ़्ट’ चिह्नित सामग्री की अभी फ़ैकल्टी समीक्षा नहीं हुई है।",
    "About, sources and disclaimer": "परिचय, स्रोत और अस्वीकरण",
    "visits": "विज़िट", "country": "देश", "countries": "देश", "Content updated {d}": "सामग्री अपडेट: {d}", "Countries reached": "जिन देशों तक पहुँचे",
    // learn + module
    "Short topic modules": "संक्षिप्त विषय मॉड्यूल", "{a}/{b} sections read": "{a}/{b} अनुभाग पढ़े",
    "Faculty reviewed": "फ़ैकल्टी द्वारा समीक्षित", "Draft: pending review": "ड्राफ़्ट: समीक्षा लंबित", "Draft": "ड्राफ़्ट",
    "Drafted from the cited guidelines and awaiting faculty review.": "उद्धृत दिशानिर्देशों के आधार पर तैयार; फ़ैकल्टी समीक्षा प्रतीक्षित।",
    "Contents": "विषय-सूची", "Practise and apply": "अभ्यास और उपयोग", "Quiz: {n} questions": "क्विज़: {n} प्रश्न",
    "Sources": "स्रोत", "All references by category ›": "श्रेणी अनुसार सभी संदर्भ ›",
    "Last updated {d}": "अंतिम अपडेट {d}", "Reviewed by {r} on {d}": "समीक्षक: {r}, {d}",
    "Residents/fellows": "रेज़िडेंट/फ़ेलो", "Nurses/APPs": "नर्स/APP", "Attendings": "कंसल्टेंट",
    "☆ Save": "☆ सहेजें", "★ Saved": "★ सहेजा गया",
    "Hindi translation: draft, awaiting clinical review. Drug names, doses and units are kept in English.":
      "हिन्दी अनुवाद: ड्राफ़्ट, क्लिनिकल समीक्षा प्रतीक्षित। दवाओं के नाम, खुराक और इकाइयाँ अंग्रेज़ी में रखी गई हैं।",
    "Hindi translation reviewed by {r}.": "हिन्दी अनुवाद की समीक्षा: {r}।",
    "Not yet translated; shown in English.": "अभी अनुवाद नहीं हुआ है; अंग्रेज़ी में दिखाया गया है।",
    "English": "अंग्रेज़ी",
    // quiz
    "{a} of {b} answered · {p}% correct": "{b} में से {a} उत्तर दिए · {p}% सही",
    "Progress is stored on this device only": "प्रगति केवल इसी डिवाइस पर सहेजी जाती है",
    "Mixed: all topics ({n})": "मिश्रित: सभी विषय ({n})", "Review missed ({n})": "गलत उत्तर दोहराएँ ({n})", "By topic": "विषय अनुसार",
    " · {p}% correct": " · {p}% सही", "Reset quiz progress": "क्विज़ प्रगति रीसेट करें",
    "Tap again to erase all quiz progress": "सारी क्विज़ प्रगति मिटाने के लिए फिर टैप करें",
    "No questions here yet.": "यहाँ अभी कोई प्रश्न नहीं है।", "Back to quiz": "क्विज़ पर वापस", "Done": "पूरा हुआ",
    "{a} of {b} correct": "{b} में से {a} सही", "Try again": "फिर से प्रयास करें", "All quizzes": "सभी क्विज़",
    "Question {a} of {b}": "प्रश्न {a} / {b}", "Correct": "सही", "Not quite": "पूरी तरह सही नहीं", "Source:": "स्रोत:",
    "Read the module": "मॉड्यूल पढ़ें", "Next question": "अगला प्रश्न", "See score": "स्कोर देखें",
    // tools
    "Bedside calculators. Confirm doses against your local formulary.": "बेडसाइड कैलकुलेटर। खुराक की पुष्टि अपनी स्थानीय फ़ॉर्मुलरी से करें।",
    "Calculators are shown in English so that doses and units stay unambiguous.": "खुराक और इकाइयाँ स्पष्ट रहें, इसलिए कैलकुलेटर अंग्रेज़ी में दिखाए जाते हैं।",
    "Clear": "साफ़ करें", "Module: {t}": "मॉड्यूल: {t}", "Complete the fields to see the result.": "परिणाम देखने के लिए सभी फ़ील्ड भरें।",
    // pathways
    "Step through an algorithm one decision at a time": "एक-एक निर्णय करते हुए एल्गोरिद्म का पालन करें",
    "End of pathway.": "पाथवे समाप्त।", "Restart": "फिर से शुरू करें", "Based on:": "आधार:",
    // saved + search
    "Your bookmarks, for quick access at the bedside": "आपके बुकमार्क, बेडसाइड पर तुरंत उपयोग के लिए",
    "Module": "मॉड्यूल", "Tool": "टूल", "Pathway": "पाथवे", "Section": "अनुभाग", "Question": "प्रश्न",
    "Tap ☆ Save on any module, tool or pathway to keep it here.": "किसी भी मॉड्यूल, टूल या पाथवे को यहाँ रखने के लिए ☆ सहेजें टैप करें।",
    "Search modules, tools, pathways, questions": "मॉड्यूल, टूल, पाथवे, प्रश्न खोजें", "No results for \"{q}\".": "\"{q}\" के लिए कोई परिणाम नहीं।",
    // about + refs
    "Review status": "समीक्षा की स्थिति",
    "{a} of {b} modules have been faculty reviewed. Draft content is labelled on every page.": "{b} में से {a} मॉड्यूल की फ़ैकल्टी समीक्षा हो चुकी है। ड्राफ़्ट सामग्री हर पृष्ठ पर चिह्नित है।",
    "Every source cited in the toolkit, in AMA style and grouped by topic:": "टूलकिट में उद्धृत हर स्रोत, AMA शैली में और विषय अनुसार:",
    "Show the first-launch notice": "पहली बार की सूचना दिखाएँ", "Content team": "सामग्री टीम",
    "{n} contributors": "{n} योगदानकर्ता", "{n} contributor": "{n} योगदानकर्ता", " in {n} countries": " · {n} देश", " in 1 country": " · 1 देश",
    "{n} sources supporting the toolkit, grouped by topic": "टूलकिट के आधार {n} स्रोत, विषय अनुसार",
    "Filter: author, trial, journal, year…": "छाँटें: लेखक, ट्रायल, जर्नल, वर्ष…", "No references match.": "कोई संदर्भ मेल नहीं खाता।",
    "Citations follow AMA style. Each PMID opens the PubMed record.": "उद्धरण AMA शैली में हैं (अंग्रेज़ी में)। हर PMID, PubMed रिकॉर्ड खोलता है।",
    "Not found": "नहीं मिला", "Go home": "होम पर जाएँ",
    // first-launch notice
    "Before you start": "शुरू करने से पहले",
    "The {app} is for <strong>education</strong>. It does not replace clinical judgement, senior advice, or your hospital's protocols.":
      "{app} <strong>शिक्षा</strong> के लिए है। यह क्लिनिकल निर्णय, वरिष्ठों की सलाह या आपके अस्पताल के प्रोटोकॉल का स्थान नहीं लेता।",
    "Verify every drug dose against current product information and your local formulary. Some content is still a <strong>draft</strong> awaiting faculty review and is labelled as such.":
      "हर दवा की खुराक की पुष्टि वर्तमान उत्पाद जानकारी और अपनी स्थानीय फ़ॉर्मुलरी से करें। कुछ सामग्री अभी <strong>ड्राफ़्ट</strong> है, फ़ैकल्टी समीक्षा प्रतीक्षित है, और उसी रूप में चिह्नित है।",
    "Visits and use of the educational content are tracked anonymously (visit counts, country, Google Analytics) to support outreach and engagement analysis. No names, emails, logins or patient information are collected. Details are on the About page.":
      "आउटरीच और सहभागिता विश्लेषण के लिए विज़िट और शैक्षिक सामग्री के उपयोग को गुमनाम रूप से ट्रैक किया जाता है (विज़िट संख्या, देश, Google Analytics)। कोई नाम, ईमेल, लॉगिन या रोगी की जानकारी एकत्र नहीं की जाती। विवरण ‘परिचय’ पृष्ठ पर है।",
    "I understand": "ठीक है, समझ गए"
  };
  const DICT = { hi: HI };
  NCC.t = function (s, vars) {
    let out = (lang !== "en" && DICT[lang] && DICT[lang][s]) || s;
    if (vars) Object.keys(vars).forEach((k) => { out = out.split("{" + k + "}").join(vars[k]); });
    return out;
  };

  /* ---------- content localisation ---------- */
  const trOf = (o) => (lang !== "en" && o && o.tr && o.tr[lang]) || null;
  NCC.locModule = function (m) {
    const t = trOf(m);
    if (!t || !t.title) return Object.assign({}, m, { _tr: null });
    const secs = (m.sections || []).map((s, i) => {
      const ts = (t.sections || [])[i];
      return ts && (ts.h || ts.html) ? { h: ts.h || s.h, html: ts.html || s.html } : s;
    });
    return Object.assign({}, m, { title: t.title, short: t.short || m.short, group: t.group || m.group, sections: secs, _tr: lang, _trStatus: t.status || "draft", _trReviewer: t.reviewer || "" });
  };
  NCC.locQuestion = function (q) {
    const t = trOf(q);
    if (!t || !t.stem || !Array.isArray(t.options) || t.options.length !== q.options.length) return Object.assign({}, q, { _tr: null });
    return Object.assign({}, q, { stem: t.stem, options: t.options, explain: t.explain || q.explain, _tr: lang });
  };
  NCC.locPathway = function (a) {
    const t = trOf(a);
    if (!t || !t.title) return Object.assign({}, a, { _tr: null });
    const nodes = {};
    Object.keys(a.nodes).forEach((k) => {
      const n = a.nodes[k], tn = (t.nodes || {})[k] || {};
      nodes[k] = Object.assign({}, n, { title: tn.title || n.title, html: tn.html || n.html });
      if (n.options) nodes[k].options = n.options.map((o, i) => ({ label: (tn.options || [])[i] || o.label, next: o.next }));
    });
    return Object.assign({}, a, { title: t.title, short: t.short || a.short, nodes, _tr: lang });
  };
  NCC.locAbout = function (s) {
    const t = trOf(s);
    return t && (t.h || t.html) ? Object.assign({}, s, { h: t.h || s.h, html: t.html || s.html, _tr: lang }) : Object.assign({}, s, { _tr: null });
  };

  // Static text in index.html marked with data-i18n (text) or data-i18n-ph (placeholder).
  NCC.applyStaticText = function () {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (!el.dataset.en) el.dataset.en = el.lastChild && el.lastChild.nodeType === 3 ? el.lastChild.textContent.trim() : el.textContent.trim();
      const txt = NCC.t(el.dataset.en);
      if (el.lastChild && el.lastChild.nodeType === 3) el.lastChild.textContent = txt; else el.textContent = txt;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = NCC.t(el.dataset.i18nPh); });
  };
})();
