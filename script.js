 const STORAGE_KEYS = {
    LEXICON: "kalonlexp_lexicon",
    GRAMMAR: "kalonlexp_grammar",
    NAMES: "kalonlexp_names",
    LANG: "kalonlexp_lang",
    SCRIPT: "kalonlexp_script",
    THEME: "kalonlexp_theme"
};

let lexique = new Array();
let grammarSections = new Array();
let prenoms = new Array();
let currentWordId = null;
let currentLang = localStorage.getItem(STORAGE_KEYS.LANG) || "fr";
let currentScript = localStorage.getItem(STORAGE_KEYS.SCRIPT) || "latin";

const kalonAlphabet = [
    "A", "B", "C", "D", "E", "Ë", "F", "G", "I", "J", "K", "L", "M", "N",
    "O", "Ø", "P", "Q", "R", "S", "Š", "T", "Ü", "U", "V", "X", "Ž", "Z"
];

const VOWELS = ["a", "e", "i", "o", "u", "ø", "ë", "ü"];

function getKalonLetterIndex(char) {
    const index = kalonAlphabet.indexOf(char.toUpperCase());
    return index !== -1 ? index : 999;
}

function compareKalonStrings(strA, strB) {
    const a = strA || "";
    const b = strB || "";
    const minLen = Math.min(a.length, b.length);
    for (let i = 0; i < minLen; i++) {
        if (a[i] !== b[i]) {
            const diff = getKalonLetterIndex(a[i]) - getKalonLetterIndex(b[i]);
            if (diff !== 0) return diff;
        }
    }
    return a.length - b.length;
}

const MULTI_TO_CYR = [
    ["IJE", "ИЙЕ"], ["Ije", "Ийе"], ["ije", "ийе"],
    ["AA", "АА"], ["Aa", "Аа"], ["aa", "аа"],
    ["II", "ИИ"], ["Ii", "Ии"], ["ii", "ии"],
    ["EE", "Е"],  ["Ee", "Е"],  ["ee", "е"],
    ["EU", "ЕУ"], ["Eu", "Еу"], ["eu", "еу"],
    ["RR", "РР"], ["Rr", "Рр"], ["rr", "рр"],
    ["IJ", "ИЙ"], ["Ij", "Ий"], ["ij", "ий"],
    ["AU", "АУ"], ["Au", "Ау"], ["au", "ау"]
];

const CHAR_TO_CYR = {
    "A": "А", "a": "а", "B": "Б", "b": "б", "C": "Ч", "c": "ч",
    "D": "Д", "d": "д", "E": "Э", "e": "э", "Ë": "Ё", "ë": "ё",
    "F": "Ф", "f": "ф", "G": "Г", "g": "г", "I": "И", "i": "и",
    "J": "Й", "j": "й", "K": "К", "k": "к", "L": "Л", "l": "л",
    "M": "М", "m": "м", "N": "Н", "n": "н", "O": "О", "o": "о",
    "Ø": "Ӧ", "ø": "ӧ", "P": "П", "p": "п", "Q": "Ԛ", "q": "ԛ",
    "R": "Р", "r": "р", "S": "С", "s": "с", "Š": "Ш", "š": "ш",
    "T": "Т", "t": "т", "Ü": "Ю", "ü": "ю", "U": "У", "u": "у",
    "V": "В", "v": "в", "X": "Х", "x": "х", "Ž": "Ж", "ž": "ж",
    "Z": "З", "z": "з"
};

const CYR_TO_LAT_MULTI = [
    ["ИЙЕ", "IJE"], ["Ийе", "Ije"], ["ийе", "ije"],
    ["АА", "AA"],   ["Аа", "Aa"],   ["аа", "aa"],
    ["ИИ", "II"],   ["Ии", "Ii"],   ["ии", "ii"],
    ["ЕУ", "EU"],   ["Еу", "Eu"],   ["еу", "eu"],
    ["РР", "RR"],   ["Рр", "Rr"],   ["рр", "rr"],
    ["ИЙ", "IJ"],   ["Ий", "Ij"],   ["ий", "ij"],
    ["АУ", "AU"],   ["Ау", "Au"],   ["ау", "au"]
];

const CHAR_TO_LAT = {
    "А": "A", "а": "a", "Б": "B", "б": "b", "Ч": "C", "ч": "c",
    "Д": "D", "д": "d", "Э": "E", "э": "e", "Е": "Ee", "е": "ee",
    "Ё": "Ë", "ё": "ë", "Ф": "F", "ф": "f", "Г": "G", "г": "g",
    "И": "I", "и": "i", "Й": "J", "й": "j", "К": "K", "к": "k",
    "Л": "L", "л": "l", "М": "M", "м": "m", "Н": "N", "н": "n",
    "О": "O", "о": "o", "Ӧ": "Ø", "ӧ": "ø", "П": "P", "п": "p",
    "Ԛ": "Q", "ԛ": "q", "Р": "R", "р": "r", "С": "S", "с": "s",
    "Ш": "Š", "ш": "š", "Т": "T", "т": "t", "Ю": "Ü", "ю": "ü",
    "У": "U", "у": "u", "В": "V", "в": "v", "Х": "X", "х": "x",
    "Ж": "Ž", "ж": "ž", "З": "Z", "з": "z"
};

function toCyrillic(text) {
    if (!text) return "";
    let out = "";
    let i = 0;
    while (i < text.length) {
        let matched = false;
        for (const [lat, cyr] of MULTI_TO_CYR) {
            if (text.startsWith(lat, i)) {
                out += cyr;
                i += lat.length;
                matched = true;
                break;
            }
        }
        if (!matched) {
            out += CHAR_TO_CYR[text[i]] || text[i];
            i++;
        }
    }
    return out;
}

function toLatin(text) {
    if (!text) return "";
    let out = "";
    let i = 0;
    while (i < text.length) {
        let matched = false;
        for (const [cyr, lat] of CYR_TO_LAT_MULTI) {
            if (text.startsWith(cyr, i)) {
                out += lat;
                i += cyr.length;
                matched = true;
                break;
            }
        }
        if (!matched) {
            out += CHAR_TO_LAT[text[i]] || text[i];
            i++;
        }
    }
    return out;
}

function renderKalonText(latinText) {
    return currentScript === "cyrillic" ? toCyrillic(latinText) : latinText;
}
const I18N = {
    fr: {
        app_subtitle: "L'expert du lexique kalonnien",
        tab_lexicon: "Lexique",
        tab_analyzer: "Analyseur",
        tab_grammar: "Grammaire",
        tab_names: "Prénoms",
        tab_translator: "Traducteur",
        translator_coming_soon: "Cette fonctionnalité sera développée dans les versions ultérieures.",
        tab_stats: "Stats & Quiz",
        btn_add_word: "Ajouter un mot",
        btn_export: "Exporter",
        btn_import: "Importer",
        search_placeholder: "Rechercher un mot, une forme ou une traduction...",
        filter_all_categories: "Toutes les catégories",
        filter_all_subcategories: "Toutes les sous-catégories",
        no_results: "Aucun mot trouvé",
        entries_count: "entrées",
        field_lemma: "Lemme (kalonnien)",
        field_trad_fr: "Traduction française",
        field_trad_en: "Traduction anglaise",
        field_category: "Catégorie principale",
        field_subcategories: "Sous-catégories",
        field_synonyms: "Synonymes",
        field_examples: "Exemples",
        field_notes: "Notes",
        section_family: "Famille de mots & Dérivations",
        btn_save: "Enregistrer",
        btn_cancel: "Annuler",
        btn_edit: "Modifier",
        btn_delete: "Supprimer",
        copied_feedback: "Copié !",
        "cat_Nom commun": "Nom commun",
        "cat_Nom propre": "Nom propre",
        cat_Verbe: "Verbe",
        cat_Adjectif: "Adjectif",
        cat_Adverbe: "Adverbe",
        cat_Pronom: "Pronom",
        cat_Déterminant: "Déterminant",
        cat_Connecteur: "Connecteur",
        cat_Particule: "Particule",
        case_Nominatif: "Nominatif",
        case_Accusatif: "Accusatif",
        case_Génitif: "Génitif",
        case_Datif: "Datif",
        case_Instrumental: "Instrumental",
        case_Locatif: "Locatif",
        case_Directif: "Directif",
        case_Ablatif: "Ablatif",
        case_Volitif: "Volitif",
        case_Comitatif: "Comitatif",
        case_Essif: "Essif",
        case_Privatif: "Privatif",
        num_singular: "Singulier",
        num_plural: "Pluriel",
        gender_animate: "Animé",
        gender_inanimate: "Inanimé",
        tense_present: "Présent",
        tense_past: "Passé",
        tense_future: "Futur",
        label_person: "Personne",
        label_form: "Forme",
        analyzer_title: "Analyseur morphologique inversé",
        analyzer_placeholder: "Entrez une forme fléchie (ex. xalvøjuxen)...",
        analyzer_btn: "Analyser",
        grammar_title: "Grammaire canonique",
        grammar_add_section: "Nouvelle règle / section",
        names_title: "Dictionnaire des prénoms kalonniens",
        names_add: "Ajouter un prénom",
        stats_title: "Statistiques du lexique",
        quiz_title: "Mode Révision / Quiz",
        quiz_start: "Lancer un quiz",
        tab_morphology: "Morphologie",
        morpho_dict_title: "Dictionnaire morphologique",
        morpho_search_placeholder: "Filtrer un lemme à décliner ou conjuguer...",
    },
    en: {
        app_subtitle: "Kalonian Lexicon Expert",
        tab_lexicon: "Lexicon",
        tab_analyzer: "Analyzer",
        tab_grammar: "Grammar",
        tab_names: "Given Names",
        tab_translator: "Translator",
        translator_coming_soon: "This feature will be developed in future versions.",
        tab_stats: "Stats & Quiz",
        btn_add_word: "Add a word",
        btn_export: "Export",
        btn_import: "Import",
        search_placeholder: "Search a word, inflected form or translation...",
        filter_all_categories: "All categories",
        filter_all_subcategories: "All subcategories",
        no_results: "No word found",
        entries_count: "entries",
        field_lemma: "Lemma (Kalonian)",
        field_trad_fr: "French translation",
        field_trad_en: "English translation",
        field_category: "Main category",
        field_subcategories: "Subcategories",
        field_synonyms: "Synonyms",
        field_examples: "Examples",
        field_notes: "Notes",
        section_family: "Word Family & Derivations",
        btn_save: "Save",
        btn_cancel: "Cancel",
        btn_edit: "Edit",
        btn_delete: "Delete",
        copied_feedback: "Copied!",
        "cat_Nom commun": "Common noun",
        "cat_Nom propre": "Proper noun",
        cat_Verbe: "Verb",
        cat_Adjectif: "Adjective",
        cat_Adverbe: "Adverb",
        cat_Pronom: "Pronoun",
        cat_Déterminant: "Determiner",
        cat_Connecteur: "Connector",
        cat_Particule: "Particle",
        case_Nominatif: "Nominative",
        case_Accusatif: "Accusative",
        case_Génitif: "Genitive",
        case_Datif: "Dative",
        case_Instrumental: "Instrumental",
        case_Locatif: "Locative",
        case_Directif: "Directive",
        case_Ablatif: "Ablative",
        case_Volitif: "Volitive",
        case_Comitatif: "Comitative",
        case_Essif: "Essive",
        case_Privatif: "Privative",
        num_singular: "Singular",
        num_plural: "Plural",
        gender_animate: "Animate",
        gender_inanimate: "Inanimate",
        tense_present: "Present",
        tense_past: "Past",
        tense_future: "Future",
        label_person: "Person",
        label_form: "Form",
        analyzer_title: "Reverse Morphological Analyzer",
        analyzer_placeholder: "Enter an inflected form (e.g. xalvøjuxen)...",
        analyzer_btn: "Analyze",
        grammar_title: "Canonical Grammar",
        grammar_add_section: "New rule / section",
        names_title: "Dictionary of Kalonian Given Names",
        names_add: "Add a given name",
        stats_title: "Lexicon Statistics",
        quiz_title: "Study / Quiz Mode",
        quiz_start: "Start a quiz",
        tab_morphology: "Morphology",
        morpho_dict_title: "Morphological Dictionary",
        morpho_search_placeholder: "Filter a lemma to decline or conjugate...",
    },
    kln: {
        app_subtitle: "Ekspert Kaloniškaj Leksik",
        tab_lexicon: "Leksik",
        tab_analyzer: "Analitsørë",
        tab_grammar: "Tëritsa",
        tab_names: "Danoma",
        tab_translator: "Traduktørë",
        translator_coming_soon: "Etø funktsija büdët razvijatøja v pøstasimtaj versijajen.",
        tab_stats: "Statiskoløgija er Kviz",
        btn_add_word: "Vørdøj biskijat",
        btn_export: "Ekspørtat",
        btn_import: "Inpørtat",
        search_placeholder: "Vørdøj, førmøj ø traduktsijøj valbertëžt...",
        filter_all_categories: "Vsjeg kateegorijen",
        filter_all_subcategories: "Vsjeg pødkateegorijen",
        no_results: "Neeqee vørdøj velujøja",
        entries_count: "lemen",
        field_lemma: "Cistvørd",
        field_trad_fr: "Frankša traduktsija",
        field_trad_en: "Eengølška traduktsija",
        field_category: "Glovat kateegorija",
        field_subcategories: "Pødkateegorija",
        field_synonyms: "Sinonimø",
        field_examples: "Paravørd",
        field_notes: "Remarka",
        section_family: "Familii vørdajen er Parafima",
        btn_save: "Registerat",
        btn_cancel: "Dijastat",
        btn_edit: "Izmeenat",
        btn_delete: "Udalat",
        copied_feedback: "Køpøja!",
        "cat_Nom commun": "Obškanoma",
        "cat_Nom propre": "Søbsvenoma",
        cat_Verbe: "Vørba",
        cat_Adjectif: "Puška",
        cat_Adverbe: "Advørba",
        cat_Pronom: "Pronoma",
        cat_Déterminant: "Demonstra",
        cat_Connecteur: "Konektsørë",
        cat_Particule: "Castija",
        case_Nominatif: "Süžetkeltër",
        case_Accusatif: "Øbjetkeltër",
        case_Génitif: "Temekeltër",
        case_Datif: "Palekeltër",
        case_Instrumental: "Tvulekeltër",
        case_Locatif: "Madelkeltër",
        case_Directif: "Uvikeltër",
        case_Ablatif: "Ërgivneekeltër",
        case_Volitif: "Kulgakeltër",
        case_Comitatif: "Slaaskeltër",
        case_Essif: "Ledekeltër",
        case_Privatif: "Alvokeltër",
        num_singular: "Eenikos",
        num_plural: "Plurnikos",
        gender_animate: "Kømpsikos",
        gender_inanimate: "Apsikos",
        tense_present: "Førma plavesimtaj",
        tense_past: "Førma jelnalsimtaj",
        tense_future: "Førma pøstasimtaj",
        label_person: "Persona",
        label_form: "Førma",
        analyzer_title: "Duksensa analitsørë mørfologiskaj",
        analyzer_placeholder: "Klinsisøj førmøj pisavasen...",
        analyzer_btn: "Analitsat",
        grammar_title: "Kanoniska tëritsa",
        grammar_add_section: "Neuska pravila / kefalo",
        names_title: "Diktionar kaloniskej danomajen",
        names_add: "Danomøj biskijat",
        stats_title: "Statiskoløgija leksikaj",
        quiz_title: "Ucitsa gijesko / kviz",
        quiz_start: "Kvizøj spilžëžt",
        tab_morphology: "Mørfologija",
        morpho_dict_title: "Mørfologiskaj diktionar",
        morpho_search_placeholder: "Vørdøj valbertëžt...",
    }
};

function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.fr[key] || key;
}

function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
        el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
    });
    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });
    populateCategorySelects();
    renderWordList(getFilteredWords());
    if (currentWordId) selectWord(currentWordId);
    renderGrammar();
    renderNames();
    renderStats();
}
const categories = {
    "Nom commun": ["animé", "indénombrable"],
    "Nom propre": ["toponyme", "glottonyme", "anthroponyme", "ethnonyme", "hydronyme"],
    "Verbe": ["monovalent", "bivalent", "trivalent"],
    "Adjectif": ["qualificatif", "relationnel"],
    "Adverbe": ["de manière", "de temps", "de lieu", "de quantité", "modalisateur"],
    "Pronom": ["personnel", "démonstratif", "indéfini", "interrogatif", "relatif", "réfléchi"],
    "Déterminant": ["démonstratif", "quantifieur indéfini", "numéral cardinal", "numéral ordinal", "interrogatif", "exclamatif"],
    "Connecteur": ["préposition", "conjonction de subordination", "conjonction de coordination"],
    "Particule": ["négative", "de temps", "d'aspect"]
};

function formatWordSubcategories(word) {
    const mainCat = word.mainCategory || word.category || "";
    const subs = Array.isArray(word.subCategories)
        ? word.subCategories
        : Array.isArray(word.subcategories)
            ? word.subcategories
            : [];

    if (mainCat === "Nom commun") {
        const set = new Set(subs);
        const animacy = set.has("animé") ? "animé" : "inanimé";
        const countability = set.has("indénombrable") ? "indénombrable" : "dénombrable";
        const extra = subs.filter(s => s !== "animé" && s !== "indénombrable");
        return [animacy, countability, ...extra].join(", ");
    }

    return subs.join(", ");
}

const NOM_CASES = [
    ["Nominatif", "", "en"], ["Accusatif", "øj", "øjen"], ["Génitif", "aj", "ajen"],
    ["Datif", "øm", "ømi"], ["Instrumental", "es", "esen"], ["Locatif", "øt", "it"],
    ["Directif", "er", "ir"], ["Ablatif", "øn", "øni"], ["Volitif", "ux", "uxen"],
    ["Comitatif", "ak", "aken"], ["Essif", "in", "inen"], ["Privatif", "at", "aten"]
];

const ADJ_INAN = [
    ["Nominatif", "", "en"], ["Accusatif", "ej", "ejen"], ["Génitif", "aj", "ajen"],
    ["Datif", "em", "emen"], ["Instrumental", "es", "esen"], ["Locatif", "et", "eten"],
    ["Directif", "er", "eren"], ["Ablatif", "øn", "ønen"], ["Volitif", "ex", "exen"],
    ["Comitatif", "ek", "eken"], ["Essif", "an", "anen"], ["Privatif", "at", "aten"]
];

const ADJ_ANIM = [
    ["Nominatif", "ii", "ien"], ["Accusatif", "ij", "ijen"], ["Génitif", "ija", "iji"],
    ["Datif", "im", "imen"], ["Instrumental", "is", "isen"], ["Locatif", "it", "iten"],
    ["Directif", "ir", "iren"], ["Ablatif", "øn", "ønen"], ["Volitif", "ix", "ixen"],
    ["Comitatif", "ik", "iken"], ["Essif", "in", "inen"], ["Privatif", "at", "aten"]
];

const PRESENT = { 1: ["tum","tam","tem","tumen","tamen","temen"], 2: ["vus","vas","ves","vusen","vasen","vesen"] };
const PAST    = { 1: ["jug","jag","jeg","jugen","jagen","jegen"], 2: ["žug","žag","žeg","žugen","žagen","žegen"] };
const FUTURE  = { 1: ["dud","dad","ded","duden","daden","deden"], 2: ["šud","šad","šed","šuden","šaden","šeden"] };
const PERSONS = ["Møj", "Tej", "Džu / Adžu / Jal", "Krat", "Bis", "Džen / Adžen / Jalen"];

const PRONOUNS = {
    "Møj": { Nominatif: "Møj", Accusatif: "Møje", Génitif: "Minja", Datif: "Møjem", Instrumental: "Møjes", Locatif: "Mø", Directif: "Mer", Ablatif: "Møn", Volitif: "Ix", Comitatif: "Mek", Essif: "Mijn", Privatif: "Mija" },
    "Tej": { Nominatif: "Tej", Accusatif: "Tje", Génitif: "Tebja", Datif: "Tijem", Instrumental: "Tijes", Locatif: "Tø", Directif: "Ter", Ablatif: "Tøn", Volitif: "Dex", Comitatif: "Tek", Essif: "Tijn", Privatif: "Tija" },
    "Džu": { Nominatif: "Džu", Accusatif: "Dže", Génitif: "Džeja", Datif: "Džem", Instrumental: "Džes", Locatif: "Dø", Directif: "Džer", Ablatif: "Džun", Volitif: "Ex", Comitatif: "Džek", Essif: "Dijn", Privatif: "Dija" },
    "Adžu": { Nominatif: "Adžu", Accusatif: "Adže", Génitif: "Adžeja", Datif: "Adžem", Instrumental: "Adžes", Locatif: "Adø", Directif: "Adžer", Ablatif: "Adžun", Volitif: "Anex", Comitatif: "Adžek", Essif: "Adijn", Privatif: "Anadija" },
    "Jal": { Nominatif: "Jal", Accusatif: "Jale", Génitif: "Jaleja", Datif: "Jalem", Instrumental: "Jales", Locatif: "Jø", Directif: "Jer", Ablatif: "Jen", Volitif: "Jex", Comitatif: "Jek", Essif: "Jijn", Privatif: "Jalija" },
    "Krat": { Nominatif: "Krat", Accusatif: "Kratje", Génitif: "Krija", Datif: "Kratem", Instrumental: "Krates", Locatif: "Kø", Directif: "Ker", Ablatif: "Kjen", Volitif: "Nax", Comitatif: "Krek", Essif: "Krijn", Privatif: "Kratija" },
    "Bis": { Nominatif: "Bis", Accusatif: "Bas", Génitif: "Bisja", Datif: "Bisem", Instrumental: "Bes", Locatif: "Bø", Directif: "Ber", Ablatif: "Bjen", Volitif: "Vax", Comitatif: "Bisek", Essif: "Bisijn", Privatif: "Bija" },
    "Džen": { Nominatif: "Džen", Accusatif: "Džøj", Génitif: "Dženija", Datif: "Dženem", Instrumental: "Dženes", Locatif: "Džøn", Directif: "Džeren", Ablatif: "Denen", Volitif: "Exen", Comitatif: "Džeken", Essif: "Dijnen", Privatif: "Denija" },
    "Adžen": { Nominatif: "Adžen", Accusatif: "Adžøj", Génitif: "Adženija", Datif: "Adženem", Instrumental: "Adženes", Locatif: "Adøn", Directif: "Adžeren", Ablatif: "Adenen", Volitif: "Anexen", Comitatif: "Adžeken", Essif: "Adijnen", Privatif: "Anadenija" },
    "Jalen": { Nominatif: "Jalen", Accusatif: "Jaløj", Génitif: "Jalenija", Datif: "Jalenem", Instrumental: "Jalenes", Locatif: "Jøn", Directif: "Jelen", Ablatif: "Jenen", Volitif: "Jexen", Comitatif: "Jeken", Essif: "Jenijn", Privatif: "Jalijan" }
};

const DETERMINANTS_DEMO = {
    "Etø": { Nominatif: "Etø", Accusatif: "Etøj", Génitif: "Eta", Datif: "Etøm", Instrumental: "Etes", Locatif: "Etøt", Directif: "Eter", Ablatif: "Etøn", Volitif: "Etux", Comitatif: "Etak", Essif: "Etin", Privatif: "Etat" }
};

function applyOrthography(base, suffix) {
    if (!base || !suffix) return (base || "") + (suffix || "");
    const last3 = base.slice(-3);
    const last2 = base.slice(-2);
    const last = base.slice(-1);
    const isLastVowel = VOWELS.includes(last.toLowerCase());
    const isSuffixConsonant = !VOWELS.includes(suffix[0].toLowerCase());

    if (last3.length === 3 && !VOWELS.includes(last3[0].toLowerCase()) && VOWELS.includes(last3[1].toLowerCase()) && VOWELS.includes(last3[2].toLowerCase())) {
        return base.slice(0, -2) + suffix;
    }
    if (last2.length === 2 && !VOWELS.includes(last2[0].toLowerCase()) && VOWELS.includes(last2[1].toLowerCase())) {
        return base.slice(0, -1) + suffix;
    }
    if (!isLastVowel && isSuffixConsonant) {
        return base + "a" + suffix;
    }
    return base + suffix;
}

function formatDeclinedForm(form, word) {
    if (!form) return "";
    const isPronoun = word.mainCategory === "Pronom";
    const isProperNoun = word.mainCategory === "Nom" && word.subCategories?.includes("propre");
    const cased = (isPronoun || isProperNoun) ? form : form.charAt(0).toLowerCase() + form.slice(1);
    return renderKalonText(cased);
}

document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    loadAllData();
    setupNavigation();
    setupUIControls();
    setupDiacriticBars();
    applyTranslations();
});

function toStringArray(val) {
    if (Array.isArray(val)) return val.map(s => String(s).trim()).filter(Boolean);
    if (typeof val === "string") {
        return val.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    }
    return [];
}

function normalizeTrilingualArray(val) {
    if (Array.isArray(val)) {
        return { fr: toStringArray(val), en: [], kln: [] };
    }
    if (typeof val === "string") {
        return { fr: toStringArray(val), en: [], kln: [] };
    }
    if (val && typeof val === "object") {
        return {
            fr: toStringArray(val.fr),
            en: toStringArray(val.en),
            kln: toStringArray(val.kln)
        };
    }
    return { fr: [], en: [], kln: [] };
}

function normalizeTrilingualText(val) {
    if (typeof val === "string") {
        return { fr: val.trim(), en: "", kln: "" };
    }
    if (val && typeof val === "object") {
        return {
            fr: (val.fr || "").trim(),
            en: (val.en || "").trim(),
            kln: (val.kln || "").trim()
        };
    }
    return { fr: "", en: "", kln: "" };
}

function resolveLangKey(obj, lang = currentLang) {
    if (!obj || typeof obj !== "object") return { key: "fr", value: null };
    const order = lang === "en"
        ? ["en", "fr", "kln"]
        : lang === "kln"
            ? ["kln", "fr", "en"]
            : ["fr", "en", "kln"];

    for (const k of order) {
        const v = obj[k];
        if (Array.isArray(v) && v.length > 0) return { key: k, value: v };
        if (typeof v === "string" && v.trim().length > 0) return { key: k, value: v.trim() };
    }
    return { key: lang, value: Array.isArray(obj.fr) ? [] : "" };
}

function normalizeWord(w) {
    return {
        id: w.id || Date.now().toString() + Math.random().toString(36).slice(2, 6),
        lemme: (w.lemme || "").trim(),
        traductionFr: (w.traductionFr || w.traduction || "").trim(),
        traductionEn: (w.traductionEn || "").trim(),
        mainCategory: w.mainCategory || "",
        subCategories: Array.isArray(w.subCategories) ? w.subCategories : new Array(),
        synonymes: normalizeTrilingualArray(w.synonymes),
        exemples: normalizeTrilingualArray(w.exemples),
        notes: normalizeTrilingualText(w.notes)
    };
}

function loadAllData() {
    const rawLex = localStorage.getItem(STORAGE_KEYS.LEXICON);
    lexique = rawLex ? JSON.parse(rawLex).map(normalizeWord) : new Array();
    const rawGram = localStorage.getItem(STORAGE_KEYS.GRAMMAR);
    grammarSections = rawGram ? JSON.parse(rawGram) : [
        { id: "g1", title: "1. Système digraphique (Latin & Cyrillique)", content: "Le kalonnien utilise un alphabet officiel de 28 lettres avec correspondance biunivoque en cyrillique." }
    ];
    const rawNames = localStorage.getItem(STORAGE_KEYS.NAMES);
    prenoms = rawNames ? JSON.parse(rawNames) : [
        { id: "n1", kalon: "Jan", gender: "M", fr: "Jean", en: "John", origin: "" }
    ];
}

function saveLexicon() { localStorage.setItem(STORAGE_KEYS.LEXICON, JSON.stringify(lexique)); renderStats(); }
function saveGrammar() { localStorage.setItem(STORAGE_KEYS.GRAMMAR, JSON.stringify(grammarSections)); }
function saveNames()   { localStorage.setItem(STORAGE_KEYS.NAMES, JSON.stringify(prenoms)); }
function getDisplayTranslation(word) {
    if (currentLang === "en") return word.traductionEn || word.traductionFr || "";
    if (currentLang === "kln") return [word.traductionFr, word.traductionEn].filter(Boolean).join(" / ");
    return word.traductionFr || word.traductionEn || "";
}

function getFilteredWords() {
    const rawQ = (document.getElementById("searchInput")?.value || "").trim();
    const catFilter = document.getElementById("filterCategory")?.value || "";
    const subFilter = document.getElementById("filterSubCategory")?.value || "";

    const list = lexique.filter(w => {
        if (catFilter && w.mainCategory !== catFilter) return false;
        if (subFilter && !w.subCategories.includes(subFilter)) return false;
        return true;
    });

    if (!rawQ) return list;
    const qLat = toLatin(rawQ).toLowerCase();
    const qRaw = rawQ.toLowerCase();

    const scored = new Array();
    for (const w of list) {
        const lemmeLow = w.lemme.toLowerCase();
        const frLow = (w.traductionFr || "").toLowerCase();
        const enLow = (w.traductionEn || "").toLowerCase();

        let rank = 99;
        if (lemmeLow === qLat || lemmeLow === qRaw || frLow === qRaw || enLow === qRaw) rank = 1;
        else if (lemmeLow.startsWith(qLat) || lemmeLow.startsWith(qRaw) || frLow.startsWith(qRaw) || enLow.startsWith(qRaw)) rank = 2;
        else if (lemmeLow.includes(qLat) || lemmeLow.includes(qRaw) || frLow.includes(qRaw) || enLow.includes(qRaw)) rank = 3;

        if (rank < 99) scored.push({ word: w, rank });
    }

    scored.sort((a, b) => (a.rank !== b.rank) ? a.rank - b.rank : compareKalonStrings(a.word.lemme, b.word.lemme));
    return scored.map(s => s.word);
}

function renderWordList(list) {
    const container = document.getElementById("wordList");
    const badge = document.getElementById("wordCountBadge");
    if (badge) badge.textContent = list.length + " " + t("entries_count");
    if (!container) return;
    container.innerHTML = "";

    const rawQ = (document.getElementById("searchInput")?.value || "").trim();
    if (rawQ) {
        if (list.length === 0) {
            const empty = document.createElement("li");
            empty.style.padding = "1rem";
            empty.style.color = "var(--text-muted)";
            empty.textContent = t("no_results");
            container.appendChild(empty);
            return;
        }
        const ul = document.createElement("ul");
        ul.className = "alpha-words";
        list.forEach(w => ul.appendChild(createWordListItem(w)));
        container.appendChild(ul);
        return;
    }

    const groups = {};
    list.forEach(w => {
        if (!w.lemme) return;
        const first = w.lemme[0].toUpperCase();
        if (!groups[first]) groups[first] = new Array();
        groups[first].push(w);
    });

    kalonAlphabet.forEach(letter => {
        const words = (groups[letter] || new Array()).sort((a, b) => compareKalonStrings(a.lemme, b.lemme));
        const section = document.createElement("li");
        section.className = "alpha-section";

        const header = document.createElement("div");
        header.className = "alpha-header";
        header.textContent = renderKalonText(letter) + " (" + words.length + ")";
        header.addEventListener("click", () => section.classList.toggle("open"));

        const ul = document.createElement("ul");
        ul.className = "alpha-words";
        words.forEach(w => ul.appendChild(createWordListItem(w)));

        section.appendChild(header);
        section.appendChild(ul);
        container.appendChild(section);
    });
}

function createWordListItem(word) {
    const li = document.createElement("li");
    li.className = "word-item";
    const spL = document.createElement("span");
    spL.className = "word-lemma";
    spL.textContent = renderKalonText(word.lemme);
    const spT = document.createElement("span");
    spT.className = "word-trad";
    spT.textContent = getDisplayTranslation(word);
    li.append(spL, spT);
    li.addEventListener("click", () => {
        selectWord(word.id);
        document.querySelector(".lexicon-main")?.scrollIntoView({ behavior: "smooth" });
    });
    return li;
}

function selectWord(id) {
    const word = lexique.find(w => w.id === id);
    if (!word) return;
    currentWordId = id;

    document.getElementById("detLemme").textContent = renderKalonText(word.lemme);
    document.getElementById("detLemmeAlt").textContent = currentScript === "latin" ? toCyrillic(word.lemme) : word.lemme;
    document.getElementById("detTradFr").textContent = word.traductionFr || "—";
    document.getElementById("detTradEn").textContent = word.traductionEn || "—";
    document.getElementById("detailCategory").textContent = word.mainCategory ? t("cat_" + word.mainCategory) : "—";
    document.getElementById("detailSubCategories").textContent = formatWordSubcategories(word) || "—";

    const synResolved = resolveLangKey(normalizeTrilingualArray(word.synonymes), currentLang);
    if (synResolved.value && synResolved.value.length) {
        const formattedSyns = synResolved.key === "kln"
            ? synResolved.value.map(renderKalonText)
            : synResolved.value;
        document.getElementById("detSynonymes").textContent = formattedSyns.join(", ");
    } else {
        document.getElementById("detSynonymes").textContent = "—";
    }

    const exBox = document.getElementById("detExemples");
    exBox.innerHTML = "";
    const exResolved = resolveLangKey(normalizeTrilingualArray(word.exemples), currentLang);
    if (exResolved.value && exResolved.value.length) {
        exResolved.value.forEach(ex => {
            const li = document.createElement("li");
            li.textContent = exResolved.key === "kln" ? renderKalonText(ex) : ex;
            exBox.appendChild(li);
        });
    } else {
        exBox.textContent = "—";
    }

    const notesResolved = resolveLangKey(normalizeTrilingualText(word.notes), currentLang);
    if (notesResolved.value) {
        document.getElementById("detNotes").textContent = notesResolved.key === "kln"
            ? renderKalonText(notesResolved.value)
            : notesResolved.value;
    } else {
        document.getElementById("detNotes").textContent = "—";
    }

    renderMorphoTables(word);
    populateMorphoSelect(id);
    renderWordFamily(word);
    showView("detail");
}

function renderWordFamily(word) {
    const box = document.getElementById("detFamilyList");
    if (!box) return;
    box.innerHTML = "";
    const root = word.lemme.toLowerCase().slice(0, Math.max(3, word.lemme.length - 3));
    const related = lexique.filter(w => w.id !== word.id && w.lemme.toLowerCase().includes(root));
    if (!related.length) {
        box.textContent = "—";
        return;
    }
    related.slice(0, 12).forEach(rel => {
        const chip = document.createElement("button");
        chip.className = "family-chip";
        chip.textContent = renderKalonText(rel.lemme) + " (" + getDisplayTranslation(rel) + ")";
        chip.addEventListener("click", () => selectWord(rel.id));
        box.appendChild(chip);
    });
}
function buildTable(headers, rowsData) {
    const table = document.createElement("table");
    table.className = "morpho-table";
    const thead = document.createElement("thead");
    const trH = document.createElement("tr");
    headers.forEach(h => {
        const th = document.createElement("th");
        th.textContent = h;
        trH.appendChild(th);
    });
    thead.appendChild(trH);
    const tbody = document.createElement("tbody");
    rowsData.forEach(row => {
        const tr = document.createElement("tr");
        row.forEach((cell, idx) => {
            const td = document.createElement("td");
            const isObj = typeof cell === "object" && cell !== null;
            td.textContent = isObj ? cell.text : cell;
            if (idx > 0) td.classList.add("copyable");
            if (isObj && cell.strikethrough) td.classList.add("strikethrough");
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    return table;
}
function populateMorphoSelect(selectedId) {
    const sel = document.getElementById("morphoWordSelect");
    if (!sel) return;
    const q = toLatin(document.getElementById("morphoWordSearch")?.value || "").toLowerCase();
    const sorted = [...lexique]
        .filter(w => !q || w.lemme.toLowerCase().includes(q) || (w.traductionFr || "").toLowerCase().includes(q) || (w.traductionEn || "").toLowerCase().includes(q))
        .sort((a, b) => compareKalonStrings(a.lemme, b.lemme));

    sel.innerHTML = "";
    sorted.forEach(w => {
        const opt = document.createElement("option");
        opt.value = w.id;
        opt.textContent = renderKalonText(w.lemme) + " — " + getDisplayTranslation(w) + " (" + (w.mainCategory ? t("cat_" + w.mainCategory) : "—") + ")";
        sel.appendChild(opt);
    });

    const targetId = selectedId || currentWordId || (sorted[0] && sorted[0].id);
    if (targetId && sorted.some(w => w.id === targetId)) {
        sel.value = targetId;
        const word = lexique.find(w => w.id === targetId);
        if (word) {
            const info = document.getElementById("morphoHeaderInfo");
            if (info) info.innerHTML = "<strong>" + renderKalonText(word.lemme) + "</strong> • " + getDisplayTranslation(word);
            renderMorphoTables(word);
        }
    }
}
function renderMorphoTables(word) {
    const container = document.getElementById("dynamicTablesContainer");
    if (!container) return;
    container.innerHTML = "";

    const subs = Array.isArray(word.subCategories)
        ? word.subCategories
        : Array.isArray(word.subcategories)
            ? word.subcategories
            : [];

    const isUncountable = subs.includes("indénombrable");
    const isAnimate = subs.includes("animé");
    const isInanimate = subs.includes("inanimé");

    const addLemmaNote = (text) => {
        const note = document.createElement("p");
        note.className = "morpho-note";
        note.textContent = text;
        container.appendChild(note);
    };

    if (word.mainCategory === "Nom commun") {
        if (isAnimate) {
            addLemmaNote("lemme au nominatif masculin singulier");
        } else if (isInanimate) {
            addLemmaNote("lemme au nominatif neutre singulier");
        }

        const rows = NOM_CASES.map(([c, sg, pl]) => {
            const sgForm = formatDeclinedForm(applyOrthography(word.lemme, sg), word);
            const rawPlForm = formatDeclinedForm(applyOrthography(word.lemme, pl), word);
            const plCell = isUncountable
                ? { text: rawPlForm, strikethrough: true }
                : rawPlForm;
            return [t("case_" + c), sgForm, plCell];
        });
        container.appendChild(buildTable(["Cas", t("num_singular"), t("num_plural")], rows));
    } else if (word.mainCategory === "Nom propre") {
        if (isAnimate) {
            addLemmaNote("lemme au nominatif masculin singulier");
        } else if (isInanimate) {
            addLemmaNote("lemme au nominatif neutre singulier");
        }

        const rows = NOM_CASES.map(([c, sg]) => [
            t("case_" + c),
            formatDeclinedForm(applyOrthography(word.lemme, sg), word)
        ]);
        container.appendChild(buildTable(["Cas", t("num_singular")], rows));
    } else if (word.mainCategory === "Particule") {
        // Particule invariable : pas de tableau morphologique
        return;
    } else if (word.mainCategory === "Adjectif") {
        const rowsInan = ADJ_INAN.map(([c, sg, pl]) => [t("case_" + c), formatDeclinedForm(applyOrthography(word.lemme, sg), word), formatDeclinedForm(applyOrthography(word.lemme, pl), word)]);
        container.appendChild(buildTable([t("gender_inanimate"), t("num_singular"), t("num_plural")], rowsInan));
        const animBase = word.lemme.endsWith("ska") ? word.lemme.slice(0, -3) + "skii" : word.lemme + "skii";
        const rowsAnim = ADJ_ANIM.map(([c, sg, pl]) => [t("case_" + c), formatDeclinedForm(applyOrthography(animBase, sg), word), formatDeclinedForm(applyOrthography(animBase, pl), word)]);
        container.appendChild(buildTable([t("gender_animate"), t("num_singular"), t("num_plural")], rowsAnim));
    } else if (word.mainCategory === "Verbe") {
        const grp = word.lemme.endsWith("ëžt") ? 1 : (word.lemme.endsWith("at") ? 2 : null);
        if (!grp) return;
        const rad = grp === 1 ? word.lemme.slice(0, -3) : word.lemme.slice(0, -2);
        const tenses = [[t("tense_present"), PRESENT[grp]], [t("tense_past"), PAST[grp]], [t("tense_future"), FUTURE[grp]]];
        tenses.forEach(([title, sufs]) => {
            const rows = sufs.map((s, i) => [renderKalonText(PERSONS[i]), formatDeclinedForm(applyOrthography(rad, s), word)]);
            container.appendChild(buildTable([title, t("label_form")], rows));
        });
    } else if (word.mainCategory === "Pronom" && PRONOUNS[word.lemme]) {
        const rows = Object.entries(PRONOUNS[word.lemme]).map(([c, f]) => [t("case_" + c), formatDeclinedForm(f, word)]);
        container.appendChild(buildTable(["Cas", t("label_form")], rows));
    } else if (word.mainCategory === "Déterminant" && DETERMINANTS_DEMO[word.lemme]) {
        const rows = Object.entries(DETERMINANTS_DEMO[word.lemme]).map(([c, f]) => [t("case_" + c), formatDeclinedForm(f, word)]);
        container.appendChild(buildTable(["Cas", t("label_form")], rows));
    }
}
function runReverseAnalyzer() {
    const raw = (document.getElementById("analyzerInput")?.value || "").trim();
    const out = document.getElementById("analyzerResults");
    if (!out) return;
    out.innerHTML = "";
    if (!raw) return;

    const target = toLatin(raw).toLowerCase();
    const matches = new Array();

    for (const w of lexique) {
        if (w.lemme.toLowerCase() === target) {
            matches.push({ word: w, label: t("cat_" + w.mainCategory) + " — Lemme" });
        }
        if (w.mainCategory === "Nom") {
            NOM_CASES.forEach(([c, sg, pl]) => {
                if (applyOrthography(w.lemme, sg).toLowerCase() === target) {
                    matches.push({ word: w, label: t("cat_Nom") + " • " + t("case_" + c) + " (" + t("num_singular") + ")" });
                }
                if (applyOrthography(w.lemme, pl).toLowerCase() === target) {
                    matches.push({ word: w, label: t("cat_Nom") + " • " + t("case_" + c) + " (" + t("num_plural") + ")" });
                }
            });
        }
        if (w.mainCategory === "Verbe") {
            const grp = w.lemme.endsWith("ëžt") ? 1 : (w.lemme.endsWith("at") ? 2 : null);
            if (grp) {
                const rad = grp === 1 ? w.lemme.slice(0, -3) : w.lemme.slice(0, -2);
                const tenses = [[PRESENT[grp], "tense_present"], [PAST[grp], "tense_past"], [FUTURE[grp], "tense_future"]];
                tenses.forEach(([sufs, tk]) => {
                    sufs.forEach((s, idx) => {
                        if (applyOrthography(rad, s).toLowerCase() === target) {
                            matches.push({ word: w, label: t("cat_Verbe") + " • " + t(tk) + " (" + PERSONS[idx] + ")" });
                        }
                    });
                });
            }
        }
        if (w.mainCategory === "Adjectif") {
            ADJ_INAN.forEach(([c, sg, pl]) => {
                if (applyOrthography(w.lemme, sg).toLowerCase() === target) {
                    matches.push({ word: w, label: t("cat_Adjectif") + " • " + t("case_" + c) + " (" + t("num_singular") + ")" });
                }
                if (applyOrthography(w.lemme, pl).toLowerCase() === target) {
                    matches.push({ word: w, label: t("cat_Adjectif") + " • " + t("case_" + c) + " (" + t("num_plural") + ")" });
                }
            });
        }
    }

    if (!matches.length) {
        const empty = document.createElement("div");
        empty.className = "info-card";
        empty.textContent = t("no_results");
        out.appendChild(empty);
        return;
    }

    matches.forEach(m => {
        const card = document.createElement("div");
        card.className = "info-card";
        card.style.cursor = "pointer";
        const title = document.createElement("strong");
        title.textContent = renderKalonText(m.word.lemme) + " (" + getDisplayTranslation(m.word) + ")";
        const sub = document.createElement("div");
        sub.style.color = "var(--text-muted)";
        sub.textContent = m.label;
        card.append(title, sub);
        card.addEventListener("click", () => {
            switchTab("lexicon");
            selectWord(m.word.id);
        });
        out.appendChild(card);
    });
}
function renderGrammar() {
    const list = document.getElementById("grammarList");
    if (!list) return;
    list.innerHTML = "";
    grammarSections.forEach(sec => {
        const card = document.createElement("div");
        card.className = "grammar-card";
        const head = document.createElement("div");
        head.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem";
        const h3 = document.createElement("h3");
        h3.textContent = renderKalonText(sec.title);
        const btns = document.createElement("div");
        const editB = document.createElement("button");
        editB.className = "mini-btn";
        editB.textContent = "🖋";
        editB.addEventListener("click", () => {
            document.getElementById("grammarEditId").value = sec.id;
            document.getElementById("grammarTitleInput").value = sec.title;
            document.getElementById("grammarContentInput").value = sec.content;
            document.getElementById("grammarEditorBox").classList.remove("hidden");
        });
        const delB = document.createElement("button");
        delB.className = "mini-btn";
        delB.textContent = "❌";
        delB.addEventListener("click", () => {
            if (confirm("Supprimer cette section ?")) {
                grammarSections = grammarSections.filter(g => g.id !== sec.id);
                saveGrammar();
                renderGrammar();
            }
        });
        btns.append(editB, delB);
        head.append(h3, btns);
        const body = document.createElement("p");
        body.style.whiteSpace = "pre-wrap";
        body.textContent = renderKalonText(sec.content);
        card.append(head, body);
        list.appendChild(card);
    });
}

function getNameGroupLetter(kalonName) {
    const firstChar = String(kalonName || "").trim().charAt(0).toUpperCase();
    const map = {
        "Ë": "E",
        "Ø": "O",
        "Ü": "U",
        "Š": "S",
        "Ž": "Z",
        "Á": "A",
        "É": "E",
        "Í": "I",
        "Ó": "O",
        "Ú": "U"
    };
    const normalized = map[firstChar] || firstChar;
    return /^[A-Z]$/.test(normalized) ? normalized : "#";
}

function createNameCard(n) {
    const card = document.createElement("div");
    card.className = "name-card";

    const top = document.createElement("div");
    top.style.cssText = "display:flex;justify-content:space-between;align-items:center";

    const kName = document.createElement("strong");
    kName.style.cssText = "color:var(--primary);font-size:1.1rem";
    kName.textContent = renderKalonText(n.kalon);

    const right = document.createElement("span");
    right.style.cssText = "display:inline-flex;align-items:center;gap:0.4rem";
    right.textContent = (n.gender || "") + " ";

    const del = document.createElement("button");
    del.className = "mini-btn";
    del.textContent = "❌";
    del.addEventListener("click", (e) => {
        e.stopPropagation();
        prenoms = prenoms.filter(item => item.id !== n.id);
        saveNames();
        renderNames();
    });

    right.appendChild(del);
    top.append(kName, right);

    const eq = document.createElement("p");
    eq.textContent = "🇫🇷 " + (n.fr || "—") + " | 🇬🇧 " + (n.en || "—");
    card.append(top, eq);

    if (n.origin) {
        const orig = document.createElement("p");
        orig.style.cssText = "font-size:0.85rem;color:var(--text-muted);margin-top:4px";
        orig.textContent = renderKalonText(n.origin);
        card.appendChild(orig);
    }

    return card;
}

function renderNames() {
    const grid = document.getElementById("namesGrid");
    if (!grid) return;

    const rawInput = document.getElementById("nameSearchInput")?.value || "";
    const q = toLatin(rawInput).trim().toLowerCase();
    const isSearching = q.length > 0;

    grid.innerHTML = "";

    const filtered = prenoms
        .filter(n =>
            !q ||
            (n.kalon || "").toLowerCase().includes(q) ||
            toLatin(n.kalon || "").toLowerCase().includes(q) ||
            (n.fr || "").toLowerCase().includes(q) ||
            (n.en || "").toLowerCase().includes(q)
        )
        .sort((a, b) => compareKalonStrings(a.kalon, b.kalon));

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.style.cssText = "color:var(--text-muted);text-align:center;padding:1rem";
        empty.textContent = "Aucun prénom trouvé.";
        grid.appendChild(empty);
        return;
    }

    const groups = new Map();
    filtered.forEach(n => {
        const letter = getNameGroupLetter(n.kalon);
        if (!groups.has(letter)) {
            groups.set(letter, []);
        }
        groups.get(letter).push(n);
    });

    groups.forEach((items, letter) => {
        const section = document.createElement("div");
        section.className = "alpha-section";

        // Ouvert automatiquement lors d'une recherche active, replié par défaut sinon
        const shouldOpen = isSearching;
        if (shouldOpen) {
            section.classList.add("is-open");
        }

        const headerBtn = document.createElement("button");
        headerBtn.type = "button";
        headerBtn.className = "alpha-section-header";
        headerBtn.setAttribute("aria-expanded", String(shouldOpen));

        const titleSpan = document.createElement("span");
        titleSpan.textContent = `${letter} (${items.length})`;

        const arrowSpan = document.createElement("span");
        arrowSpan.className = "alpha-arrow";
        arrowSpan.textContent = shouldOpen ? "▾" : "▸";

        headerBtn.append(titleSpan, arrowSpan);

        const body = document.createElement("div");
        body.className = "alpha-section-body";

        items.forEach(n => {
            body.appendChild(createNameCard(n));
        });

        headerBtn.addEventListener("click", () => {
            const isOpen = section.classList.toggle("is-open");
            headerBtn.setAttribute("aria-expanded", String(isOpen));
            arrowSpan.textContent = isOpen ? "▾" : "▸";
        });

        section.append(headerBtn, body);
        grid.appendChild(section);
    });
}
function renderStats() {
    const dash = document.getElementById("statsDashboard");
    if (!dash) return;
    dash.innerHTML = "";
    const byCat = { Total: lexique.length };
    lexique.forEach(w => {
        const key = w.mainCategory ? t("cat_" + w.mainCategory) : "Autre";
        byCat[key] = (byCat[key] || 0) + 1;
    });
    Object.entries(byCat).forEach(([label, count]) => {
        const card = document.createElement("div");
        card.className = "stat-card";
        const sp = document.createElement("span");
        sp.className = "label";
        sp.textContent = label;
        const p = document.createElement("p");
        p.className = "value-strong";
        p.textContent = count;
        card.append(sp, p);
        dash.appendChild(card);
    });
}

function startQuiz() {
    const box = document.getElementById("quizContainer");
    if (!box || lexique.length < 4) {
        alert("Ajoutez au moins 4 mots dans le lexique pour lancer le quiz !");
        return;
    }
    box.classList.remove("hidden");
    box.innerHTML = "";
    const shuffled = [...lexique].sort(() => Math.random() - 0.5);
    const question = shuffled[0];
    const choices = shuffled.slice(0, 4).sort(() => Math.random() - 0.5);
    const h3 = document.createElement("h3");
    h3.textContent = renderKalonText(question.lemme);
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:0.5rem;margin-top:0.75rem";
    choices.forEach(c => {
        const btn = document.createElement("button");
        btn.className = "secondary-btn";
        btn.textContent = getDisplayTranslation(c);
        btn.addEventListener("click", () => {
            if (c.id === question.id) {
                btn.style.background = "#10b981";
                btn.style.color = "#fff";
                setTimeout(startQuiz, 600);
            } else {
                btn.style.background = "#ef4444";
                btn.style.color = "#fff";
            }
        });
        wrap.appendChild(btn);
    });
    box.append(h3, wrap);
}

function switchTab(tabName) {
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "tab-" + tabName));
}

function showView(viewName) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const targetView = document.getElementById(viewName + "View");
    if (targetView) {
        targetView.classList.add("active");
    }

    const lexiconTab = document.getElementById("tab-lexicon");
    if (lexiconTab) {
        lexiconTab.classList.toggle("viewing-detail", viewName === "detail");
        lexiconTab.classList.toggle("editing-form", viewName === "form");
    }

    if (viewName === "detail" || viewName === "form") {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function setupNavigation() {
    document.querySelectorAll(".nav-tab").forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
}

function populateCategorySelects() {
    const filterCat = document.getElementById("filterCategory");
    const mainCat = document.getElementById("mainCategory");
    if (filterCat) {
        const cur = filterCat.value;
        filterCat.innerHTML = "";
        const opt0 = document.createElement("option");
        opt0.value = "";
        opt0.textContent = t("filter_all_categories");
        filterCat.appendChild(opt0);
        Object.keys(categories).forEach(c => {
            const o = document.createElement("option");
            o.value = c;
            o.textContent = t("cat_" + c);
            filterCat.appendChild(o);
        });
        filterCat.value = cur;
    }
    if (mainCat) {
        const cur = mainCat.value;
        mainCat.innerHTML = "";
        const opt0 = document.createElement("option");
        opt0.value = "";
        opt0.textContent = "—";
        mainCat.appendChild(opt0);
        Object.keys(categories).forEach(c => {
            const o = document.createElement("option");
            o.value = c;
            o.textContent = t("cat_" + c);
            mainCat.appendChild(o);
        });
        mainCat.value = cur;
    }
}

function setupDiacriticBars() {
    document.querySelectorAll(".diacritic-bar").forEach(bar => {
        const target = document.getElementById(bar.dataset.target);
        if (!target) return;
        bar.querySelectorAll("button").forEach(btn => {
            btn.addEventListener("click", () => {
                const start = target.selectionStart || target.value.length;
                const end = target.selectionEnd || target.value.length;
                target.value = target.value.slice(0, start) + btn.dataset.char + target.value.slice(end);
                target.focus();
                target.dispatchEvent(new Event("input"));
            });
        });
    });
}

function resetNameEditor() {
    const editId = document.getElementById("nameEditId");
    const kalonInput = document.getElementById("nameKalonInput");
    const genderInput = document.getElementById("nameGenderInput");
    const frInput = document.getElementById("nameFrInput");
    const enInput = document.getElementById("nameEnInput");
    const originInput = document.getElementById("nameOriginInput");

    if (editId) editId.value = "";
    if (kalonInput) kalonInput.value = "";
    if (genderInput) genderInput.value = "M";
    if (frInput) frInput.value = "";
    if (enInput) enInput.value = "";
    if (originInput) originInput.value = "";
}

function setupUIControls() {
    document.getElementById("btnGoMorpho")?.addEventListener("click", () => {
        populateMorphoSelect(currentWordId);
        switchTab("morphology");
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.getElementById("morphoWordSearch")?.addEventListener("input", () => populateMorphoSelect());
    document.getElementById("morphoWordSelect")?.addEventListener("change", (e) => populateMorphoSelect(e.target.value));

    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            currentLang = btn.dataset.lang;
            localStorage.setItem(STORAGE_KEYS.LANG, currentLang);
            applyTranslations();
            populateMorphoSelect(currentWordId);
        });
    });
    document.getElementById("toggleScriptBtn")?.addEventListener("click", () => {
        currentScript = currentScript === "latin" ? "cyrillic" : "latin";
        localStorage.setItem(STORAGE_KEYS.SCRIPT, currentScript);
        applyTranslations();
    });
    document.getElementById("toggleThemeBtn")?.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(STORAGE_KEYS.THEME, next);
    });
    document.getElementById("toggleSidebarBtn")?.addEventListener("click", () => {
        document.querySelector(".sidebar")?.classList.toggle("visible");
    });
    document.getElementById("searchInput")?.addEventListener("input", () => renderWordList(getFilteredWords()));
    document.getElementById("filterCategory")?.addEventListener("change", (e) => {
        const filterSub = document.getElementById("filterSubCategory");
        const subs = categories[e.target.value] || new Array();
        filterSub.innerHTML = "";
        const opt0 = document.createElement("option");
        opt0.value = "";
        opt0.textContent = t("filter_all_subcategories");
        filterSub.appendChild(opt0);
        subs.forEach(s => {
            const o = document.createElement("option");
            o.value = s;
            o.textContent = s;
            filterSub.appendChild(o);
        });
        renderWordList(getFilteredWords());
    });
    document.getElementById("filterSubCategory")?.addEventListener("change", () => renderWordList(getFilteredWords()));
    document.getElementById("mainCategory")?.addEventListener("change", (e) => {
        const container = document.getElementById("subCategoriesContainer");
        const subs = categories[e.target.value] || new Array();
        container.innerHTML = "";
        subs.forEach(s => {
            const div = document.createElement("div");
            div.className = "subcat-item";
            const lbl = document.createElement("label");
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.name = "subCategories";
            cb.value = s;
            lbl.append(cb, " " + s);
            div.appendChild(lbl);
            container.appendChild(div);
        });
    });

    document.getElementById("btnNewWord")?.addEventListener("click", () => {
        document.getElementById("wordForm").reset();
        document.getElementById("formId").value = "";
        document.getElementById("subCategoriesContainer").innerHTML = "";
        [
            "formSynonymesFr", "formSynonymesEn", "formSynonymesKln",
            "formExemplesFr", "formExemplesEn", "formExemplesKln",
            "formNotesFr", "formNotesEn", "formNotesKln"
        ].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = "";
        });
        showView("form");
        const formView = document.getElementById("formView");
        if (formView) {
            formView.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    });

    document.getElementById("saveBtn")?.addEventListener("click", () => {
        const lemme = document.getElementById("formLemme").value.trim();
        const tradFr = document.getElementById("formTradFr").value.trim();
        if (!lemme || !tradFr) return alert("Lemme et traduction française obligatoires.");
        const id = document.getElementById("formId").value || Date.now().toString();

        const entry = normalizeWord({
            id,
            lemme,
            traductionFr: tradFr,
            traductionEn: document.getElementById("formTradEn").value.trim(),
            mainCategory: document.getElementById("mainCategory").value,
            subCategories: Array.from(document.querySelectorAll("input[name='subCategories']:checked")).map(cb => cb.value),
            synonymes: {
                fr: (document.getElementById("formSynonymesFr")?.value || "").split(",").map(s => s.trim()).filter(Boolean),
                en: (document.getElementById("formSynonymesEn")?.value || "").split(",").map(s => s.trim()).filter(Boolean),
                kln: (document.getElementById("formSynonymesKln")?.value || "").split(",").map(s => s.trim()).filter(Boolean)
            },
            exemples: {
                fr: (document.getElementById("formExemplesFr")?.value || "").split("\n").map(s => s.trim()).filter(Boolean),
                en: (document.getElementById("formExemplesEn")?.value || "").split("\n").map(s => s.trim()).filter(Boolean),
                kln: (document.getElementById("formExemplesKln")?.value || "").split("\n").map(s => s.trim()).filter(Boolean)
            },
            notes: {
                fr: (document.getElementById("formNotesFr")?.value || "").trim(),
                en: (document.getElementById("formNotesEn")?.value || "").trim(),
                kln: (document.getElementById("formNotesKln")?.value || "").trim()
            }
        });

        const idx = lexique.findIndex(w => w.id === id);
        if (idx !== -1) lexique[idx] = entry;
        else lexique.push(entry);
        saveLexicon();
        renderWordList(getFilteredWords());
        selectWord(id);
    });

    document.getElementById("cancelBtn")?.addEventListener("click", () => showView("welcome"));
    document.getElementById("btnBackHome")?.addEventListener("click", () => showView("welcome"));

    document.getElementById("btnEdit")?.addEventListener("click", () => {
        const w = lexique.find(item => item.id === currentWordId);
        if (!w) return;
        const syns = normalizeTrilingualArray(w.synonymes);
        const exs = normalizeTrilingualArray(w.exemples);
        const nts = normalizeTrilingualText(w.notes);

        document.getElementById("formId").value = w.id;
        document.getElementById("formLemme").value = w.lemme;
        document.getElementById("formTradFr").value = w.traductionFr;
        document.getElementById("formTradEn").value = w.traductionEn;

        if (document.getElementById("formSynonymesFr")) document.getElementById("formSynonymesFr").value = syns.fr.join(", ");
        if (document.getElementById("formSynonymesEn")) document.getElementById("formSynonymesEn").value = syns.en.join(", ");
        if (document.getElementById("formSynonymesKln")) document.getElementById("formSynonymesKln").value = syns.kln.join(", ");

        if (document.getElementById("formExemplesFr")) document.getElementById("formExemplesFr").value = exs.fr.join("\n");
        if (document.getElementById("formExemplesEn")) document.getElementById("formExemplesEn").value = exs.en.join("\n");
        if (document.getElementById("formExemplesKln")) document.getElementById("formExemplesKln").value = exs.kln.join("\n");

        if (document.getElementById("formNotesFr")) document.getElementById("formNotesFr").value = nts.fr;
        if (document.getElementById("formNotesEn")) document.getElementById("formNotesEn").value = nts.en;
        if (document.getElementById("formNotesKln")) document.getElementById("formNotesKln").value = nts.kln;

        const catSel = document.getElementById("mainCategory");
        catSel.value = w.mainCategory;
        catSel.dispatchEvent(new Event("change"));
        document.querySelectorAll("input[name='subCategories']").forEach(cb => {
            cb.checked = w.subCategories.includes(cb.value);
        });
        showView("form");
    });

    document.getElementById("btnDelete")?.addEventListener("click", () => {
        if (!currentWordId || !confirm("Supprimer ce mot ?")) return;
        lexique = lexique.filter(w => w.id !== currentWordId);
        saveLexicon();
        renderWordList(getFilteredWords());
        showView("welcome");
    });

    document.getElementById("btnOpenAll")?.addEventListener("click", () => document.querySelectorAll(".alpha-section").forEach(s => s.classList.add("open")));
    document.getElementById("btnCloseAll")?.addEventListener("click", () => document.querySelectorAll(".alpha-section").forEach(s => s.classList.remove("open")));
    document.getElementById("btnScrollTop")?.addEventListener("click", () => document.querySelector(".word-list-container")?.scrollTo({ top: 0, behavior: "smooth" }));

    document.getElementById("btnExport")?.addEventListener("click", () => {
        const payload = { version: 2, exportedAt: new Date().toISOString(), lexique, grammarSections, prenoms };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "kalonlexp_backup_" + new Date().toISOString().slice(0, 10) + ".json";
        a.click();
    });

    document.getElementById("btnImport")?.addEventListener("click", () => document.getElementById("importFileInput").click());
    document.getElementById("importFileInput")?.addEventListener("change", (e) => {
        const file = e.target.files.item(0);
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const parsed = JSON.parse(ev.target.result);
                const incomingWords = Array.isArray(parsed) ? parsed : (parsed.lexique || new Array());
                let added = 0;
                incomingWords.map(normalizeWord).forEach(nw => {
                    const exists = lexique.some(w => w.lemme.toLowerCase() === nw.lemme.toLowerCase() && w.mainCategory === nw.mainCategory);
                    if (!exists) { lexique.push(nw); added++; }
                });
                if (parsed.grammarSections) { grammarSections = parsed.grammarSections; saveGrammar(); renderGrammar(); }
                if (parsed.prenoms) { prenoms = parsed.prenoms; saveNames(); renderNames(); }
                saveLexicon();
                renderWordList(getFilteredWords());
                alert("Import réussi : " + added + " nouveaux mots ajoutés !");
            } catch {
                alert("Fichier JSON invalide.");
            }
        };
        reader.readAsText(file);
    });

    document.getElementById("btnRunAnalyzer")?.addEventListener("click", runReverseAnalyzer);
    document.getElementById("btnAddGrammar")?.addEventListener("click", () => {
        document.getElementById("grammarEditId").value = "";
        document.getElementById("grammarTitleInput").value = "";
        document.getElementById("grammarContentInput").value = "";
        document.getElementById("grammarEditorBox").classList.remove("hidden");
    });
    document.getElementById("btnCancelGrammar")?.addEventListener("click", () => document.getElementById("grammarEditorBox").classList.add("hidden"));
    document.getElementById("btnSaveGrammar")?.addEventListener("click", () => {
        const title = document.getElementById("grammarTitleInput").value.trim();
        const content = document.getElementById("grammarContentInput").value.trim();
        if (!title) return;
        const id = document.getElementById("grammarEditId").value || Date.now().toString();
        const idx = grammarSections.findIndex(g => g.id === id);
        if (idx !== -1) grammarSections.splice(idx, 1, { id, title, content });
        else grammarSections.push({ id, title, content });
        saveGrammar();
        renderGrammar();
        document.getElementById("grammarEditorBox").classList.add("hidden");
    });

    document.getElementById("btnAddName")?.addEventListener("click", () => {
        resetNameEditor();
        document.getElementById("nameEditorBox").classList.remove("hidden");
    });
    document.getElementById("btnCancelName")?.addEventListener("click", () => {
        resetNameEditor();
        document.getElementById("nameEditorBox").classList.add("hidden");
    });
    document.getElementById("btnSaveName")?.addEventListener("click", () => {
        const kalon = document.getElementById("nameKalonInput").value.trim();
        if (!kalon) return;
        prenoms.push({
            id: Date.now().toString(),
            kalon,
            gender: document.getElementById("nameGenderInput").value,
            fr: document.getElementById("nameFrInput").value.trim(),
            en: document.getElementById("nameEnInput").value.trim(),
            origin: document.getElementById("nameOriginInput").value.trim()
        });
        saveNames();
        renderNames();
        resetNameEditor();
        document.getElementById("nameEditorBox").classList.add("hidden");
    });

    document.getElementById("nameSearchInput")?.addEventListener("input", renderNames);
    document.getElementById("btnStartQuiz")?.addEventListener("click", startQuiz);
    document.addEventListener("click", (e) => {
        if (e.target.classList.contains("copyable")) {
            navigator.clipboard.writeText(e.target.textContent.trim());
            const b = document.createElement("div");
            b.className = "copyBubble";
            b.textContent = t("copied_feedback");
            e.target.appendChild(b);
            setTimeout(() => b.remove(), 700);
        }
    });
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

