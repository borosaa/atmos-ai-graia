import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Language } from "./atmos";
import { localStore } from "./storage";

const en = {
  brand: { tagline: "Your day, intelligently planned." },
  header: {
    preferences: "Preferences",
    language: "Language",
    english: "English",
    croatian: "Croatian",
    switchLight: "Switch to light mode",
    switchDark: "Switch to dark mode",
  },
  welcome: {
    badge: "Weather, with a little more imagination",
    titleStart: "Good days start with a little ",
    titleAccent: "foresight.",
    description:
      "Choose a city and discover what to wear, when to go out, and one small way to make the day less ordinary.",
    try: "Try",
    footer: "Real forecasts from OpenWeatherMap. Personal insights from Groq. No account needed.",
    featuresAria: "Atmos AI features",
    cardKicker: "A day, thoughtfully arranged",
    cardTitleLine1: "Don't just check the weather.",
    cardTitleLine2: "Make the most of it.",
    madeTitle: "Made for your day",
    madeDescription: "Outfit, timing and practical ideas shaped around you.",
    questTitle: "One daily side quest",
    questDescription: "A small adventure invited by the forecast.",
    localPrivate: "Local. Private. Yours.",
  },
  city: {
    label: "Search for a city",
    placeholder: "Search any city…",
    keyHint: "city",
    listLabel: "Matching cities",
    unavailable: "City search is temporarily unavailable.",
    notFound: "We couldn't find that location. Try another city or spelling.",
  },
  preferences: {
    title: "Make Atmos yours",
    description: "These choices shape your recommendations. They stay in this browser.",
    lifestyle: "Lifestyle profile",
    temperature: "How does temperature feel to you?",
    cold: "I get cold easily",
    neutral: "Neutral",
    hot: "I get hot easily",
    interestsTitle: "A few things you enjoy",
    interestsDescription: "Optional. Choose as many as you like.",
    reset: "Reset to defaults",
    save: "Save preferences",
  },
  dashboard: {
    controlsAria: "Forecast controls",
    dateLabel: "Forecast date",
    partial: "partial",
    interestsSelected: "{count} interests selected",
    refresh: "Refresh",
    localForecast: "Destination-local forecast",
    refreshFailed:
      "Refresh failed. Showing the last available forecast fetched at {time}; it may be stale. {error}",
    outfitUnavailable: "Outfit recommendations will return with the AI service.",
    plannerUnavailable:
      "Your forecast and chart remain available while the planner is unavailable.",
    poweredBy: "Powered by OpenWeatherMap",
    personalizedBy: "Personalized by {provider}",
    providerGroq: "Groq AI",
    providerOpenai: "OpenAI (fallback)",
    fetched: "Fetched {time}",
    disclaimer:
      "AI suggestions are practical ideas, not safety advice. Check official local warnings when conditions are hazardous.",
    setup:
      "Setup needed: add your OpenWeatherMap API key to load real weather. No forecast is shown until then.",
    weatherError: "The forecast couldn't be loaded. Please try again.",
    recommendationsError:
      "Your forecast is ready. Personalized insights are temporarily unavailable.",
    chooseCity: "Choose a city first.",
    chooseCityDate: "Choose a city and date first.",
    replaceConfirm:
      "Replace your accepted quest? The original accepted quest will be removed only if a new one is ready. Completed history is never changed.",
  },
  weather: {
    loading: "Loading forecast",
    feelsLike: "Feels like {temperature}°",
    highLow: "H {max}° / L {min}°",
    sampleAt: "Forecast sample at {time} local time",
    highsLows: "highs and lows use available samples only",
    humidity: "Humidity",
    wind: "Wind",
    rainChance: "Rain chance",
    pressure: "Pressure",
    cloudCover: "Cloud cover",
    direction: "Direction",
  },
  score: {
    kicker: "Outdoor suitability",
    title: "How inviting is the outdoors?",
    infoTitle:
      "A personalized comfort indicator calculated from forecast conditions and your preferences. It is not an official weather or safety rating.",
    infoAria: "About this score",
    ariaValue: "Outdoor suitability {score} out of 100",
    outOf: "out of 100",
    bestWindow: "Best available window",
    factorsTitle: "What shapes this score?",
    basedOn:
      "Based on available {times} samples. Comfort indicator, not an official safety rating.",
  },
  forecast: {
    kicker: "Available forecast days",
    title: "A little foresight goes a long way.",
    rolling: "Rolling three-hour forecast",
    rain: "Rain {value}",
    partial: "Partial",
    partialTitle: "This local day has fewer than eight available samples",
  },
  chart: {
    kicker: "Three-hour detail",
    title: "Watch the day change.",
    aria: "Chart measurement",
    temperature: "Temperature",
    feelsLike: "Feels like",
    rain: "Rain chance",
    wind: "Wind",
    localTime: "{time} local time",
    description:
      "Forecast data is available in three-hour intervals. Lines connect samples; they do not add hourly predictions.",
    dashed: " Dashed line: feels-like temperature.",
    tableSummary: "Chart data table",
    row: "{time}: temperature {temperature} Celsius, feels like {feelsLike}, rain probability {rain} percent, wind {wind} kilometers per hour.",
    notReported: "not reported",
  },
  insights: {
    briefingKicker: "AI daily briefing",
    tailored: "Tailored to your {profile} profile",
    briefingTitle: "Your day, at a glance",
    outfitKicker: "Outfit of the day",
    outfitTitle: "Dress for the day ahead.",
    upperBody: "Upper body",
    lowerBody: "Lower body",
    outerwear: "Outerwear",
    footwear: "Footwear",
    accessories: "Accessories",
    alsoPacking: "Also worth packing",
    whyOutfit: "Why this outfit?",
    plannerKicker: "Smart day planner",
    plannerTitle: "Find the right moment.",
    bestOutdoor: "Best outdoor window",
    packingKicker: "Smart packing",
    packingTitle: "A few things before you go.",
    noPacking:
      "Nothing special indicated by the available forecast. Your usual essentials should be enough.",
    packed: "{packed} of {total} packed",
    reset: "Reset checklist",
    precautionsKicker: "Weather precautions",
    precautionsTitle: "Good to know before you go.",
    noPrecautions: "No unusual weather preparations are indicated by the available forecast.",
    precautionsNote:
      "Practical app-generated precautions, not official meteorological warnings. Consult local official alerts for hazardous conditions.",
    loading: "Preparing your personalized day…",
    errorTitle: "Personalized insights are taking a moment.",
    retry: "Retry recommendations",
  },
  quest: {
    kicker: "Your daily side quest",
    subtitle: "Make today a little less ordinary.",
    loading: "Finding a little adventure for you…",
    complete: "Adventure complete",
    whyFits: "Why it fits today",
    weatherAdvisory:
      "The updated forecast looks less suitable for this outdoor quest. Use Surprise Me to replace it with a better fit.",
    markCompleted: "Mark as completed",
    availableSelected: "Available on the selected day",
    dayPassed: "Completion day has passed",
    accept: "Accept quest",
    completedMessage: "Today was a little less ordinary.",
    surprise: "Surprise Me",
    noQuest: "Your personalized side quest will appear with the AI recommendations.",
  },
  history: {
    kicker: "Quest history & achievements",
    title: "Small adventures. Good memories.",
    view: "View history",
    currentStreak: "Current streak",
    longestStreak: "Longest streak",
    completed: "Completed quests",
    empty: "Your story starts with one small adventure.",
    dialogTitle: "Your side quest story",
    dialogDescription:
      "Completed adventures are saved only in this browser. Streaks count distinct quest dates.",
    mostRecent: "Most recent: {title} · {date}",
    noCompleted: "No completed quests yet. Your first small adventure is waiting.",
    clearConfirm: "Clear all completed quest history and achievements on this browser?",
    clear: "Clear quest history",
  },
  labels: {
    profiles: {
      everyday: {
        title: "Everyday Explorer",
        description: "Practical plans and small discoveries",
      },
      athlete: { title: "Athlete", description: "Training, movement and recovery" },
      traveler: { title: "Traveler", description: "Sightseeing and flexible exploring" },
      professional: {
        title: "Professional",
        description: "Commutes, office layers and lunch breaks",
      },
      creative: { title: "Cozy & Creative", description: "Making, noticing and slowing down" },
    },
    interests: {
      fitness: "Fitness",
      nature: "Nature",
      photography: "Photography",
      creativity: "Creativity",
      food: "Food & coffee",
      reading: "Reading",
      music: "Music",
      mindfulness: "Mindfulness",
      social: "Social activities",
      exploring: "Exploring new places",
      cooking: "Cooking",
      learning: "Learning new things",
    },
    environment: { indoor: "Indoor", outdoor: "Outdoor" },
    period: { morning: "Morning", midday: "Midday", afternoon: "Afternoon", evening: "Evening" },
    cost: { free: "Free", low: "Low cost", moderate: "Moderate cost" },
    category: {
      adventure: "Adventure",
      exploration: "Exploration",
      creativity: "Creativity",
      mindfulness: "Mindfulness",
      social: "Social",
      wellness: "Wellness",
      cozy: "Cozy",
      discovery: "Discovery",
      learning: "Learning",
      food: "Food",
    },
    achievements: {
      first: { title: "First Adventure", description: "Complete your first side quest" },
      three: {
        title: "Three-Day Explorer",
        description: "Complete quests on three consecutive days",
      },
      week: {
        title: "One Week of Wonder",
        description: "Complete quests on seven consecutive days",
      },
      month: {
        title: "Thirty Days Less Ordinary",
        description: "Complete quests on thirty consecutive days",
      },
    },
  },
  root: {
    notFoundTitle: "Page not found",
    notFoundDescription: "The page you're looking for doesn't exist or has been moved.",
    goHome: "Go home",
    errorTitle: "This page didn't load",
    errorDescription: "Something went wrong on our end. You can try refreshing or head back home.",
    tryAgain: "Try again",
  },
};

export type Translations = typeof en;

const hr: Translations = {
  brand: { tagline: "Tvoj dan, pametno isplaniran." },
  header: {
    preferences: "Postavke",
    language: "Jezik",
    english: "Engleski",
    croatian: "Hrvatski",
    switchLight: "Prebaci na svijetli način",
    switchDark: "Prebaci na tamni način",
  },
  welcome: {
    badge: "Vrijeme, uz malo više mašte",
    titleStart: "Dobri dani počinju s malo ",
    titleAccent: "pripreme.",
    description:
      "Odaberi grad i otkrij što odjenuti, kada izaći van i kako jednim malim pothvatom učiniti dan manje običnim.",
    try: "Isprobaj",
    footer: "Stvarne prognoze OpenWeatherMapa. Osobne preporuke Groq AI-ja. Prijava nije potrebna.",
    featuresAria: "Značajke Atmos AI-ja",
    cardKicker: "Dan, promišljeno složen",
    cardTitleLine1: "Nemoj samo provjeriti vremensku prognozu.",
    cardTitleLine2: "Iskoristi je najbolje što možeš.",
    madeTitle: "Prilagođeno tvom danu",
    madeDescription: "Odjeća, vrijeme i praktične ideje oblikovane prema tebi.",
    questTitle: "Jedan dnevni side quest",
    questDescription: "Mala avantura nadahnuta vremenskom prognozom.",
    localPrivate: "Lokalno. Privatno. Tvoje.",
  },
  city: {
    label: "Pretraži grad",
    placeholder: "Pretraži bilo koji grad…",
    keyHint: "grad",
    listLabel: "Pronađeni gradovi",
    unavailable: "Pretraga gradova privremeno nije dostupna.",
    notFound: "Lokacija nije pronađena. Pokušaj s drugim gradom ili pravopisom.",
  },
  preferences: {
    title: "Prilagodi Atmos sebi",
    description: "Ovi odabiri oblikuju tvoje preporuke. Ostaju samo u ovom pregledniku.",
    lifestyle: "Životni profil",
    temperature: "Kako doživljavaš temperaturu?",
    cold: "Lako mi bude hladno",
    neutral: "Neutralno",
    hot: "Lako mi bude vruće",
    interestsTitle: "Nekoliko stvari koje voliš",
    interestsDescription: "Neobavezno. Odaberi koliko god želiš.",
    reset: "Vrati zadano",
    save: "Spremi postavke",
  },
  dashboard: {
    controlsAria: "Kontrole prognoze",
    dateLabel: "Datum prognoze",
    partial: "djelomično",
    interestsSelected: "Odabrano interesa: {count}",
    refresh: "Osvježi",
    localForecast: "Prognoza prema lokalnom vremenu odredišta",
    refreshFailed:
      "Osvježavanje nije uspjelo. Prikazana je posljednja dostupna prognoza dohvaćena u {time}; podaci mogu biti zastarjeli. {error}",
    outfitUnavailable: "Preporuke odjeće ponovno će biti dostupne kada se AI servis vrati.",
    plannerUnavailable: "Prognoza i grafikon ostaju dostupni dok planer nije dostupan.",
    poweredBy: "Podaci: OpenWeatherMap",
    personalizedBy: "Personalizacija: {provider}",
    providerGroq: "Groq AI",
    providerOpenai: "OpenAI (rezerva)",
    fetched: "Dohvaćeno u {time}",
    disclaimer:
      "AI prijedlozi su praktične ideje, ne sigurnosni savjeti. Kod opasnih uvjeta provjeri službena lokalna upozorenja.",
    setup:
      "Potrebno je postavljanje: dodaj OpenWeatherMap API ključ za stvarnu prognozu. Do tada prognoza nije prikazana.",
    weatherError: "Prognozu nije moguće učitati. Pokušaj ponovno.",
    recommendationsError:
      "Prognoza je spremna. Personalizirane preporuke privremeno nisu dostupne.",
    chooseCity: "Najprije odaberi grad.",
    chooseCityDate: "Najprije odaberi grad i datum.",
    replaceConfirm:
      "Želiš li zamijeniti prihvaćeni quest? Izvorni quest bit će uklonjen samo ako novi bude spreman. Dovršena povijest ostaje nepromijenjena.",
  },
  weather: {
    loading: "Učitavanje prognoze",
    feelsLike: "Osjet: {temperature}°",
    highLow: "Maks. {max}° / min. {min}°",
    sampleAt: "Uzorak prognoze u {time} prema lokalnom vremenu",
    highsLows: "najviše i najniže vrijednosti koriste samo dostupne uzorke",
    humidity: "Vlažnost",
    wind: "Vjetar",
    rainChance: "Vjerojatnost kiše",
    pressure: "Tlak",
    cloudCover: "Oblačnost",
    direction: "Smjer",
  },
  score: {
    kicker: "Pogodnost za boravak vani",
    title: "Koliko je vanjski dan primamljiv?",
    infoTitle:
      "Personalizirani pokazatelj udobnosti izračunat iz prognoze i tvojih postavki. Nije službena vremenska ili sigurnosna ocjena.",
    infoAria: "O ovoj ocjeni",
    ariaValue: "Pogodnost za boravak vani: {score} od 100",
    outOf: "od 100",
    bestWindow: "Najbolji dostupni termin",
    factorsTitle: "Što oblikuje ovu ocjenu?",
    basedOn:
      "Temeljeno na dostupnim uzorcima: {times}. Pokazatelj udobnosti, ne službena sigurnosna ocjena.",
  },
  forecast: {
    kicker: "Dostupni dani prognoze",
    title: "Malo predviđanja puno pomaže.",
    rolling: "Klizna prognoza u razmacima od tri sata",
    rain: "Kiša {value}",
    partial: "Djelomično",
    partialTitle: "Za ovaj lokalni dan dostupno je manje od osam uzoraka",
  },
  chart: {
    kicker: "Detalji u razmacima od tri sata",
    title: "Prati kako se dan mijenja.",
    aria: "Mjerna veličina grafikona",
    temperature: "Temperatura",
    feelsLike: "Osjet",
    rain: "Vjerojatnost kiše",
    wind: "Vjetar",
    localTime: "{time} prema lokalnom vremenu",
    description:
      "Podaci prognoze dostupni su u razmacima od tri sata. Linije povezuju uzorke; ne dodaju satna predviđanja.",
    dashed: " Isprekidana linija: temperatura osjeta.",
    tableSummary: "Tablica podataka grafikona",
    row: "{time}: temperatura {temperature} Celzijevih stupnjeva, osjet {feelsLike}, vjerojatnost kiše {rain} posto, vjetar {wind} kilometara na sat.",
    notReported: "nije prijavljeno",
  },
  insights: {
    briefingKicker: "AI dnevni sažetak",
    tailored: "Prilagođeno profilu: {profile}",
    briefingTitle: "Tvoj dan u kratkom pregledu",
    outfitKicker: "Odjeća za današnji dan",
    outfitTitle: "Odjeni se za dan pred sobom.",
    upperBody: "Gornji dio",
    lowerBody: "Donji dio",
    outerwear: "Vanjski sloj",
    footwear: "Obuća",
    accessories: "Dodaci",
    alsoPacking: "Vrijedi ponijeti i ovo",
    whyOutfit: "Zašto ova odjeća?",
    plannerKicker: "Pametni planer dana",
    plannerTitle: "Pronađi pravi trenutak.",
    bestOutdoor: "Najbolji termin za boravak vani",
    packingKicker: "Pametno pakiranje",
    packingTitle: "Nekoliko stvari prije polaska.",
    noPacking:
      "Dostupna prognoza ne ukazuje na posebne potrebe. Tvoje uobičajene stvari trebale bi biti dovoljne.",
    packed: "Spakirano: {packed} od {total}",
    reset: "Poništi listu",
    precautionsKicker: "Mjere opreza za vremenske uvjete",
    precautionsTitle: "Dobro je znati prije polaska.",
    noPrecautions: "Dostupna prognoza ne ukazuje na neuobičajene pripreme za vremenske uvjete.",
    precautionsNote:
      "Praktične mjere opreza koje izrađuje aplikacija, ne službena meteorološka upozorenja. Za opasne uvjete provjeri službena lokalna upozorenja.",
    loading: "Pripremamo tvoj personalizirani dan…",
    errorTitle: "Personalizirane preporuke još se pripremaju.",
    retry: "Ponovi preporuke",
  },
  quest: {
    kicker: "Tvoj dnevni side quest",
    subtitle: "Učini današnji dan malo manje običnim.",
    loading: "Tražimo malu avanturu za tebe…",
    complete: "Avantura dovršena",
    whyFits: "Zašto odgovara današnjem danu",
    weatherAdvisory:
      "Ažurirana prognoza manje pogoduje ovom vanjskom questu. Odaberi Iznenadi me i zamijeni ga prikladnijim.",
    markCompleted: "Označi kao dovršeno",
    availableSelected: "Dostupno na odabrani dan",
    dayPassed: "Dan za dovršavanje je prošao",
    accept: "Prihvati quest",
    completedMessage: "Današnji dan bio je malo manje običan.",
    surprise: "Iznenadi me",
    noQuest: "Tvoj personalizirani side quest pojavit će se zajedno s AI preporukama.",
  },
  history: {
    kicker: "Povijest questova i postignuća",
    title: "Male avanture. Lijepe uspomene.",
    view: "Prikaži povijest",
    currentStreak: "Trenutni niz",
    longestStreak: "Najdulji niz",
    completed: "Dovršeni questovi",
    empty: "Tvoja priča počinje jednom malom avanturom.",
    dialogTitle: "Priča tvojih side questova",
    dialogDescription:
      "Dovršene avanture spremaju se samo u ovom pregledniku. Nizovi broje različite datume questova.",
    mostRecent: "Najnovije: {title} · {date}",
    noCompleted: "Još nema dovršenih questova. Tvoja prva mala avantura čeka te.",
    clearConfirm: "Obrisati svu povijest dovršenih questova i postignuća u ovom pregledniku?",
    clear: "Obriši povijest questova",
  },
  labels: {
    profiles: {
      everyday: {
        title: "Svakodnevni istraživač",
        description: "Praktični planovi i mala otkrića",
      },
      athlete: { title: "Sportaš", description: "Trening, kretanje i oporavak" },
      traveler: { title: "Putnik", description: "Razgledavanje i fleksibilno istraživanje" },
      professional: {
        title: "Profesionalac",
        description: "Put na posao, slojevi za ured i pauze za ručak",
      },
      creative: { title: "Ugodno i kreativno", description: "Stvaranje, opažanje i usporavanje" },
    },
    interests: {
      fitness: "Fitness",
      nature: "Priroda",
      photography: "Fotografija",
      creativity: "Kreativnost",
      food: "Hrana i kava",
      reading: "Čitanje",
      music: "Glazba",
      mindfulness: "Svjesnost",
      social: "Društvene aktivnosti",
      exploring: "Istraživanje novih mjesta",
      cooking: "Kuhanje",
      learning: "Učenje novih stvari",
    },
    environment: { indoor: "Unutra", outdoor: "Vani" },
    period: { morning: "Jutro", midday: "Podne", afternoon: "Poslijepodne", evening: "Večer" },
    cost: { free: "Besplatno", low: "Nizak trošak", moderate: "Umjeren trošak" },
    category: {
      adventure: "Avantura",
      exploration: "Istraživanje",
      creativity: "Kreativnost",
      mindfulness: "Svjesnost",
      social: "Druženje",
      wellness: "Dobrobit",
      cozy: "Ugodno",
      discovery: "Otkriće",
      learning: "Učenje",
      food: "Hrana",
    },
    achievements: {
      first: { title: "Prva avantura", description: "Dovrši svoj prvi side quest" },
      three: {
        title: "Trodnevni istraživač",
        description: "Dovrši questove tri uzastopna dana",
      },
      week: {
        title: "Tjedan dana čuda",
        description: "Dovrši questove sedam uzastopnih dana",
      },
      month: {
        title: "Trideset manje običnih dana",
        description: "Dovrši questove trideset uzastopnih dana",
      },
    },
  },
  root: {
    notFoundTitle: "Stranica nije pronađena",
    notFoundDescription: "Stranica koju tražiš ne postoji ili je premještena.",
    goHome: "Na početnu",
    errorTitle: "Stranica se nije učitala",
    errorDescription:
      "Nešto je pošlo po krivu. Pokušaj osvježiti stranicu ili se vrati na početnu.",
    tryAgain: "Pokušaj ponovno",
  },
};

export const translations: Record<Language, Translations> = { en, hr };

export function interpolate(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

interface I18nContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
  ready: boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLanguageState(localStore.language());
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function setLanguage(next: Language) {
    localStore.saveLanguage(next);
    setLanguageState(next);
  }

  return (
    <I18nContext.Provider value={{ language, setLanguage, t: translations[language], ready }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider.");
  return context;
}
