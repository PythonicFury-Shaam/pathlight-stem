import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Bookmark,
  Check,
  ExternalLink,
  Loader2,
  Menu,
  RotateCcw,
  Trash2,
  X,
  UserRound,
} from "lucide-react";
import PathlightScrollStory from "./components/PathlightScrollStory";
import {
  CAREERS_CATALOG,
  INTEREST_OPTIONS,
  OPPORTUNITIES_CATALOG,
  type InterestId,
} from "./data/pathlightData";

const STORAGE_KEY = "pathlight.savedState.v1";

interface PersistedState {
  selectedInterests: InterestId[];
  profile: {
    interests: string;
    skills: string;
    strengths: string;
    achievements: string;
  };
  savedCareerIds: string[];
  savedOpportunityIds: string[];
  completedChecklistIds: string[];
}

const DEFAULT_STATE: PersistedState = {
  selectedInterests: [],
  profile: { interests: "", skills: "", strengths: "", achievements: "" },
  savedCareerIds: [],
  savedOpportunityIds: [],
  completedChecklistIds: [],
};

const validPageSlugs = new Set(["explore", "careers", "scholarships", "opportunities", "my-path"]);
const currentPage = typeof window === "undefined"
  ? "home"
  : (validPageSlugs.has(window.location.pathname.split("/")[1] ?? "")
    ? window.location.pathname.split("/")[1]!
    : "home");

function loadPersistedState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validInterests = new Set(INTEREST_OPTIONS.map((i) => i.id));
    const validCareers = new Set(CAREERS_CATALOG.map((c) => c.id));
    const validOpps = new Set(OPPORTUNITIES_CATALOG.map((o) => o.id));

    return {
      selectedInterests: Array.isArray(parsed.selectedInterests)
        ? parsed.selectedInterests.filter((id): id is InterestId => validInterests.has(id))
        : [],
      profile: {
        interests: typeof parsed.profile?.interests === "string" ? parsed.profile.interests : "",
        skills: typeof parsed.profile?.skills === "string" ? parsed.profile.skills : "",
        strengths: typeof parsed.profile?.strengths === "string" ? parsed.profile.strengths : "",
        achievements: typeof parsed.profile?.achievements === "string" ? parsed.profile.achievements : "",
      },
      savedCareerIds: Array.isArray(parsed.savedCareerIds)
        ? parsed.savedCareerIds.filter((id): id is string => validCareers.has(id))
        : [],
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
        ? parsed.savedOpportunityIds.filter((id): id is string => validOpps.has(id))
        : [],
      completedChecklistIds: Array.isArray(parsed.completedChecklistIds)
        ? parsed.completedChecklistIds.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function normalizeMatchText(value: string) {
  return value.toLocaleLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\bmaths\b/g, "math").trim();
}

function hasProfilePhrase(text: string, phrase: string) {
  const normalizedText = ` ${normalizeMatchText(text)} `;
  const normalizedPhrase = normalizeMatchText(phrase);
  return normalizedPhrase.length > 0 && normalizedText.includes(` ${normalizedPhrase} `);
}

function rankCareersForProfile(selected: InterestId[], profile: PersistedState["profile"], showAll = false) {
  const labels = new Map(INTEREST_OPTIONS.map((interest) => [interest.id, interest.label]));
  const interestText = profile.interests;
  const skillText = [profile.skills, profile.strengths, profile.achievements].join(" ");
  const completeText = `${interestText} ${skillText}`;
  const hasProfile = Boolean(normalizeMatchText(completeText));
  const scored = CAREERS_CATALOG.map((career) => {
    const selectedMatches = career.matchingInterests.filter((interest) => selected.includes(interest));
    const interestMatches = career.interestKeywords.filter((keyword) => hasProfilePhrase(interestText, keyword));
    const skillMatches = career.skillKeywords.filter((keyword) => hasProfilePhrase(`${skillText} ${interestText}`, keyword));
    // Specific written interests and demonstrated skills carry more weight than broad quick-pick tags.
    const matchCount = selectedMatches.length + interestMatches.length * 3 + skillMatches.length * 2;
    const matchedLabels = [
      ...selectedMatches.map((interest) => labels.get(interest) ?? interest),
      ...interestMatches,
      ...skillMatches.map((keyword) => `Skill: ${keyword}`),
    ];
    return {
      ...career,
      matchCount,
      matchedLabels: matchedLabels.length ? [...new Set(matchedLabels)].slice(0, 4) : career.matchingInterests.slice(0, 2).map((interest) => labels.get(interest) ?? interest),
    };
  }).sort((a, b) => b.matchCount - a.matchCount || a.title.localeCompare(b.title));

  const matches = scored.filter((career) => career.matchCount > 0);
  const visible = showAll ? scored : matches.slice(0, 6);
  return {
    careers: visible,
    isPersonalized: hasProfile || selected.length > 0,
    hasMatches: matches.length > 0,
  };
}

const CAREER_SOURCES: Record<string, { label: string; url: string }> = {
  "biomedical-engineer": { label: "U.S. Bureau of Labor Statistics · Biomedical engineers", url: "https://www.bls.gov/ooh/architecture-and-engineering/biomedical-engineers.htm" },
  "environmental-scientist": { label: "U.S. Bureau of Labor Statistics · Environmental scientists", url: "https://www.bls.gov/ooh/life-physical-and-social-science/environmental-scientists-and-specialists.htm" },
  "ux-designer": { label: "U.S. Bureau of Labor Statistics · Digital designers", url: "https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm" },
  "robotics-engineer": { label: "O*NET OnLine · Robotics engineers", url: "https://www.onetonline.org/link/summary/17-2199.08" },
  "data-journalist": { label: "U.S. Bureau of Labor Statistics · Journalists", url: "https://www.bls.gov/ooh/media-and-communication/reporters-correspondents-and-broadcast-news-analysts.htm" },
  "conservation-technologist": { label: "O*NET OnLine · Conservation scientists", url: "https://www.onetonline.org/link/summary/19-1031.00" },
};

const COUNTRY_LABOUR_SOURCES: Record<string, { name: string; url: string }> = {
  us: { name: "U.S. Bureau of Labor Statistics projections", url: "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm" },
  za: { name: "Statistics South Africa labour force survey", url: "https://www.statssa.gov.za/?page_id=1854&PPN=P0211" },
  canada: { name: "Employment and Social Development Canada projections", url: "https://occupations.esdc.gc.ca/sppc-cops/content.jsp?cid=occupationdatasearch&lang=en" },
  uk: { name: "UK National Careers Service", url: "https://nationalcareers.service.gov.uk/explore-careers" },
  australia: { name: "Jobs and Skills Australia projections", url: "https://www.jobsandskills.gov.au/data/employment-projections/occupation" },
  india: { name: "India Periodic Labour Force Survey", url: "https://www.mospi.gov.in/themes/product/69-periodic-labour-force-survey-plfs" },
};

const STARTER_PROMPTS = [
  "How do my selected interests connect into one week of beginner exploration?",
  "What does a typical day look like for someone in my top matched career?",
  "How can I test out these ideas without needing expensive equipment?",
];

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [showAllCareers, setShowAllCareers] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scholarshipRegion, setScholarshipRegion] = useState("");
  const [careerCountry, setCareerCountry] = useState("");
  const [account, setAccount] = useState<{ username: string } | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<"login" | "register">("register");
  const [accountUsername, setAccountUsername] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountError, setAccountError] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then((response) => response.json()).then((data) => setAccount(data.user ?? null)).catch(() => {});
  }, []);

  const submitAccount = async (event: FormEvent) => {
    event.preventDefault();
    setAccountBusy(true);
    setAccountError("");
    try {
      const response = await fetch(`/api/auth/${accountMode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: accountUsername, password: accountPassword }) });
      const data = await response.json();
      if (!response.ok) { setAccountError(data.error ?? "Unable to access your account."); return; }
      setAccount(data.user);
      setAccountPassword("");
      setAccountOpen(false);
    } catch { setAccountError("Could not reach Pathlight. Check that the website is running."); }
    finally { setAccountBusy(false); }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAccount(null);
  };

  // Gemini 4 Carbon deep-thinking pathway guide state
  const [question, setQuestion] = useState("");
  const [guidance, setGuidance] = useState<string | null>(null);
  const [guidanceLoading, setGuidanceLoading] = useState(false);
  const [guidanceError, setGuidanceError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const profileText = Object.values(state.profile ?? DEFAULT_STATE.profile).join(" ");
  const { careers: rankedCareers, isPersonalized, hasMatches } = useMemo(
    () => rankCareersForProfile(state.selectedInterests, state.profile),
    [state.selectedInterests, state.profile]
  );
  const displayedCareers = useMemo(
    () => showAllCareers
      ? rankCareersForProfile(state.selectedInterests, state.profile, true).careers
      : rankedCareers,
    [showAllCareers, rankedCareers, state.selectedInterests, state.profile]
  );

  const savedCareers = useMemo(
    () => CAREERS_CATALOG.filter((c) => state.savedCareerIds.includes(c.id)),
    [state.savedCareerIds]
  );

  const savedOpportunities = useMemo(
    () => OPPORTUNITIES_CATALOG.filter((o) => state.savedOpportunityIds.includes(o.id)),
    [state.savedOpportunityIds]
  );

  const checklistItems = useMemo(() => {
    const items: { id: string; label: string; detail: string }[] = [
      {
        id: "step-pick-interests",
        label: "Pick two or more interests that genuinely sound like you",
        detail: "Use the Interest Picker above—you can adjust them any time.",
      },
    ];

    savedCareers.forEach((career) => {
      items.push({
        id: `career-step-${career.id}`,
        label: `Try the beginner step for ${career.title}`,
        detail: career.nextStep,
      });
    });

    savedOpportunities.forEach((opp) => {
      items.push({
        id: `opp-step-${opp.id}`,
        label: `Check current dates and eligibility for ${opp.name}`,
        detail: opp.note,
      });
    });

    if (savedCareers.length === 0 && savedOpportunities.length === 0) {
      items.push({
        id: "step-save-one",
        label: "Save at least one career or opportunity to your map",
        detail: "Saving adds its concrete first step right here to your checklist.",
      });
    }

    items.push({
      id: "step-share-curiosity",
      label: "Talk with a teacher, mentor, or friend about one curiosity you picked",
      detail: "Sharing one question out loud often opens unexpected doors.",
    });

    return items;
  }, [savedCareers, savedOpportunities]);

  const toggleInterest = (id: InterestId) => {
    setState((prev) => {
      const exists = prev.selectedInterests.includes(id);
      return {
        ...prev,
        selectedInterests: exists
          ? prev.selectedInterests.filter((item) => item !== id)
          : [...prev.selectedInterests, id],
      };
    });
  };

  const toggleSaveCareer = (careerId: string) => {
    setState((prev) => {
      const exists = prev.savedCareerIds.includes(careerId);
      return {
        ...prev,
        savedCareerIds: exists
          ? prev.savedCareerIds.filter((id) => id !== careerId)
          : [...prev.savedCareerIds, careerId],
      };
    });
  };

  const toggleSaveOpportunity = (oppId: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(oppId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== oppId)
          : [...prev.savedOpportunityIds, oppId],
      };
    });
  };

  const toggleChecklistItem = (itemId: string) => {
    setState((prev) => {
      const exists = prev.completedChecklistIds.includes(itemId);
      return {
        ...prev,
        completedChecklistIds: exists
          ? prev.completedChecklistIds.filter((id) => id !== itemId)
          : [...prev.completedChecklistIds, itemId],
      };
    });
  };

  const handleStartOver = () => {
    setState(DEFAULT_STATE);
    setShowAllCareers(false);
    setQuestion("");
    setGuidance(null);
    setGuidanceError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
    window.location.assign(`/${sectionId}`);
  };

  const requestGuidance = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 4) {
      setGuidanceError("Please enter a short question first.");
      return;
    }

    setGuidanceLoading(true);
    setGuidanceError(null);

    try {
      const interestLabels = INTEREST_OPTIONS.filter((i) =>
        state.selectedInterests.includes(i.id)
      ).map((i) => i.label);

      const savedCareerTitles = CAREERS_CATALOG.filter((c) =>
        state.savedCareerIds.includes(c.id)
      ).map((c) => c.title);

      const res = await fetch("/api/pathlight-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          selectedInterests: interestLabels,
          savedCareers: savedCareerTitles,
        }),
      });

      const data = (await res.json()) as { guidance?: string; error?: string };
      if (!res.ok) {
        setGuidanceError(data.error ?? "Unable to generate pathway guidance right now.");
        return;
      }

      setGuidance(data.guidance ?? "");
    } catch {
      setGuidanceError("Network error while reaching the Pathlight guide. Please try again.");
    } finally {
      setGuidanceLoading(false);
    }
  };

  const handleGuideSubmit = (e: FormEvent) => {
    e.preventDefault();
    void requestGuidance(question);
  };

  const completedCount = checklistItems.filter((item) =>
    state.completedChecklistIds.includes(item.id)
  ).length;

  return (
    <div id="top" className={`page-shell page-${currentPage} min-h-screen bg-[#101827] text-[#F4F5F7]`}>
      {/* Sticky Top Bar — Strictly 3 zones: Wordmark | 4 Nav Links | 1 Primary CTA */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border border-[#34445A] bg-[#101827]/82 px-4 py-2.5 shadow-[0_12px_40px_rgba(30,51,42,.22)] backdrop-blur-xl sm:gap-6 sm:px-6">
          <a
            href="/"
              className="font-display text-xl font-semibold tracking-tight text-[#F4F5F7] whitespace-nowrap shrink-0"
          >
            Pathlight
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#F4F5F7]/90"
          >
            <a
              href="/explore"
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Explore
            </a>
            <a
              href="/careers"
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Careers
            </a>
            <a href="/scholarships" className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap">Scholarships</a>
            <a
              href="/opportunities"
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Opportunities
            </a>
            <a
              href="/my-path"
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              My Path
            </a>
            {account ? <button type="button" onClick={() => { setMobileNavOpen(false); void logout(); }} className="py-1.5 text-[#F0B968]">Log out ({account.username})</button> : <button type="button" onClick={() => { setMobileNavOpen(false); setAccountMode("login"); setAccountOpen(true); }} className="py-1.5 text-[#F0B968]">Log in / create account</button>}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {account ? <button type="button" onClick={() => void logout()} className="hidden sm:inline-flex items-center gap-2 text-sm text-[#B6C0CD] hover:text-[#F4F5F7]"><UserRound className="h-4 w-4" aria-hidden="true" />{account.username} · Log out</button> : <button type="button" onClick={() => { setAccountMode("login"); setAccountOpen(true); }} className="hidden sm:inline-flex text-sm text-[#B6C0CD] hover:text-[#F4F5F7]">Log in</button>}
            <button
              type="button"
              onClick={() => scrollToSection("explore")}
              className="rounded-full bg-[#F0B968] px-4 py-2 text-sm font-semibold text-[#101827] transition hover:bg-[#D9A04E] whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#34445A] text-[#F4F5F7] hover:bg-[#19263A]"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="mt-2 flex flex-wrap gap-x-6 gap-y-2 rounded-2xl border border-[#34445A] bg-[#19263A] px-5 py-4 text-sm text-[#F4F5F7] shadow-xl backdrop-blur-xl lg:hidden"
          >
            <a
              href="/explore"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              Explore
            </a>
            <a
              href="/careers"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              Careers
            </a>
            <a href="/scholarships" onClick={() => setMobileNavOpen(false)} className="py-1.5 hover:text-[#F0B968] whitespace-nowrap">Scholarships</a>
            <a
              href="/opportunities"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              Opportunities
            </a>
            <a
              href="/my-path"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              My Path
            </a>
          </nav>
        )}
      </header>

      {accountOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101827]/85 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="account-heading" className="w-full max-w-md rounded-3xl border border-[#34445A] bg-[#19263A] p-6 shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4"><div><p className="font-mono text-xs uppercase tracking-widest text-[#F0B968]">Pathlight account</p><h2 id="account-heading" className="mt-2 font-display text-3xl font-semibold">{accountMode === "register" ? "Create a username" : "Welcome back"}</h2></div><button type="button" onClick={() => setAccountOpen(false)} aria-label="Close" className="rounded-full p-2 text-[#B6C0CD] hover:bg-[#22324A]"><X className="h-5 w-5" /></button></div>
          <p className="mt-3 text-sm leading-relaxed text-[#B6C0CD]">No email or Google sign-in needed. Your profile and saved paths stay on this device.</p>
          <form className="mt-6 space-y-4" onSubmit={submitAccount}>
            <label className="block text-sm font-medium">Username<input autoComplete="username" required minLength={3} maxLength={24} value={accountUsername} onChange={(event) => setAccountUsername(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#34445A] bg-[#101827] px-4" placeholder="letters, numbers, underscores" /></label>
            <label className="block text-sm font-medium">Password<input autoComplete={accountMode === "register" ? "new-password" : "current-password"} required minLength={accountMode === "register" ? 10 : 1} maxLength={128} type="password" value={accountPassword} onChange={(event) => setAccountPassword(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#34445A] bg-[#101827] px-4" placeholder={accountMode === "register" ? "At least 10 characters" : "Your password"} /></label>
            {accountError && <p role="alert" className="text-sm text-rose-300">{accountError}</p>}
            <button disabled={accountBusy} className="w-full rounded-xl bg-[#F0B968] px-5 py-3 font-semibold text-[#101827] disabled:opacity-60">{accountBusy ? "Please wait…" : accountMode === "register" ? "Create account" : "Log in"}</button>
          </form>
          <button type="button" onClick={() => { setAccountMode(accountMode === "register" ? "login" : "register"); setAccountError(""); }} className="mt-4 text-sm text-[#F0B968] underline underline-offset-4">{accountMode === "register" ? "Already have an account? Log in" : "New to Pathlight? Create an account"}</button>
        </section>
      </div>}

      <main className={`page-main page-${currentPage}`}>
        {currentPage === "home" && <PathlightScrollStory
          onExploreClick={() => scrollToSection("explore")}
          onCareersClick={() => scrollToSection("careers")}
          onScholarshipsClick={() => scrollToSection("scholarships")}
          onOpportunitiesClick={() => scrollToSection("opportunities")}
          onMyPathClick={() => scrollToSection("my-path")}
        />}

        {/* Light Editorial Workspace Surface — Explore, Careers, Opportunities, My Path */}
        <div className="page-workspace bg-[#101827] text-[#F4F5F7]">
          {/* Interest Picker Section */}
          <section
            id="explore"
            aria-labelledby="explore-heading"
            className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 border-b border-[#34445A]"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-wide text-[#B6C0CD]">
                01 · Explore Your Curiosity
              </p>
              <h2
                id="explore-heading"
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F4F5F7] text-balance"
              >
                What draws your attention?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#B6C0CD]">
                Describe what you enjoy, what you can do, what comes naturally, and what you have already tried. Your notes stay in this browser and help surface a few directions to explore.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {([
                ["interests", "Interests & curiosities", "What topics, activities, or questions keep your attention?"],
                ["skills", "Skills you are building", "For example: drawing, explaining, coding, caring, measuring, organizing…"],
                ["strengths", "Strengths", "What do people ask you for help with? What feels natural to you?"],
                ["achievements", "Things you have tried or achieved", "Projects, clubs, helping out, school work, hobbies, or small wins all count."],
              ] as const).map(([key, label, hint]) => (
                <label key={key} htmlFor={`profile-${key}`} className="rounded-2xl border border-[#34445A] bg-[#19263A] p-5 shadow-[0_8px_28px_rgba(30,51,42,.06)]">
                  <span className="block text-base font-semibold text-[#F4F5F7]">{label}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-[#B6C0CD]">{hint}</span>
                  <textarea
                    id={`profile-${key}`}
                    rows={3}
                    maxLength={500}
                    value={state.profile[key]}
                    onChange={(event) => setState((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, [key]: event.target.value },
                    }))}
                    placeholder="Write in your own words…"
                    className="mt-4 min-h-24 w-full resize-y rounded-xl border border-[#34445A] bg-[#19263A] px-4 py-3 text-sm leading-relaxed text-[#F4F5F7] placeholder:text-[#B6C0CD] focus:border-[#7CCFD0] focus:outline-none focus:ring-2 focus:ring-[#7CCFD0]/25"
                  />
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#B6C0CD]">
              Your profile is saved on this device and is used here to sort career ideas. It is not sent to the scholarship links. The optional Pathway Guide is paused in this version, so no questions are sent to an external service.
            </p>

            <div className="mt-8">
              <p className="text-sm font-semibold text-[#F4F5F7]">Quick interest prompts</p>
              <p className="mt-1 text-sm text-[#B6C0CD]">Pick any that fit, or skip them and just use your own words above.</p>
            </div>

            <div
              role="group"
              aria-label="Interests"
              className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {INTEREST_OPTIONS.map((interest) => {
                const selected = state.selectedInterests.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleInterest(interest.id)}
                    className={`group flex items-start justify-between gap-4 rounded-xl border p-5 text-left transition-all min-h-[84px] ${
                      selected
                        ? "border-[#F0B968] bg-[#19263A] shadow-sm"
                        : "border-[#34445A] bg-[#19263A] hover:border-[#34445A] hover:bg-[#19263A]"
                    }`}
                  >
                    <div>
                      <span className="block text-base font-semibold text-[#F4F5F7]">
                        {interest.label}
                      </span>
                      <span className="mt-1 block text-sm text-[#B6C0CD]">
                        {interest.cue}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        selected
                          ? "border-[#F0B968] bg-[#F0B968] text-[#101827]"
                          : "border-[#34445A] bg-[#22324A] text-transparent group-hover:border-[#34445A]"
                      }`}
                    >
                      <Check className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[#B6C0CD]">
              <p className="tabular-nums">
                {state.selectedInterests.length === 0 && !profileText.trim()
                  ? "No profile yet · Add details to see matched pathways."
                  : `${state.selectedInterests.length + (profileText.trim() ? 1 : 0)} ${
                      state.selectedInterests.length === 1 ? "interest" : "interests"
                    } added · Career matches update as you write.`}
              </p>
              {state.selectedInterests.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({ ...prev, selectedInterests: [] }))
                  }
                  className="text-sm font-medium text-[#F0B968] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Clear selected interests
                </button>
              )}
            </div>
          </section>

          {/* Career Matches Section */}
          <section
            id="careers"
            aria-labelledby="careers-heading"
            className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 border-b border-[#34445A]"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium tracking-wide text-[#B6C0CD]">
                  02 · Career Matches
                </p>
                <h2
                  id="careers-heading"
                  className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F4F5F7] text-balance"
                >
                  {showAllCareers
                    ? "All Pathlight career pathways"
                    : isPersonalized && hasMatches
                      ? "Your profile matches"
                      : isPersonalized
                        ? "Career ideas that fit your profile"
                        : "Add details to see matches"}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#B6C0CD]">
                  {isPersonalized && hasMatches
                    ? "Ranked from the interests, skills, strengths, and experiences you shared. These are ideas to explore, not a test or prediction. Job-market facts are shown only when an official country-specific source is available."
                    : isPersonalized
                      ? "No clear matches yet. Add more detail about your interests, skills, strengths, or achievements, or browse the career catalog."
                      : "Add your interests, skills, strengths, or achievements above to see relevant ideas, or browse the career catalog."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAllCareers((prev) => !prev)}
                className="self-start md:self-auto rounded-lg border border-[#34445A] bg-[#19263A] px-4 py-2.5 text-sm font-medium text-[#F4F5F7] hover:border-[#F0B968] hover:bg-[#19263A]/45 transition-colors whitespace-nowrap shrink-0"
              >
                {showAllCareers ? "Show profile matches" : "Browse all career ideas"}
              </button>
            </div>

            <div className="mt-6 max-w-md"><label htmlFor="career-country" className="mb-2 block text-sm font-medium text-[#F4F5F7]">Country for job-market information</label><select id="career-country" value={careerCountry} onChange={(event) => setCareerCountry(event.target.value)} className="w-full rounded-lg border border-[#34445A] bg-[#19263A] px-4 py-3 text-sm"><option value="">Choose a country</option><option value="us">United States</option><option value="za">South Africa</option><option value="canada">Canada</option><option value="uk">United Kingdom</option><option value="australia">Australia</option><option value="india">India</option><option value="other">Another country</option></select>
              {careerCountry && COUNTRY_LABOUR_SOURCES[careerCountry] && <a href={COUNTRY_LABOUR_SOURCES[careerCountry].url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#F0B968] underline underline-offset-4">{COUNTRY_LABOUR_SOURCES[careerCountry].name}<ExternalLink className="h-3 w-3" aria-hidden="true" /></a>}
              {careerCountry && <p className="mt-2 text-xs leading-relaxed text-[#B6C0CD]">These official sources use different categories and measures. Pathlight only displays U.S. occupation references below; it does not estimate job-market scores for other countries.</p>}
            </div>
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {displayedCareers.map((career, index) => {
                const isSaved = state.savedCareerIds.includes(career.id);
                const careerSource = CAREER_SOURCES[career.id];
                return (
                  <article
                    key={career.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#34445A] bg-[#19263A] p-6 sm:p-7"
                  >
                    <div>
                      <p className="font-mono text-xs text-[#F0B968] tabular-nums">
                        {String(index + 1).padStart(2, "0")} ·{" "}
                        {isPersonalized && career.matchCount > 0
                          ? `Matches ${career.matchedLabels.join(", ")}`
                          : career.matchCount > 0 ? `Matches ${career.matchedLabels.join(", ")}` : `Pathway ${String(index + 1).padStart(2, "0")}`}
                      </p>

                      <h3 className="mt-3 font-display text-2xl font-semibold text-[#F4F5F7]">
                        {career.title}
                      </h3>
                      {careerCountry === "us" && <a href={career.market.sourceUrl || careerSource?.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#F0B968] underline decoration-[#F0B968]/40 underline-offset-4 hover:decoration-[#F0B968]">
                        {careerCountry === "us" ? "Official U.S. occupation source" : "Occupation reference"}: {career.market.sourceLabel} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>}

                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#B6C0CD]">
                        {career.involves}
                      </p>

                      {careerCountry === "us" && <p className="mt-5 rounded-xl border border-[#34445A] bg-[#22324A] p-4 text-xs leading-relaxed text-[#B6C0CD]">U.S. occupation reference: {career.market.sourceLabel}. Open the official source above for its latest outlook and data year. Some entries use a related occupation as a comparison.</p>}
                      {careerCountry !== "us" && careerCountry && <p className="mt-5 rounded-xl border border-[#34445A] bg-[#22324A] p-4 text-xs leading-relaxed text-[#B6C0CD]">Pathlight does not have verified occupation-level forecasts for this country yet, so it will not show an estimated market score.</p>} 
                      <div className="mt-5 pt-4 border-t border-[#34445A]">
                        <h4 className="font-mono text-xs font-medium text-[#B6C0CD]">
                          Relevant skills
                        </h4>
                        <p className="mt-1.5 text-sm text-[#F4F5F7] leading-relaxed">
                          {career.skills.join(" · ")}
                        </p>
                      </div>

                      <div className="mt-4 rounded-xl bg-[#19263A]/55 p-4">
                        <h4 className="font-mono text-xs font-medium text-[#F0B968]">
                          Beginner-friendly next step
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#F4F5F7]">
                          {career.nextStep}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 pt-2">
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        onClick={() => toggleSaveCareer(career.id)}
                        className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                          isSaved
                            ? "bg-[#F0B968] text-[#101827] hover:bg-[#D9A04E]"
                            : "border border-[#34445A] bg-[#22324A] text-[#F4F5F7] hover:border-[#F0B968] hover:bg-[#19263A]"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Saved to My Path</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" aria-hidden="true" />
                            <span>Save Career</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            {!displayedCareers.length && <div className="mt-10 rounded-2xl border border-dashed border-[#34445A] p-8 text-center text-[#B6C0CD]">Your matched pathways will appear here as you add to your profile. You can browse all pathways at any time.</div>}
          </section>

          <section
            id="scholarships"
            aria-labelledby="scholarships-heading"
            className="border-b border-[#34445A] bg-[#101827]"
          >
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
              <div className="max-w-3xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#B6C0CD]">03 · Verified funding routes</p>
                <h2 id="scholarships-heading" className="mt-3 font-display text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">Find a real place to start</h2>
                <p className="mt-4 text-base leading-relaxed text-[#B6C0CD]">
                  Pathlight does not display scraped or invented awards. Choose a region to open an official funding body or scholarship search, then check the sponsor's own eligibility and deadlines.
                </p>
              </div>

              <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.8fr)]">
                <div className="rounded-3xl border border-[#34445A] bg-[#19263A] p-6 shadow-[0_18px_55px_rgba(30,51,42,.08)] sm:p-8">
                  <label htmlFor="scholarship-region" className="block text-sm font-semibold text-[#F4F5F7]">Where do you plan to study?</label>
                  <select
                    id="scholarship-region"
                    value={scholarshipRegion}
                    onChange={(event) => setScholarshipRegion(event.target.value)}
                    className="mt-2 min-h-12 w-full rounded-xl border border-[#34445A] bg-[#19263A] px-4 py-3 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none focus:ring-2 focus:ring-[#7CCFD0]/25"
                  >
                    <option value="">Choose a country or region</option>
                    <option value="south-africa">South Africa</option>
                    <option value="united-states">United States</option>
                    <option value="india">India</option>
                    <option value="other">Another country / international</option>
                  </select>

                  {!scholarshipRegion ? (
                    <p role="status" className="mt-5 rounded-2xl bg-[#19263A] p-5 text-sm leading-relaxed text-[#B6C0CD]">Choose a region to see a relevant official starting point. We do not assume your country or show live awards without a connected data provider.</p>
                  ) : scholarshipRegion === "south-africa" ? (
                    <div role="status" className="mt-5 rounded-2xl bg-[#19263A] p-5">
                      <p className="font-semibold text-[#F4F5F7]">National Student Financial Aid Scheme (NSFAS)</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">Official information on student funding and how to apply in South Africa. Check the current rules and application window with NSFAS.</p>
                      <a href="https://www.nsfas.org.za/content/how-to-apply.html" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F0B968] px-5 py-3 text-sm font-semibold text-[#101827] hover:bg-[#D9A04E]">Visit NSFAS <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                    </div>
                  ) : scholarshipRegion === "united-states" ? (
                    <div role="status" className="mt-5 rounded-2xl bg-[#19263A] p-5">
                      <p className="font-semibold text-[#F4F5F7]">CareerOneStop Scholarship Finder</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">A U.S. Department of Labor-sponsored search tool. It is U.S.-focused and does not cover every award; follow each listing to its sponsor and confirm details there.</p>
                      <a href="https://www.careeronestop.org/Toolkit/Training/find-scholarships.aspx" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F0B968] px-5 py-3 text-sm font-semibold text-[#101827] hover:bg-[#D9A04E]">Open Scholarship Finder <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                    </div>
                  ) : scholarshipRegion === "india" ? (
                    <div role="status" className="mt-5 rounded-2xl bg-[#19263A] p-5">
                      <p className="font-semibold text-[#F4F5F7]">National Scholarship Portal</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">Search Government of India scholarship schemes and check each scheme’s eligibility and current application dates on its official page.</p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a href="https://scholarships.gov.in/All-Scholarships" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#F0B968] px-5 py-3 text-sm font-semibold text-[#101827] hover:bg-[#D9A04E]">Open National Scholarship Portal <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                        <a href="https://swe.org/india/scholarships/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#34445A] px-5 py-3 text-sm font-semibold text-[#F0B968] hover:bg-[#22324A]">SWE engineering and CS awards <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                      </div>
                    </div>
                  ) : (
                    <div role="status" className="mt-5 rounded-2xl bg-[#19263A] p-5">
                      <p className="font-semibold text-[#F4F5F7]">Start with official local sources</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">Check your government’s education or student-aid department and the financial-aid office of schools you may attend. Eligibility and funding rules differ by country.</p>
                      <a href="https://swe.org/scholarships-overview/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#34445A] px-5 py-3 text-sm font-semibold text-[#F0B968] hover:bg-[#19263A]">Also view SWE’s award overview <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                    </div>
                  )}
                </div>

                <aside className="flex flex-col justify-between rounded-3xl bg-[#101827] p-6 text-[#F4F5F7] shadow-[0_18px_55px_rgba(30,51,42,.14)] sm:p-8">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#F4F5F7]">Transparency note</p>
                    <h3 className="mt-3 font-display text-2xl font-semibold">No made-up matches</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#F4F5F7]/85">Live, profile-matched scholarship results are not connected in this version. A provider API and its access approval are needed before Pathlight can show current listings. Your profile text stays on this device and is never sent to these funding sites.</p>
                  </div>
                  <p className="mt-8 text-xs leading-relaxed text-[#F4F5F7]">Before applying, verify the official sponsor, eligibility, current deadline, and any required documents. Never pay an unofficial person to submit an application for you.</p>
                </aside>
              </div>

              <div className="mt-8 rounded-3xl border border-[#34445A] bg-[#19263A] p-5 sm:p-7">
                <div className="mb-5 max-w-2xl">
                  <h3 className="font-display text-2xl font-semibold text-[#F4F5F7]">Scholarship deadlines</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">Browse deadlines from DegreeStep. Confirm eligibility and dates with the official scholarship sponsor before applying.</p>
                </div>
                <iframe
                  src="https://degreestep.com/embed/deadlines/?n=8"
                  width="100%"
                  height="578"
                  style={{ border: 0, maxWidth: 520 }}
                  title="Scholarship deadlines from DegreeStep"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="block w-full rounded-xl bg-[#19263A]"
                />
                <a href="https://degreestep.com/embed/deadlines/?n=8" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-medium text-[#F0B968] underline decoration-[#F0B968]/50 underline-offset-4 hover:decoration-[#F0B968]">Open the deadlines list directly</a>
              </div>
            </div>
          </section>

          {/* Opportunities Section */}
          <section
            id="opportunities"
            aria-labelledby="opportunities-heading"
            className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 border-b border-[#34445A]"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-wide text-[#B6C0CD]">
                04 · Real-World Opportunities
              </p>
              <h2
                id="opportunities-heading"
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F4F5F7] text-balance"
              >
                Example programs and scholarships
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#B6C0CD]">
                These organizations offer real ways to learn, build, and apply. Always confirm current dates, availability, and eligibility requirements directly on each official page.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {OPPORTUNITIES_CATALOG.map((opp, index) => {
                const isSaved = state.savedOpportunityIds.includes(opp.id);
                return (
                  <article
                    key={opp.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#34445A] bg-[#19263A] p-6 sm:p-7"
                  >
                    <div>
                      <p className="font-mono text-xs text-[#F0B968] tabular-nums">
                        {String(index + 1).padStart(2, "0")} · Official example
                      </p>
                      <h3 className="mt-3 font-display text-2xl font-semibold text-[#F4F5F7]">
                        {opp.name}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#B6C0CD]">
                        {opp.summary}
                      </p>
                      <p className="mt-4 text-xs leading-relaxed text-[#B6C0CD]">
                        {opp.note}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#34445A] flex flex-wrap items-center gap-3">
                      <a
                        href={opp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F0B968] px-4 py-2.5 text-sm font-medium text-[#101827] hover:bg-[#D9A04E] transition-colors whitespace-nowrap"
                      >
                        <span>Visit Official Page</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        onClick={() => toggleSaveOpportunity(opp.id)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isSaved
                            ? "border-[#F0B968] bg-[#19263A]/60 text-[#F4F5F7]"
                            : "border-[#34445A] bg-[#19263A] text-[#F4F5F7] hover:border-[#F0B968]"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="h-4 w-4 text-[#F0B968]" aria-hidden="true" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" aria-hidden="true" />
                            <span>Save</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* My Path Section */}
          <section
            id="my-path"
            aria-labelledby="my-path-heading"
            className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium tracking-wide text-[#B6C0CD]">
                05 · My Path
                </p>
                <h2
                  id="my-path-heading"
                  className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F4F5F7] text-balance"
                >
                  Your saved map and next steps
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#B6C0CD]">
                  Everything you save stays right here in your browser so you can come back, adjust your interests, or take one small step at your own pace.
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartOver}
                className="self-start sm:self-auto inline-flex items-center gap-2 rounded-lg border border-[#34445A] bg-[#19263A] px-4 py-2.5 text-sm font-medium text-[#F4F5F7] hover:border-[#F0B968] hover:bg-[#19263A]/45 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Start over</span>
              </button>
            </div>

            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#34445A] bg-[#19263A] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="max-w-2xl">
                <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                  {account ? `Signed in as ${account.username}` : "Want to use a Pathlight account?"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">
                  Your progress is saved in this browser. You can create a username or log in here; progress does not sync across devices yet.
                </p>
              </div>
              {!account && <button
                type="button"
                onClick={() => { setAccountMode("register"); setAccountOpen(true); }}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#F0B968] px-5 py-2.5 text-sm font-semibold text-[#101827] hover:bg-[#F5C980]"
              >
                Create an account / log in
              </button>}
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Saved Careers & Saved Opportunities */}
              <div className="lg:col-span-7 space-y-8">
                {/* Saved Careers */}
                <div className="rounded-2xl border border-[#34445A] bg-[#19263A] p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold text-[#F4F5F7]">
                      Saved Careers
                    </h3>
                    <span className="font-mono text-xs text-[#B6C0CD] tabular-nums">
                      {savedCareers.length} saved
                    </span>
                  </div>

                  {savedCareers.length === 0 ? (
                    <div className="mt-4 rounded-xl bg-[#19263A] p-5 text-sm text-[#B6C0CD]">
                      You have not saved any careers yet.{" "}
                      <button
                        type="button"
                        onClick={() => scrollToSection("careers")}
                        className="font-medium text-[#F0B968] hover:underline underline-offset-4"
                      >
                        Browse Career Matches
                      </button>{" "}
                      to add one to your map.
                    </div>
                  ) : (
                    <ul className="mt-5 divide-y divide-[#34445A]">
                      {savedCareers.map((career) => (
                        <li
                          key={career.id}
                          className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <div>
                            <h4 className="font-semibold text-base text-[#F4F5F7]">
                              {career.title}
                            </h4>
                            <p className="mt-1 text-sm text-[#B6C0CD]">
                              {career.nextStep}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${career.title} from My Path`}
                            onClick={() => toggleSaveCareer(career.id)}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#34445A] text-[#B6C0CD] hover:border-[#F0B968] hover:text-[#F4F5F7] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Saved Opportunities */}
                <div className="rounded-2xl border border-[#34445A] bg-[#19263A] p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold text-[#F4F5F7]">
                      Saved Opportunities
                    </h3>
                    <span className="font-mono text-xs text-[#B6C0CD] tabular-nums">
                      {savedOpportunities.length} saved
                    </span>
                  </div>

                  {savedOpportunities.length === 0 ? (
                    <div className="mt-4 rounded-xl bg-[#19263A] p-5 text-sm text-[#B6C0CD]">
                      No opportunities saved yet.{" "}
                      <button
                        type="button"
                        onClick={() => scrollToSection("opportunities")}
                        className="font-medium text-[#F0B968] hover:underline underline-offset-4"
                      >
                        Explore Opportunities
                      </button>{" "}
                      to keep official links handy here.
                    </div>
                  ) : (
                    <ul className="mt-5 divide-y divide-[#34445A]">
                      {savedOpportunities.map((opp) => (
                        <li
                          key={opp.id}
                          className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <div>
                            <a
                              href={opp.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-base text-[#F0B968] hover:underline underline-offset-4"
                            >
                              <span>{opp.name}</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                            <p className="mt-1 text-sm text-[#B6C0CD]">
                              {opp.note}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${opp.name} from My Path`}
                            onClick={() => toggleSaveOpportunity(opp.id)}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#34445A] text-[#B6C0CD] hover:border-[#F0B968] hover:text-[#F4F5F7] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Right Column: Simple Next-Step Checklist + Guide status */}
              <div className="lg:col-span-5 space-y-8">
                <div className="rounded-2xl border border-[#34445A] bg-[#19263A]/45 p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold text-[#F4F5F7]">
                      Next-Step Checklist
                    </h3>
                    <span className="font-mono text-xs text-[#F0B968] tabular-nums">
                      {completedCount} / {checklistItems.length} done
                    </span>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {checklistItems.map((item) => {
                      const checked = state.completedChecklistIds.includes(item.id);
                      return (
                        <li key={item.id}>
                          <label className="flex items-start gap-3 rounded-xl border border-[#34445A] bg-[#19263A] p-4 cursor-pointer hover:border-[#34445A] transition-colors">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleChecklistItem(item.id)}
                              className="mt-1 h-4 w-4 rounded border-[#F0B968] text-[#F0B968] focus:ring-[#7CCFD0]"
                            />
                            <div>
                              <span
                                className={`block text-sm font-medium ${
                                  checked
                                    ? "line-through text-[#B6C0CD]"
                                    : "text-[#F4F5F7]"
                                }`}
                              >
                                {item.label}
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-[#B6C0CD]">
                                {item.detail}
                              </span>
                            </div>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#34445A] bg-[#19263A] p-6 sm:p-7">
                  <p className="font-mono text-xs text-[#F0B968]">
                    Pathway Reflection
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F5F7]">
                    Your guide is getting ready
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">
                    The optional Pathway Guide is paused for this version. Your saved interests, careers, and next steps stay on this device.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      {currentPage !== "home" && <footer className="border-t border-[#34445A] bg-[#101827] text-[#F4F5F7] py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <p className="font-mono text-xs tracking-wide text-[#34445A]">
              Pathlight · InnovateHER · Education &amp; Opportunity
            </p>
            <p className="mt-3 font-display text-2xl sm:text-3xl text-[#F4F5F7]">
              A starting point, never a limit.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm text-[#F4F5F7]"
          >
            <a href="/explore" className="hover:text-white transition-colors">
              Explore
            </a>
            <a href="/careers" className="hover:text-white transition-colors">
              Careers
            </a>
            <a href="/scholarships" className="hover:text-white transition-colors">
              Scholarships
            </a>
            <a href="/opportunities" className="hover:text-white transition-colors">
              Opportunities
            </a>
            <a href="/my-path" className="hover:text-white transition-colors">
              My Path
            </a>
          </nav>
        </div>
      </footer>}
    </div>
  );
}




