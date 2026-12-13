import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  ExternalLink,
  Loader2,
  Menu,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import PathlightScrollStory from "./components/PathlightScrollStory";
import CountryCombobox from "./components/CountryCombobox";
import {
  CAREER_OFFICIAL_FACTS,
  findCountryProfile,
  getCareerOutlookForCountry,
  type CountryProfile,
} from "./data/countryAndSourceData";
import {
  EXTRACURRICULAR_OPPORTUNITIES,
  OPPORTUNITY_CATEGORY_LABELS,
  rankOpportunitiesForUser,
  type OpportunityCategory,
  type OpportunityCostTier,
  type OpportunityStatus,
} from "./data/extracurricularData";
import {
  CAREERS_CATALOG,
  INTEREST_OPTIONS,
  WOMEN_ROLE_MODELS,
  type InterestId,
} from "./data/pathlightData";

const GUEST_STORAGE_KEY = "pathlight.guestState.v1";
const LEGACY_STORAGE_KEY = "pathlight.savedState.v1";
const ACCOUNT_CACHE_KEY = "pathlight.accountSessionCache.v1";

export interface SavedScholarshipItem {
  id: string;
  name: string;
  provider: string;
  country: string;
  eligibility: string;
  deadline: string;
  url: string;
  sourceCitation: string;
  savedAt: string;
}

type PreferredFormatValue = "" | "Online" | "In-person" | "Hybrid";

interface PersistedState {
  selectedInterests: InterestId[];
  profile: {
    interests: string;
    skills: string;
    strengths: string;
    achievements: string;
  };
  selectedCountry: string;
  ageGroup: string;
  academicLevel: string;
  preferredFormat: PreferredFormatValue;
  savedCareerIds: string[];
  savedOpportunityIds: string[];
  savedScholarships: SavedScholarshipItem[];
  completedChecklistIds: string[];
}

const DEFAULT_STATE: PersistedState = {
  selectedInterests: [],
  profile: { interests: "", skills: "", strengths: "", achievements: "" },
  selectedCountry: "",
  ageGroup: "",
  academicLevel: "",
  preferredFormat: "",
  savedCareerIds: [],
  savedOpportunityIds: [],
  savedScholarships: [],
  completedChecklistIds: [],
};

interface CountryContextInfo {
  found: boolean;
  name?: string;
  iso2?: string;
  iso3?: string;
  region?: string;
  incomeLevel?: string;
  capitalCity?: string;
  tertiaryEnrollmentPct?: number;
  tertiaryYear?: string;
  rdPctGdp?: number;
  rdYear?: string;
  sourceName?: string;
  sourceUrl?: string;
}

interface ScholarshipDeadlineItem {
  id: string;
  name: string;
  providerName: string;
  hostCountry: string;
  deadlineDate: string;
  daysUntil: number;
  approximate: boolean;
  eligibilitySummary: string;
  url: string;
  providerUrl?: string | null;
  sourceReferenceUrl: string;
  linkStatus: "verified" | "provider_fallback" | "temporarily_unavailable" | "broken";
  linkNote?: string;
}

interface ScholarshipsFeedData {
  country: string | null;
  matchedNationality: boolean;
  scholarships: ScholarshipDeadlineItem[];
  totalMatching: number;
  fallback?: boolean;
  sourceName: string;
  sourceUrl: string;
}

interface LinkVerificationResult {
  status: "verified" | "temporarily_unavailable" | "broken";
  finalUrl: string;
  reason?: string;
}

const validPageSlugs = new Set(["explore", "careers", "scholarships", "opportunities", "my-path"]);
const currentPage = typeof window === "undefined"
  ? "home"
  : (validPageSlugs.has(window.location.pathname.split("/")[1] ?? "")
    ? window.location.pathname.split("/")[1]!
    : "home");

function sanitizeClientUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function sanitizePersistedState(rawInput: unknown): PersistedState {
  if (!rawInput || typeof rawInput !== "object") return DEFAULT_STATE;
  const parsed = rawInput as Partial<PersistedState>;
  const validInterests = new Set(INTEREST_OPTIONS.map((i) => i.id));
  const validCareers = new Set(CAREERS_CATALOG.map((c) => c.id));
  const validOpps = new Set(EXTRACURRICULAR_OPPORTUNITIES.map((o) => o.id));
  const rawFormat = parsed.preferredFormat;
  const preferredFormat: PreferredFormatValue =
    rawFormat === "Online" || rawFormat === "In-person" || rawFormat === "Hybrid"
      ? rawFormat
      : "";

  const savedScholarships: SavedScholarshipItem[] = Array.isArray(parsed.savedScholarships)
    ? parsed.savedScholarships
        .map((item): SavedScholarshipItem | null => {
          if (!item || typeof item !== "object") return null;
          const s = item as Partial<SavedScholarshipItem>;
          const safeUrl = sanitizeClientUrl(s.url);
          if (
            typeof s.id !== "string" ||
            s.id.length === 0 ||
            typeof s.name !== "string" ||
            s.name.length === 0 ||
            typeof s.provider !== "string" ||
            typeof s.country !== "string" ||
            typeof s.eligibility !== "string" ||
            typeof s.deadline !== "string" ||
            !safeUrl
          ) {
            return null;
          }
          return {
            id: s.id,
            name: s.name,
            provider: s.provider,
            country: s.country,
            eligibility: s.eligibility,
            deadline: s.deadline,
            url: safeUrl,
            sourceCitation: typeof s.sourceCitation === "string" ? s.sourceCitation : "",
            savedAt: typeof s.savedAt === "string" ? s.savedAt : "",
          };
        })
        .filter((item): item is SavedScholarshipItem => item !== null)
        .slice(0, 60)
    : [];

  return {
    selectedInterests: Array.isArray(parsed.selectedInterests)
      ? [...new Set(parsed.selectedInterests.filter((id): id is InterestId => validInterests.has(id)))]
      : [],
    profile: {
      interests: typeof parsed.profile?.interests === "string" ? parsed.profile.interests : "",
      skills: typeof parsed.profile?.skills === "string" ? parsed.profile.skills : "",
      strengths: typeof parsed.profile?.strengths === "string" ? parsed.profile.strengths : "",
      achievements: typeof parsed.profile?.achievements === "string" ? parsed.profile.achievements : "",
    },
    selectedCountry: typeof parsed.selectedCountry === "string" ? parsed.selectedCountry : "",
    ageGroup: typeof parsed.ageGroup === "string" ? parsed.ageGroup : "",
    academicLevel: typeof parsed.academicLevel === "string" ? parsed.academicLevel : "",
    preferredFormat,
    savedCareerIds: Array.isArray(parsed.savedCareerIds)
      ? [...new Set(parsed.savedCareerIds.filter((id): id is string => validCareers.has(id)))]
      : [],
    savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
      ? [...new Set(parsed.savedOpportunityIds.filter((id): id is string => validOpps.has(id)))]
      : [],
    savedScholarships,
    completedChecklistIds: Array.isArray(parsed.completedChecklistIds)
      ? [...new Set(parsed.completedChecklistIds.filter((id): id is string => typeof id === "string"))]
      : [],
  };
}

function mergePersistedStates(guestState: PersistedState, accountState: PersistedState): PersistedState {
  const scholarshipMap = new Map<string, SavedScholarshipItem>();
  for (const s of accountState.savedScholarships) scholarshipMap.set(s.id, s);
  for (const s of guestState.savedScholarships) {
    if (!scholarshipMap.has(s.id)) scholarshipMap.set(s.id, s);
  }

  return {
    selectedInterests: [...new Set([...accountState.selectedInterests, ...guestState.selectedInterests])],
    profile: {
      interests: accountState.profile.interests.trim() ? accountState.profile.interests : guestState.profile.interests,
      skills: accountState.profile.skills.trim() ? accountState.profile.skills : guestState.profile.skills,
      strengths: accountState.profile.strengths.trim() ? accountState.profile.strengths : guestState.profile.strengths,
      achievements: accountState.profile.achievements.trim() ? accountState.profile.achievements : guestState.profile.achievements,
    },
    selectedCountry: accountState.selectedCountry.trim() ? accountState.selectedCountry : guestState.selectedCountry,
    ageGroup: accountState.ageGroup.trim() ? accountState.ageGroup : guestState.ageGroup,
    academicLevel: accountState.academicLevel.trim() ? accountState.academicLevel : guestState.academicLevel,
    preferredFormat: accountState.preferredFormat || guestState.preferredFormat,
    savedCareerIds: [...new Set([...accountState.savedCareerIds, ...guestState.savedCareerIds])],
    savedOpportunityIds: [...new Set([...accountState.savedOpportunityIds, ...guestState.savedOpportunityIds])],
    savedScholarships: [...scholarshipMap.values()],
    completedChecklistIds: [...new Set([...accountState.completedChecklistIds, ...guestState.completedChecklistIds])],
  };
}

function hasMeaningfulState(s: PersistedState): boolean {
  return Boolean(
    s.selectedInterests.length ||
    s.profile.interests.trim() ||
    s.profile.skills.trim() ||
    s.profile.strengths.trim() ||
    s.profile.achievements.trim() ||
    s.selectedCountry.trim() ||
    s.ageGroup.trim() ||
    s.academicLevel.trim() ||
    s.preferredFormat ||
    s.savedCareerIds.length ||
    s.savedOpportunityIds.length ||
    s.savedScholarships.length ||
    s.completedChecklistIds.length
  );
}

function statesAreEqual(a: PersistedState, b: PersistedState): boolean {
  return JSON.stringify(sanitizePersistedState(a)) === JSON.stringify(sanitizePersistedState(b));
}

function summarizeStateItems(s: PersistedState): string {
  const parts: string[] = [];
  const hasWritten = Boolean(
    s.profile.interests.trim() || s.profile.skills.trim() || s.profile.strengths.trim() || s.profile.achievements.trim()
  );
  if (s.selectedInterests.length || hasWritten) {
    parts.push(
      s.selectedInterests.length
        ? `${s.selectedInterests.length} interest${s.selectedInterests.length === 1 ? "" : "s"}${hasWritten ? " + notes" : ""}`
        : "written profile"
    );
  }
  if (s.selectedCountry.trim()) parts.push(s.selectedCountry.trim());
  if (s.savedCareerIds.length) parts.push(`${s.savedCareerIds.length} career${s.savedCareerIds.length === 1 ? "" : "s"}`);
  if (s.savedScholarships.length) parts.push(`${s.savedScholarships.length} scholarship${s.savedScholarships.length === 1 ? "" : "s"}`);
  if (s.savedOpportunityIds.length) parts.push(`${s.savedOpportunityIds.length} opportunit${s.savedOpportunityIds.length === 1 ? "y" : "ies"}`);
  return parts.join(" · ") || "Saved exploration notes";
}

function loadGuestState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) return sanitizePersistedState(JSON.parse(raw));
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const migrated = sanitizePersistedState(JSON.parse(legacy));
      window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(migrated));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    }
    return DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

function saveGuestState(nextState: PersistedState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(nextState));
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function clearGuestState() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function loadAccountCache(): { username: string; state: PersistedState } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ACCOUNT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { username?: unknown; state?: unknown };
    if (typeof parsed.username !== "string" || !parsed.username) return null;
    return {
      username: parsed.username,
      state: sanitizePersistedState(parsed.state),
    };
  } catch {
    return null;
  }
}

function saveAccountCache(username: string, nextState: PersistedState) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      ACCOUNT_CACHE_KEY,
      JSON.stringify({ username, state: nextState })
    );
  } catch {
    // Ignore sessionStorage quota errors gracefully
  }
}

function clearAccountCache() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(ACCOUNT_CACHE_KEY);
  } catch {
    // Ignore sessionStorage errors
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

export default function App() {
  const initialSessionCache = useMemo(() => loadAccountCache(), []);
  const [state, setState] = useState<PersistedState>(() =>
    initialSessionCache ? initialSessionCache.state : loadGuestState()
  );
  const [showAllCareers, setShowAllCareers] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [countryContext, setCountryContext] = useState<CountryContextInfo | null>(null);
  const [countryContextLoading, setCountryContextLoading] = useState(false);
  const [scholarshipsFeed, setScholarshipsFeed] = useState<ScholarshipsFeedData | null>(null);
  const [scholarshipsLoading, setScholarshipsLoading] = useState(false);
  const [featuredLinkStatuses, setFeaturedLinkStatuses] = useState<Record<string, LinkVerificationResult>>({});
  const [onboardingBannerVisible, setOnboardingBannerVisible] = useState(true);

  const isProfileCompleted = useMemo(() => {
    return (
      state.selectedInterests.length > 0 ||
      state.profile.interests.trim().length > 0 ||
      state.profile.skills.trim().length > 0 ||
      state.profile.strengths.trim().length > 0 ||
      state.profile.achievements.trim().length > 0
    );
  }, [state.selectedInterests, state.profile]);

  // Opportunity discovery filter state
  const [oppSearch, setOppSearch] = useState("");
  const [oppCategory, setOppCategory] = useState<OpportunityCategory | "all">("all");
  const [oppSubject, setOppSubject] = useState<string>("all");
  const [oppLocationScope, setOppLocationScope] = useState<"all" | "botswana" | "online" | "country-match">("all");
  const [oppCost, setOppCost] = useState<"all" | OpportunityCostTier>("all");
  const [oppStatus, setOppStatus] = useState<"all" | OpportunityStatus>("all");
  const [showAllOpportunities, setShowAllOpportunities] = useState(false);
  const [showAllDirectoryOpps, setShowAllDirectoryOpps] = useState(false);
  const [oppRefreshNotice, setOppRefreshNotice] = useState<string | null>(null);

  const [guideRequested, setGuideRequested] = useState(() =>
    hasMeaningfulState(initialSessionCache ? initialSessionCache.state : loadGuestState())
  );
  const [guideUpdatedAt, setGuideUpdatedAt] = useState<string | null>(null);
  const [account, setAccount] = useState<{ username: string } | null>(
    initialSessionCache ? { username: initialSessionCache.username } : null
  );
  const [authResolved, setAuthResolved] = useState(false);
  const [accountSyncReady, setAccountSyncReady] = useState(false);
  const [accountSyncNotice, setAccountSyncNotice] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<"login" | "register">("register");
  const [accountUsername, setAccountUsername] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountError, setAccountError] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [transferGuestOnRegister, setTransferGuestOnRegister] = useState(true);
  const [pendingGuestTransfer, setPendingGuestTransfer] = useState<{
    username: string;
    guestState: PersistedState;
    remoteState: PersistedState;
    remoteHasData: boolean;
  } | null>(null);

  const latestStateRef = useRef(state);
  latestStateRef.current = state;
  const accountRef = useRef(account);
  accountRef.current = account;
  const authResolvedRef = useRef(authResolved);
  authResolvedRef.current = authResolved;
  const accountSyncReadyRef = useRef(accountSyncReady);
  accountSyncReadyRef.current = accountSyncReady;
  const dirtyServerSyncRef = useRef(false);

  const syncUserStateToServerAsync = useCallback(async (nextState: PersistedState) => {
    const activeAccount = accountRef.current;
    if (!activeAccount) return;
    saveAccountCache(activeAccount.username, nextState);
    try {
      const response = await fetch("/api/user-state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({ state: nextState }),
      });
      if (response.ok) {
        dirtyServerSyncRef.current = false;
      }
    } catch {
      // Keep session cache; next sync attempt will retry
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { user?: { username: string } | null; state?: unknown }) => {
        if (cancelled) return;
        const user = data.user ?? null;
        if (user) {
          const remoteState = data.state ? sanitizePersistedState(data.state) : DEFAULT_STATE;
          setAccount(user);
          setState(remoteState);
          saveAccountCache(user.username, remoteState);
          setGuideRequested(hasMeaningfulState(remoteState));
          dirtyServerSyncRef.current = false;
          setAccountSyncReady(true);
        } else {
          clearAccountCache();
          const guest = loadGuestState();
          setAccount(null);
          setAccountSyncReady(false);
          setState(guest);
          setGuideRequested(hasMeaningfulState(guest));
          dirtyServerSyncRef.current = false;
        }
        setAuthResolved(true);
      })
      .catch(() => {
        if (cancelled) return;
        const cached = loadAccountCache();
        if (cached) {
          setAccount({ username: cached.username });
          setState(cached.state);
          setAccountSyncReady(false);
        } else {
          setAccount(null);
          setAccountSyncReady(false);
          setState(loadGuestState());
        }
        setAuthResolved(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authResolved) return;
    if (!account) {
      saveGuestState(state);
      return;
    }
    if (!accountSyncReady) return;
    saveAccountCache(account.username, state);
    dirtyServerSyncRef.current = true;
    const timer = window.setTimeout(() => {
      void syncUserStateToServerAsync(state);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [authResolved, account, accountSyncReady, state, syncUserStateToServerAsync]);

  useEffect(() => {
    const flushOnLeave = () => {
      if (accountRef.current && accountSyncReadyRef.current && dirtyServerSyncRef.current) {
        void syncUserStateToServerAsync(latestStateRef.current);
      } else if (authResolvedRef.current && !accountRef.current) {
        saveGuestState(latestStateRef.current);
      }
    };
    window.addEventListener("pagehide", flushOnLeave);
    return () => window.removeEventListener("pagehide", flushOnLeave);
  }, [syncUserStateToServerAsync]);

  const submitAccount = async (event: FormEvent) => {
    event.preventDefault();
    setAccountBusy(true);
    setAccountError("");
    const guestSnapshot = loadGuestState();
    const hasGuestData = hasMeaningfulState(guestSnapshot);

    try {
      const payload =
        accountMode === "register" && hasGuestData && transferGuestOnRegister
          ? { username: accountUsername, password: accountPassword, initialState: guestSnapshot }
          : { username: accountUsername, password: accountPassword };

      const response = await fetch(`/api/auth/${accountMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        user?: { username: string };
        state?: unknown;
        error?: string;
      };
      if (!response.ok || !data.user) {
        setAccountError(data.error ?? "Unable to access your account.");
        return;
      }

      const appliedState = data.state ? sanitizePersistedState(data.state) : DEFAULT_STATE;
      setAccount(data.user);
      setState(appliedState);
      saveAccountCache(data.user.username, appliedState);
      setGuideRequested(hasMeaningfulState(appliedState));
      dirtyServerSyncRef.current = false;
      setAccountSyncReady(true);
      setAccountPassword("");
      setAccountOpen(false);

      if (accountMode === "register") {
        if (hasGuestData && transferGuestOnRegister) {
          clearGuestState();
          setAccountSyncNotice(`Account created and your guest progress was transferred to ${data.user.username}.`);
        } else {
          setAccountSyncNotice(`Signed in as ${data.user.username}.`);
        }
      } else if (hasGuestData && !statesAreEqual(guestSnapshot, appliedState)) {
        setPendingGuestTransfer({
          username: data.user.username,
          guestState: guestSnapshot,
          remoteState: appliedState,
          remoteHasData: hasMeaningfulState(appliedState),
        });
      } else {
        setAccountSyncNotice(`Welcome back, ${data.user.username}. Your saved account data is loaded.`);
      }
    } catch {
      setAccountError("Could not reach Pathlight. Check that the website is running.");
    } finally {
      setAccountBusy(false);
    }
  };

  const resolveGuestTransfer = async (choice: "merge" | "account-only" | "account-only-clear-guest") => {
    if (!pendingGuestTransfer) return;
    const { username, guestState, remoteState } = pendingGuestTransfer;
    setAccountBusy(true);
    try {
      if (choice === "merge") {
        const merged = mergePersistedStates(guestState, remoteState);
        setState(merged);
        saveAccountCache(username, merged);
        setGuideRequested(hasMeaningfulState(merged));
        await syncUserStateToServerAsync(merged);
        clearGuestState();
        setAccountSyncNotice(`Merged your guest progress into ${username}.`);
      } else {
        setState(remoteState);
        saveAccountCache(username, remoteState);
        setGuideRequested(hasMeaningfulState(remoteState));
        if (choice === "account-only-clear-guest") {
          clearGuestState();
        }
        setAccountSyncNotice(`Loaded saved progress for ${username}.`);
      }
      setPendingGuestTransfer(null);
    } finally {
      setAccountBusy(false);
    }
  };

  const logout = async () => {
    if (accountRef.current && accountSyncReadyRef.current && dirtyServerSyncRef.current) {
      await syncUserStateToServerAsync(latestStateRef.current);
    }
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    clearAccountCache();
    dirtyServerSyncRef.current = false;
    setAccountSyncReady(false);
    setAccount(null);
    setPendingGuestTransfer(null);
    setShowAllCareers(false);
    setShowAllOpportunities(false);
    setShowAllDirectoryOpps(false);
    setAccountSyncNotice("Signed out. Switched back to browser-only guest mode.");
    const guest = loadGuestState();
    setState(guest);
    setGuideRequested(hasMeaningfulState(guest));
    setGuideUpdatedAt(null);
  };

  useEffect(() => {
    const selected = state.selectedCountry.trim();
    if (!selected) {
      setCountryContext(null);
      setCountryContextLoading(false);
      return;
    }
    let cancelled = false;
    setCountryContextLoading(true);
    fetch(`/api/country-context?country=${encodeURIComponent(selected)}`)
      .then((res) => res.json())
      .then((data: CountryContextInfo) => {
        if (!cancelled) setCountryContext(data);
      })
      .catch(() => {
        if (!cancelled) setCountryContext(null);
      })
      .finally(() => {
        if (!cancelled) setCountryContextLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [state.selectedCountry]);

  useEffect(() => {
    if (currentPage !== "scholarships" && currentPage !== "my-path" && currentPage !== "home") {
      return;
    }
    const selected = state.selectedCountry.trim();
    let cancelled = false;
    setScholarshipsLoading(true);
    const query = selected ? `?country=${encodeURIComponent(selected)}` : "";
    fetch(`/api/scholarships-feed${query}`)
      .then((res) => res.json())
      .then((data: ScholarshipsFeedData) => {
        if (!cancelled) setScholarshipsFeed(data);
      })
      .catch(() => {
        if (!cancelled) setScholarshipsFeed(null);
      })
      .finally(() => {
        if (!cancelled) setScholarshipsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [state.selectedCountry]);

  const selectedCountryProfile = useMemo(
    () => findCountryProfile(state.selectedCountry),
    [state.selectedCountry]
  );

  useEffect(() => {
    if (currentPage !== "scholarships" && currentPage !== "my-path" && currentPage !== "home") {
      return;
    }
    if (!selectedCountryProfile) {
      setFeaturedLinkStatuses({});
      return;
    }
    const urlsToCheck = [
      selectedCountryProfile.aid.officialUrl,
      selectedCountryProfile.aid.secondaryUrl,
    ].filter((u): u is string => Boolean(u));
    if (!urlsToCheck.length) return;
    let cancelled = false;
    fetch("/api/check-links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls: urlsToCheck }),
    })
      .then((res) => res.json())
      .then((data: { results?: Record<string, LinkVerificationResult> }) => {
        if (!cancelled && data.results) {
          setFeaturedLinkStatuses(data.results);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedCountryProfile]);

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
    () => EXTRACURRICULAR_OPPORTUNITIES.filter((o) => state.savedOpportunityIds.includes(o.id)),
    [state.savedOpportunityIds]
  );

  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    EXTRACURRICULAR_OPPORTUNITIES.forEach((opp) => {
      opp.subjects.forEach((subj) => set.add(subj));
    });
    return [...set].sort((a, b) => a.localeCompare(b));
  }, []);

  const topCareerMatchesForRanking = useMemo(() => {
    const ranked = rankCareersForProfile(state.selectedInterests, state.profile, true).careers;
    return ranked
      .filter((c) => c.matchCount > 0 || state.savedCareerIds.includes(c.id))
      .slice(0, 6);
  }, [state.selectedInterests, state.profile, state.savedCareerIds]);

  const hasInterestSignals = Boolean(
    state.selectedInterests.length > 0 ||
    profileText.trim().length > 0 ||
    state.savedCareerIds.length > 0
  );

  const rankedOpportunities = useMemo(
    () =>
      rankOpportunitiesForUser(EXTRACURRICULAR_OPPORTUNITIES, {
        selectedInterests: state.selectedInterests,
        interestsText: state.profile.interests,
        skillsText: [state.profile.skills, state.profile.strengths].join(" "),
        achievementsText: state.profile.achievements,
        profileText,
        careerMatches: topCareerMatchesForRanking,
        selectedCountry: state.selectedCountry,
        ageGroup: state.ageGroup,
        academicLevel: state.academicLevel,
        preferredFormat: state.preferredFormat,
      }),
    [
      state.selectedInterests,
      state.profile.interests,
      state.profile.skills,
      state.profile.strengths,
      state.profile.achievements,
      profileText,
      topCareerMatchesForRanking,
      state.selectedCountry,
      state.ageGroup,
      state.academicLevel,
      state.preferredFormat,
    ]
  );

  const recommendedOpportunityCount = useMemo(
    () => rankedOpportunities.filter((opp) => opp.isRecommendedMatch).length,
    [rankedOpportunities]
  );

  const hasActiveOppFilters = Boolean(
    oppSearch.trim() ||
    oppCategory !== "all" ||
    oppSubject !== "all" ||
    oppLocationScope !== "all" ||
    state.preferredFormat ||
    oppCost !== "all" ||
    oppStatus !== "all" ||
    state.ageGroup ||
    state.academicLevel
  );

  const isFilteringToTailoredMatches =
    hasInterestSignals &&
    !showAllDirectoryOpps &&
    !oppSearch.trim() &&
    oppCategory === "all" &&
    oppSubject === "all";

  const filteredOpportunities = useMemo(() => {
    const q = oppSearch.trim().toLowerCase();
    const countryLower = state.selectedCountry.trim().toLowerCase();
    const numericAge = state.ageGroup ? Number(state.ageGroup) : NaN;

    return rankedOpportunities.filter((opp) => {
      if (isFilteringToTailoredMatches && !opp.isRecommendedMatch) {
        return false;
      }

      if (q) {
        const haystack = [
          opp.name,
          opp.organizer,
          opp.summary,
          opp.categoryLabel,
          opp.countryScope,
          opp.locationDetail,
          ...opp.subjects,
          ...opp.keywords,
          ...opp.matchedInterestsList,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (oppCategory !== "all" && opp.category !== oppCategory) return false;
      if (oppSubject !== "all" && !opp.subjects.includes(oppSubject)) return false;
      if (state.preferredFormat && opp.locationFormat !== state.preferredFormat) return false;
      if (oppCost !== "all" && opp.costTier !== oppCost) return false;
      if (oppStatus !== "all" && opp.status !== oppStatus) return false;

      if (oppLocationScope === "botswana" && opp.botswanaEligible !== "yes") return false;
      if (oppLocationScope === "online" && opp.locationFormat !== "Online") return false;
      if (oppLocationScope === "country-match") {
        if (countryLower.includes("botswana")) {
          if (opp.botswanaEligible !== "yes") return false;
        } else if (countryLower === "united states" || countryLower === "usa" || countryLower === "us") {
          if (!opp.countryScope.toLowerCase().includes("united states") && opp.botswanaEligible !== "yes") return false;
        } else if (countryLower) {
          if (opp.botswanaEligible !== "yes" && !opp.countryScope.toLowerCase().includes(countryLower)) return false;
        }
      }

      if (state.academicLevel && !opp.academicLevels.includes(state.academicLevel as never)) {
        return false;
      }
      if (!Number.isNaN(numericAge)) {
        if (opp.minAge !== undefined && numericAge < opp.minAge) return false;
        if (opp.maxAge !== undefined && numericAge > opp.maxAge) return false;
      }

      return true;
    });
  }, [
    rankedOpportunities,
    isFilteringToTailoredMatches,
    oppSearch,
    oppCategory,
    oppSubject,
    oppLocationScope,
    state.preferredFormat,
    oppCost,
    oppStatus,
    state.selectedCountry,
    state.academicLevel,
    state.ageGroup,
  ]);

  const displayedOpportunities = useMemo(
    () => (showAllOpportunities ? filteredOpportunities : filteredOpportunities.slice(0, 9)),
    [filteredOpportunities, showAllOpportunities]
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

    state.savedScholarships.forEach((sch) => {
      items.push({
        id: `sch-step-${sch.id}`,
        label: `Prepare eligibility & documents for ${sch.name}`,
        detail: `Provider: ${sch.provider} · Deadline: ${sch.deadline}`,
      });
    });

    savedOpportunities.forEach((opp) => {
      items.push({
        id: `opp-step-${opp.id}`,
        label: `Confirm dates and eligibility for ${opp.name}`,
        detail: `${opp.deadlineText} · ${opp.costTier}`,
      });
    });

    if (savedCareers.length === 0 && savedOpportunities.length === 0 && state.savedScholarships.length === 0) {
      items.push({
        id: "step-save-one",
        label: "Save a career, scholarship, or opportunity to your map",
        detail: "Saving adds concrete next steps and deadlines right here to your checklist.",
      });
    }

    items.push({
      id: "step-share-curiosity",
      label: "Talk with a teacher, mentor, or friend about one curiosity you picked",
      detail: "Sharing one question out loud often opens unexpected doors.",
    });

    return items;
  }, [savedCareers, savedOpportunities, state.savedScholarships]);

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

  const isScholarshipSaved = (scholarshipId: string) =>
    state.savedScholarships.some((item) => item.id === scholarshipId);

  const toggleSaveScholarship = (item: Omit<SavedScholarshipItem, "savedAt">) => {
    setState((prev) => {
      const exists = prev.savedScholarships.some((s) => s.id === item.id);
      return {
        ...prev,
        savedScholarships: exists
          ? prev.savedScholarships.filter((s) => s.id !== item.id)
          : [{ ...item, savedAt: new Date().toISOString().slice(0, 10) }, ...prev.savedScholarships],
      };
    });
  };

  const removeSavedScholarship = (scholarshipId: string) => {
    setState((prev) => ({
      ...prev,
      savedScholarships: prev.savedScholarships.filter((s) => s.id !== scholarshipId),
    }));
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

  const handleStartOver = async () => {
    setState(DEFAULT_STATE);
    setShowAllCareers(false);
    setShowAllOpportunities(false);
    setShowAllDirectoryOpps(false);
    setCountryContext(null);
    setGuideRequested(false);
    setGuideUpdatedAt(null);
    if (accountRef.current && accountSyncReadyRef.current) {
      saveAccountCache(accountRef.current.username, DEFAULT_STATE);
      await syncUserStateToServerAsync(DEFAULT_STATE);
    } else {
      clearGuestState();
    }
  };

  const navigateToPage = async (targetPath: string) => {
    setMobileNavOpen(false);
    if (accountRef.current && accountSyncReadyRef.current) {
      await syncUserStateToServerAsync(latestStateRef.current);
    } else if (authResolvedRef.current) {
      saveGuestState(latestStateRef.current);
    }
    window.location.assign(targetPath);
  };

  const handleNavLinkClick = (event: MouseEvent<HTMLAnchorElement>, targetPath: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    void navigateToPage(targetPath);
  };

  const scrollToSection = (sectionId: string) => {
    void navigateToPage(`/${sectionId}`);
  };

  const setSelectedCountry = (country: string) => {
    setState((prev) => ({ ...prev, selectedCountry: country }));
  };

  const handleSubmitExploreToCareers = () => {
    void navigateToPage("/careers");
  };

  const selectedInterestLabels = useMemo(
    () => INTEREST_OPTIONS.filter((i) => state.selectedInterests.includes(i.id)).map((i) => i.label),
    [state.selectedInterests]
  );

  const completedCount = checklistItems.filter((item) =>
    state.completedChecklistIds.includes(item.id)
  ).length;

  const buildCountryAidScholarshipItem = (profile: CountryProfile): Omit<SavedScholarshipItem, "savedAt"> => {
    const check = featuredLinkStatuses[profile.aid.officialUrl];
    return {
      id: `country-aid-${profile.code}`,
      name: profile.aid.programName,
      provider: profile.aid.agency,
      country: profile.name,
      eligibility: profile.aid.eligibility[0] ?? "Confirm citizenship and academic criteria on official portal.",
      deadline: "Check official cycle dates on portal",
      url: check?.status === "verified" ? check.finalUrl : profile.aid.officialUrl,
      sourceCitation: profile.aid.sourceCitation,
    };
  };

  const buildFeedScholarshipItem = (item: ScholarshipDeadlineItem): Omit<SavedScholarshipItem, "savedAt"> => ({
    id: `feed-${item.id}`,
    name: item.name,
    provider: item.providerName,
    country: `Study in ${item.hostCountry}`,
    eligibility: item.eligibilitySummary,
    deadline: `${item.deadlineDate}${item.approximate ? " (approx. cycle)" : ""}`,
    url: item.url,
    sourceCitation: "Official provider via DegreeStep deadline schedule",
  });

  return (
    <div id="top" className={`page-shell page-${currentPage} min-h-screen bg-[#101827] text-[#F4F5F7]`}>
      {/* Sticky Top Bar — Strictly 3 zones: Wordmark | 4 Nav Links | 1 Primary CTA */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border border-[#34445A] bg-[#101827]/82 px-4 py-2.5 shadow-[0_12px_40px_rgba(30,51,42,.22)] backdrop-blur-xl sm:gap-6 sm:px-6">
          <a
            href="/"
            onClick={(e) => handleNavLinkClick(e, "/")}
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
              onClick={(e) => handleNavLinkClick(e, "/explore")}
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Explore
            </a>
            <a
              href="/careers"
              onClick={(e) => handleNavLinkClick(e, "/careers")}
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Careers
            </a>
            <a
              href="/scholarships"
              onClick={(e) => handleNavLinkClick(e, "/scholarships")}
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Scholarships
            </a>
            <a
              href="/opportunities"
              onClick={(e) => handleNavLinkClick(e, "/opportunities")}
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Opportunities
            </a>
            <a
              href="/my-path"
              onClick={(e) => handleNavLinkClick(e, "/my-path")}
              className="hover:text-[#F0B968] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              My Path
            </a>
            {account ? (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  void logout();
                }}
                className="py-1.5 text-[#F0B968]"
              >
                Log out ({account.username})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setAccountMode("login");
                  setAccountOpen(true);
                }}
                className="py-1.5 text-[#F0B968]"
              >
                Log in / create account
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {account ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="hidden sm:inline-flex items-center gap-2 text-sm text-[#B6C0CD] hover:text-[#F4F5F7]"
              >
                <UserRound className="h-4 w-4 text-[#7CCFD0]" aria-hidden="true" />
                <span>{account.username} · Log out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAccountMode("login");
                  setAccountOpen(true);
                }}
                className="hidden sm:inline-flex text-sm text-[#B6C0CD] hover:text-[#F4F5F7]"
              >
                Guest · Log in
              </button>
            )}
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
              onClick={(e) => handleNavLinkClick(e, "/explore")}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              Explore
            </a>
            <a
              href="/careers"
              onClick={(e) => handleNavLinkClick(e, "/careers")}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              Careers
            </a>
            <a
              href="/scholarships"
              onClick={(e) => handleNavLinkClick(e, "/scholarships")}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap"
            >
              Scholarships
            </a>
            <a
              href="/opportunities"
              onClick={(e) => handleNavLinkClick(e, "/opportunities")}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              Opportunities
            </a>
            <a
              href="/my-path"
              onClick={(e) => handleNavLinkClick(e, "/my-path")}
              className="py-1.5 hover:text-[#F0B968] whitespace-nowrap shrink-0"
            >
              My Path
            </a>
            {account ? (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  void logout();
                }}
                className="py-1.5 text-[#F0B968]"
              >
                Log out ({account.username})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setAccountMode("login");
                  setAccountOpen(true);
                }}
                className="py-1.5 text-[#F0B968]"
              >
                Log in / create account
              </button>
            )}
          </nav>
        )}
      </header>

      {accountSyncNotice && currentPage !== "home" && (
        <div className="fixed bottom-4 right-4 z-40 max-w-sm rounded-2xl border border-[#34445A] bg-[#19263A] px-4 py-3 text-xs text-[#F4F5F7] shadow-2xl flex items-start justify-between gap-3">
          <p className="leading-relaxed text-[#B6C0CD]">{accountSyncNotice}</p>
          <button
            type="button"
            onClick={() => setAccountSyncNotice(null)}
            aria-label="Dismiss status notice"
            className="text-[#B6C0CD] hover:text-[#F4F5F7] shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {accountOpen && (() => {
        const guestPreview = !account ? loadGuestState() : DEFAULT_STATE;
        const hasGuestPreview = !account && hasMeaningfulState(guestPreview);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#101827]/85 p-4 backdrop-blur-sm"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setAccountOpen(false);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="account-heading"
              className="w-full max-w-md rounded-3xl border border-[#34445A] bg-[#19263A] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#F0B968]">Pathlight account</p>
                  <h2 id="account-heading" className="mt-2 font-display text-3xl font-semibold">
                    {accountMode === "register" ? "Create a username" : "Welcome back"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAccountOpen(false)}
                  aria-label="Close"
                  className="rounded-full p-2 text-[#B6C0CD] hover:bg-[#22324A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#B6C0CD]">
                Signing in saves your interests, country selection, saved careers, scholarships, opportunities, and roadmap to your Pathlight account so they restore across sessions and devices.
              </p>

              {hasGuestPreview && (
                <div className="mt-4 rounded-2xl border border-[#34445A] bg-[#22324A] p-3.5 text-xs leading-relaxed">
                  <p className="font-semibold text-[#7CCFD0]">Guest progress found on this browser</p>
                  <p className="mt-1 text-[#B6C0CD]">{summarizeStateItems(guestPreview)}</p>
                  {accountMode === "register" ? (
                    <label className="mt-2.5 flex items-start gap-2.5 text-[#F4F5F7] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={transferGuestOnRegister}
                        onChange={(e) => setTransferGuestOnRegister(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-[#F0B968] text-[#F0B968]"
                      />
                      <span>Transfer my guest progress to this new account</span>
                    </label>
                  ) : (
                    <p className="mt-1.5 text-[#B6C0CD]">
                      After logging in, Pathlight will let you choose whether to transfer this guest progress or load only your saved account data.
                    </p>
                  )}
                </div>
              )}

              <form className="mt-6 space-y-4" onSubmit={submitAccount}>
                <label className="block text-sm font-medium">
                  Username
                  <input
                    autoComplete="username"
                    required
                    minLength={3}
                    maxLength={24}
                    value={accountUsername}
                    onChange={(event) => setAccountUsername(event.target.value)}
                    className="mt-2 min-h-12 w-full rounded-xl border border-[#34445A] bg-[#101827] px-4"
                    placeholder="letters, numbers, underscores"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Password
                  <input
                    autoComplete={accountMode === "register" ? "new-password" : "current-password"}
                    required
                    minLength={accountMode === "register" ? 10 : 1}
                    maxLength={128}
                    type="password"
                    value={accountPassword}
                    onChange={(event) => setAccountPassword(event.target.value)}
                    className="mt-2 min-h-12 w-full rounded-xl border border-[#34445A] bg-[#101827] px-4"
                    placeholder={accountMode === "register" ? "At least 10 characters" : "Your password"}
                  />
                </label>
                {accountError && (
                  <p role="alert" className="text-sm text-rose-300">
                    {accountError}
                  </p>
                )}
                <button
                  disabled={accountBusy}
                  className="w-full rounded-xl bg-[#F0B968] px-5 py-3 font-semibold text-[#101827] disabled:opacity-60"
                >
                  {accountBusy ? "Please wait…" : accountMode === "register" ? "Create account" : "Log in"}
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  setAccountMode(accountMode === "register" ? "login" : "register");
                  setAccountError("");
                }}
                className="mt-4 text-sm text-[#F0B968] underline underline-offset-4"
              >
                {accountMode === "register" ? "Already have an account? Log in" : "New to Pathlight? Create an account"}
              </button>
            </section>
          </div>
        );
      })()}

      {pendingGuestTransfer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101827]/85 p-4 backdrop-blur-sm"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="transfer-heading"
            className="w-full max-w-lg rounded-3xl border border-[#34445A] bg-[#19263A] p-6 shadow-2xl sm:p-8 space-y-4"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#F0B968]">
              Guest progress detected
            </p>
            <h2 id="transfer-heading" className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F5F7]">
              Transfer guest progress to {pendingGuestTransfer.username}?
            </h2>
            <p className="text-sm leading-relaxed text-[#B6C0CD]">
              You explored Pathlight on this browser before signing in. Choose how you want to handle those local guest entries:
            </p>
            <div className="space-y-2 rounded-2xl border border-[#34445A] bg-[#22324A] p-4 text-xs leading-relaxed">
              <p>
                <span className="font-semibold text-[#7CCFD0]">Guest entries on this browser:</span>{" "}
                <span className="text-[#F4F5F7]">{summarizeStateItems(pendingGuestTransfer.guestState)}</span>
              </p>
              <p>
                <span className="font-semibold text-[#F0B968]">Saved in {pendingGuestTransfer.username}:</span>{" "}
                <span className="text-[#B6C0CD]">
                  {pendingGuestTransfer.remoteHasData
                    ? summarizeStateItems(pendingGuestTransfer.remoteState)
                    : "No saved items yet"}
                </span>
              </p>
            </div>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={accountBusy}
                onClick={() => void resolveGuestTransfer("merge")}
                className="w-full rounded-xl bg-[#F0B968] px-4 py-3 text-sm font-semibold text-[#101827] hover:bg-[#D9A04E] disabled:opacity-60"
              >
                Transfer &amp; merge guest progress into {pendingGuestTransfer.username}
              </button>
              <button
                type="button"
                disabled={accountBusy}
                onClick={() => void resolveGuestTransfer("account-only")}
                className="w-full rounded-xl border border-[#34445A] bg-[#22324A] px-4 py-3 text-sm font-medium text-[#F4F5F7] hover:border-[#F0B968] disabled:opacity-60"
              >
                Use only {pendingGuestTransfer.username}’s saved account data
              </button>
              <button
                type="button"
                disabled={accountBusy}
                onClick={() => void resolveGuestTransfer("account-only-clear-guest")}
                className="w-full text-center text-xs text-[#B6C0CD] underline underline-offset-4 hover:text-[#F4F5F7] pt-1"
              >
                Keep account data only and clear local guest copy
              </button>
            </div>
          </section>
        </div>
      )}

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
            {/* Girls in STEM & Women Role Model Stories Spotlight */}
            <div className="mb-14 rounded-2xl border border-[#F0B968]/40 bg-[#19263A] p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <span className="inline-block rounded-full bg-[#F0B968]/20 px-3 py-1 font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                    InnovateHER Education &amp; Opportunity Track
                  </span>
                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#F4F5F7]">
                    Your future belongs in STEM.
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#B6C0CD] max-w-3xl">
                    Pathlight helps girls explore STEM careers, discover women’s stories and girls-focused opportunities, and choose a practical next step. Designed as a map, not a test — open and accessible to all curious learners without gender restriction.
                  </p>
                </div>
              </div>

              {/* Verified Women in STEM Role Models Gallery */}
              <div className="mt-8">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-[#7CCFD0]">
                  Verified Women in STEM Role Models &amp; Stories
                </h4>
                <p className="mt-1 text-xs text-[#B6C0CD]">
                  Explore trailblazing scientists and engineers whose work shaped modern STEM, cited with official sources and connected to careers and programmes below.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {WOMEN_ROLE_MODELS.map((model) => (
                    <div key={model.id} className="rounded-xl border border-[#34445A] bg-[#22324A] p-5 flex flex-col justify-between">
                      <div>
                        <span className="font-mono text-xs text-[#F0B968]">{model.title}</span>
                        <h5 className="mt-1 text-base font-semibold text-[#F4F5F7]">{model.name}</h5>
                        <p className="mt-2 text-xs leading-relaxed text-[#B6C0CD]">{model.contribution}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#34445A]/60 flex flex-col gap-2">
                        <a
                          href={model.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#7CCFD0] hover:underline"
                        >
                          <span>Source: {model.sourceLabel}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => scrollToSection("careers")}
                            className="rounded bg-[#19263A] px-2.5 py-1 text-xs font-medium text-[#F4F5F7] hover:bg-[#34445A] transition-colors"
                          >
                            View Careers
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToSection("opportunities")}
                            className="rounded bg-[#19263A] px-2.5 py-1 text-xs font-medium text-[#F0B968] hover:bg-[#34445A] transition-colors"
                          >
                            Explore Programmes
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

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
                Describe what you enjoy, what you can do, what comes naturally, and what you have already tried. Your selections shape Careers, Opportunities, and your Personalised Pathlight Guide immediately.
              </p>
              <p className="mt-2 font-mono text-xs text-[#7CCFD0]">
                {account
                  ? `Signed in as ${account.username} · Synced to your Pathlight account`
                  : "Guest mode · Saved locally in this browser (log in anytime to sync across devices)"}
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
              {account
                ? `Saved to your Pathlight account (${account.username}). Automatically personalises Careers, Opportunities, and your Personalised Pathlight Guide.`
                : "Saved locally for guest exploration. Ranks Careers, tailored Opportunities, and your Personalised Pathlight Guide immediately."}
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

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#34445A] bg-[#19263A] p-5 text-sm text-[#B6C0CD]">
              <div>
                <p className="tabular-nums font-medium text-[#F4F5F7]">
                  {state.selectedInterests.length === 0 && !profileText.trim()
                    ? "No profile yet · Add details or select quick prompts to personalize your matches."
                    : `${state.selectedInterests.length} quick ${
                        state.selectedInterests.length === 1 ? "prompt" : "prompts"
                      }${profileText.trim() ? " + written profile" : ""} saved · Ready for Career Matches.`}
                </p>
                {state.selectedInterests.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, selectedInterests: [] }))
                    }
                    className="mt-1.5 text-xs font-medium text-[#F0B968] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Clear selected interests
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  handleSubmitExploreToCareers();
                  scrollToSection("careers");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5A84F] px-6 py-3.5 text-sm font-semibold text-[#1D1A16] hover:bg-[#D99B3D] transition-colors whitespace-nowrap shrink-0 shadow-md"
              >
                <span>Show Me My Careers</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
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
                    ? "Ranked from the interests, skills, strengths, and experiences you shared. Verified occupation facts, duties, and country job-market context appear directly below with source citations."
                    : isPersonalized
                      ? "No clear matches yet. Add more detail about your interests, skills, strengths, or achievements on Explore, or browse the full career catalog."
                      : "Add your interests, skills, strengths, or achievements on Explore to see personalised matches, or browse the career catalog."}
                </p>
                {isPersonalized && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#7CCFD0]">
                    <span>
                      Personalised using{" "}
                      {selectedInterestLabels.length > 0
                        ? selectedInterestLabels.join(", ")
                        : "your written profile"}
                    </span>
                    <a
                      href="/explore"
                      onClick={(e) => handleNavLinkClick(e, "/explore")}
                      className="text-[#F0B968] underline underline-offset-4"
                    >
                      Edit interests
                    </a>
                    <a
                      href="/opportunities"
                      onClick={(e) => handleNavLinkClick(e, "/opportunities")}
                      className="text-[#7CCFD0] underline underline-offset-4"
                    >
                      Explore aligned opportunities
                    </a>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowAllCareers((prev) => !prev)}
                className="self-start md:self-auto rounded-lg border border-[#34445A] bg-[#19263A] px-4 py-2.5 text-sm font-medium text-[#F4F5F7] hover:border-[#F0B968] hover:bg-[#19263A]/45 transition-colors whitespace-nowrap shrink-0"
              >
                {showAllCareers ? "Show profile matches" : "Browse all career ideas"}
              </button>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
              <div>
                <CountryCombobox
                  id="career-country"
                  label="Country for job-market & source details"
                  value={state.selectedCountry}
                  onChange={setSelectedCountry}
                  placeholder="Search 195+ countries or type any country…"
                />
                <p className="mt-2 text-xs leading-relaxed text-[#B6C0CD]">
                  Synced with Scholarships &amp; My Path. Pathlight cites official national agencies and never invents local scores.
                </p>
              </div>

              {state.selectedCountry.trim() && (
                <div className="rounded-2xl border border-[#34445A] bg-[#19263A] p-5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                      Country Context · {selectedCountryProfile?.name ?? countryContext?.name ?? state.selectedCountry}
                    </p>
                    {countryContextLoading && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#B6C0CD]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Loading indicators
                      </span>
                    )}
                  </div>

                  {selectedCountryProfile ? (
                    <div className="mt-2 space-y-2">
                      <p className="font-semibold text-[#F4F5F7]">{selectedCountryProfile.labour.agencyName}</p>
                      <p className="text-xs leading-relaxed text-[#B6C0CD]">{selectedCountryProfile.labour.summary}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs">
                        <a
                          href={selectedCountryProfile.labour.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F0B968] underline underline-offset-4"
                        >
                          <span>{selectedCountryProfile.labour.sourceCitation}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        {selectedCountryProfile.labour.secondaryUrl && selectedCountryProfile.labour.secondaryAgencyName && (
                          <a
                            href={selectedCountryProfile.labour.secondaryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#7CCFD0] underline underline-offset-4"
                          >
                            <span>{selectedCountryProfile.labour.secondaryAgencyName}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-[#B6C0CD]">
                      Showing verified World Bank country indicators and U.S. BLS benchmark occupation facts below. Confirm local vacancies through your national employment portal.
                    </p>
                  )}

                  {countryContext?.found && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#34445A] pt-3 text-xs text-[#B6C0CD]">
                      {countryContext.region && <span>Region: {countryContext.region}</span>}
                      {countryContext.incomeLevel && <span>Income group: {countryContext.incomeLevel}</span>}
                      {typeof countryContext.tertiaryEnrollmentPct === "number" && (
                        <span>
                          Tertiary enrollment: {countryContext.tertiaryEnrollmentPct}% ({countryContext.tertiaryYear})
                        </span>
                      )}
                      {typeof countryContext.rdPctGdp === "number" && (
                        <span>
                          R&amp;D spend: {countryContext.rdPctGdp}% of GDP ({countryContext.rdYear})
                        </span>
                      )}
                      {countryContext.sourceUrl && (
                        <a
                          href={countryContext.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#7CCFD0] underline underline-offset-4"
                        >
                          <span>{countryContext.sourceName ?? "World Bank"}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {displayedCareers.map((career, index) => {
                const isSaved = state.savedCareerIds.includes(career.id);
                const facts = CAREER_OFFICIAL_FACTS[career.id];
                const countryOutlook = getCareerOutlookForCountry(
                  career.id,
                  career.market,
                  state.selectedCountry,
                  countryContext
                );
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

                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#B6C0CD]">
                        {career.involves}
                      </p>

                      {facts && (
                        <div className="mt-4 rounded-xl border border-[#34445A] bg-[#22324A] p-4 space-y-2 text-xs leading-relaxed">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                            Official Occupation Summary
                          </p>
                          <p className="text-[#F4F5F7]">
                            <span className="font-semibold">Typical entry education:</span> {facts.typicalEntryEducation}
                          </p>
                          <p className="text-[#B6C0CD]">
                            <span className="font-semibold text-[#F4F5F7]">Key duties:</span> {facts.keyDuties}
                          </p>
                          <p className="text-[#B6C0CD]">
                            <span className="font-semibold text-[#F4F5F7]">U.S. BLS benchmark:</span>{" "}
                            {facts.medianPayUS ? `${facts.medianPayUS} · ` : ""}
                            {facts.outlookTextUS}
                          </p>
                          <a
                            href={career.market.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 pt-1 text-[#F0B968] underline decoration-[#F0B968]/40 underline-offset-4 hover:decoration-[#F0B968]"
                          >
                            <span>Source: {career.market.sourceLabel}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      )}

                      {countryOutlook && (
                        <div className="mt-3 rounded-xl border border-[#34445A] bg-[#101827]/70 p-4 text-xs leading-relaxed">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-[#F0B968]">
                            {countryOutlook.signal}
                          </p>
                          <p className="mt-1.5 text-[#B6C0CD]">{countryOutlook.detail}</p>
                          <a
                            href={countryOutlook.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 text-[#7CCFD0] underline underline-offset-4"
                          >
                            <span>Source: {countryOutlook.sourceLabel}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      )}

                      <div className="mt-5 pt-4 border-t border-[#34445A]">
                        <h4 className="font-mono text-xs font-medium text-[#B6C0CD]">
                          Relevant skills
                        </h4>
                        <p className="mt-1.5 text-sm text-[#F4F5F7] leading-relaxed">
                          {career.skills.join(" · ")}
                        </p>
                      </div>

                      <div className="mt-4 rounded-xl bg-[#22324A]/65 p-4">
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

            {isPersonalized && (
              <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#34445A] bg-[#19263A] p-5">
                <div className="text-sm">
                  <p className="font-semibold text-[#F4F5F7]">
                    Ready to try these pathways hands-on?
                  </p>
                  <p className="mt-1 text-xs text-[#B6C0CD]">
                    See competitions, research programmes, summer schools, and fellowships personalised around your matched careers and interests.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection("opportunities")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F0B968] px-4 py-2.5 text-xs font-semibold text-[#101827] hover:bg-[#D9A04E] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View Aligned Opportunities</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => scrollToSection("scholarships")}
                className="inline-flex items-center gap-2 rounded-full bg-[#E5A84F] px-8 py-3.5 text-sm font-semibold text-[#1D1A16] hover:bg-[#D99B3D] shadow-md transition"
              >
                <span>Continue to Scholarships</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          <section
            id="scholarships"
            aria-labelledby="scholarships-heading"
            className="border-b border-[#34445A] bg-[#101827]"
          >
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
              <div className="max-w-3xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#B6C0CD]">03 · Verified funding routes</p>
                <h2 id="scholarships-heading" className="mt-3 font-display text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">Official financial aid &amp; deadlines</h2>
                <p className="mt-4 text-base leading-relaxed text-[#B6C0CD]">
                  Review national student-aid rules, eligibility criteria, required documents, and live upcoming international scholarships directly inside Pathlight. Every external portal link is checked before display, and you can save scholarships to revisit later.
                </p>
              </div>

              <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
                <div className="rounded-3xl border border-[#34445A] bg-[#19263A] p-6 shadow-[0_18px_55px_rgba(30,51,42,.08)] sm:p-8">
                  <CountryCombobox
                    id="scholarship-region"
                    label="Select your country of study or nationality"
                    value={state.selectedCountry}
                    onChange={setSelectedCountry}
                    placeholder="Search 195+ countries or enter any country…"
                  />

                  {!state.selectedCountry.trim() ? (
                    <div role="status" className="mt-5 rounded-2xl border border-[#34445A] bg-[#22324A] p-5 text-sm leading-relaxed text-[#B6C0CD]">
                      <p className="font-semibold text-[#F4F5F7]">Select a country to view verified funding details</p>
                      <p className="mt-2">
                        Pathlight summarises national financial-aid programs, eligibility criteria, required documents, and filters live upcoming scholarship deadlines for your nationality directly below.
                      </p>
                    </div>
                  ) : selectedCountryProfile ? (
                    (() => {
                      const primaryCheck = featuredLinkStatuses[selectedCountryProfile.aid.officialUrl];
                      const primaryHref =
                        primaryCheck?.status === "verified"
                          ? primaryCheck.finalUrl
                          : selectedCountryProfile.aid.officialUrl;
                      const secondaryHref = selectedCountryProfile.aid.secondaryUrl;
                      const secondaryCheck = secondaryHref ? featuredLinkStatuses[secondaryHref] : undefined;
                      const aidItem = buildCountryAidScholarshipItem(selectedCountryProfile);
                      const aidSaved = isScholarshipSaved(aidItem.id);

                      return (
                        <div role="status" className="mt-5 rounded-2xl border border-[#34445A] bg-[#22324A] p-5 sm:p-6 space-y-4">
                          <div>
                            <p className="font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                              {selectedCountryProfile.name} · {selectedCountryProfile.aid.agency}
                            </p>
                            <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F4F5F7]">
                              {selectedCountryProfile.aid.programName}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">
                              {selectedCountryProfile.aid.summary}
                            </p>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2 border-t border-[#34445A] pt-4">
                            <div>
                              <h4 className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">Eligibility criteria</h4>
                              <ul className="mt-2 list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-[#F4F5F7]/90">
                                {selectedCountryProfile.aid.eligibility.map((item) => (
                                  <li key={item}>{item}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h4 className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">Typical requirements</h4>
                              <ul className="mt-2 list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-[#F4F5F7]/90">
                                {selectedCountryProfile.aid.requirements.map((req) => (
                                  <li key={req}>{req}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#19263A] p-4 text-xs leading-relaxed text-[#B6C0CD]">
                            <span className="font-semibold text-[#F4F5F7]">How to apply: </span>
                            {selectedCountryProfile.aid.applicationProcess}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                              href={primaryHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-full bg-[#F0B968] px-5 py-2.5 text-sm font-semibold text-[#101827] hover:bg-[#D9A04E]"
                            >
                              <span>Apply / Verify on Official Portal</span>
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </a>
                            <button
                              type="button"
                              aria-pressed={aidSaved}
                              onClick={() => toggleSaveScholarship(aidItem)}
                              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                                aidSaved
                                  ? "border-[#F0B968] bg-[#19263A] text-[#F0B968]"
                                  : "border-[#34445A] bg-[#19263A] text-[#F4F5F7] hover:border-[#F0B968]"
                              }`}
                            >
                              {aidSaved ? (
                                <>
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                  <span>Saved Scholarship</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                                  <span>Save Scholarship</span>
                                </>
                              )}
                            </button>
                            {secondaryHref && selectedCountryProfile.aid.secondaryProgramName && (
                              <a
                                href={secondaryCheck?.status === "verified" ? secondaryCheck.finalUrl : secondaryHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full border border-[#34445A] px-4 py-2.5 text-xs font-semibold text-[#F0B968] hover:bg-[#19263A]"
                              >
                                <span>{selectedCountryProfile.aid.secondaryProgramName}</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B6C0CD]">
                            <span>Source: {selectedCountryProfile.aid.sourceCitation}</span>
                            {primaryCheck?.status === "verified" && (
                              <span className="inline-flex items-center gap-1 text-[#7CCFD0]">
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Official link verified
                              </span>
                            )}
                            {primaryCheck?.status === "temporarily_unavailable" && (
                              <span className="inline-flex items-center gap-1 text-[#F0B968]">
                                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Portal took long to respond during check — open directly to verify
                              </span>
                            )}
                            {primaryCheck?.status === "broken" && (
                              <span className="inline-flex items-center gap-1 text-rose-300">
                                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Direct URL failed live check — verify via official agency site
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div role="status" className="mt-5 rounded-2xl border border-[#34445A] bg-[#22324A] p-5 sm:p-6 space-y-3">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                        {countryContext?.name ?? state.selectedCountry}
                        {countryContext?.region ? ` · ${countryContext.region}` : ""}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                        National &amp; international funding pathway
                      </h3>
                      <p className="text-sm leading-relaxed text-[#B6C0CD]">
                        Pathlight does not invent local ministry schemes when a direct national portal summary is not curated yet. Verify student grants with your national Ministry of Education and the financial-aid office of your target universities, and check the nationality-filtered international scholarships listed below.
                      </p>
                      {countryContext?.found && (
                        <p className="text-xs leading-relaxed text-[#B6C0CD]">
                          Context ({countryContext.sourceName ?? "World Bank"}):{" "}
                          {[
                            countryContext.capitalCity ? `Capital: ${countryContext.capitalCity}` : null,
                            countryContext.incomeLevel ? `Income group: ${countryContext.incomeLevel}` : null,
                            typeof countryContext.tertiaryEnrollmentPct === "number"
                              ? `Tertiary enrollment: ${countryContext.tertiaryEnrollmentPct}% (${countryContext.tertiaryYear})`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3 pt-1">
                        <a
                          href="https://swe.org/apply-for-a-swe-scholarship/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-[#34445A] px-4 py-2.5 text-xs font-semibold text-[#F0B968] hover:bg-[#19263A]"
                        >
                          <span>View SWE Global Scholarship Portal</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        {countryContext?.sourceUrl && (
                          <a
                            href={countryContext.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-[#34445A] px-4 py-2.5 text-xs font-semibold text-[#7CCFD0] hover:bg-[#19263A]"
                          >
                            <span>World Bank Country Profile</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <aside className="flex flex-col justify-between rounded-3xl border border-[#34445A] bg-[#19263A]/60 p-6 text-[#F4F5F7] shadow-[0_18px_55px_rgba(30,51,42,.14)] sm:p-8">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7CCFD0]">Transparency &amp; link safety</p>
                    <h3 className="mt-3 font-display text-2xl font-semibold">Direct official links</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#B6C0CD]">
                      Pathlight resolves direct official university and scholarship provider websites rather than sending you to dead URLs or generic redirects, and tests each link live before displaying it.
                    </p>
                  </div>
                  <p className="mt-8 text-xs leading-relaxed text-[#B6C0CD]">
                    If an official application subpage cannot be reached, Pathlight directs you to the official provider website and marks it clearly. Never pay an unofficial intermediary.
                  </p>
                </aside>
              </div>

              {/* Dedicated Saved Scholarships Section */}
              <div className="mt-8 rounded-3xl border border-[#34445A] bg-[#19263A] p-5 sm:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                      Saved List {account ? `· Synced to ${account.username}` : "· Saved in this browser"}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F4F5F7]">
                      Your Saved Scholarships
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#F0B968] tabular-nums">
                    {state.savedScholarships.length} saved
                  </span>
                </div>

                {state.savedScholarships.length === 0 ? (
                  <p className="mt-4 rounded-2xl border border-dashed border-[#34445A] bg-[#22324A]/40 p-4 text-sm text-[#B6C0CD]">
                    No scholarships saved yet. Click <span className="font-semibold text-[#F4F5F7]">Save Scholarship</span> on your country aid portal or any upcoming international scholarship below to track providers, eligibility, and deadlines here and on My Path.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.savedScholarships.map((sch) => (
                      <article
                        key={sch.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#34445A] bg-[#22324A] p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                                {sch.country}
                              </p>
                              <h4 className="mt-1 font-display text-lg font-semibold text-[#F4F5F7]">
                                {sch.name}
                              </h4>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${sch.name} from saved scholarships`}
                              onClick={() => removeSavedScholarship(sch.id)}
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#34445A] text-[#B6C0CD] hover:border-rose-300 hover:text-rose-300 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <dl className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#B6C0CD]">
                            <div>
                              <dt className="inline font-semibold text-[#F4F5F7]">Provider: </dt>
                              <dd className="inline">{sch.provider}</dd>
                            </div>
                            <div>
                              <dt className="inline font-semibold text-[#F4F5F7]">Eligibility: </dt>
                              <dd className="inline">{sch.eligibility}</dd>
                            </div>
                            <div>
                              <dt className="inline font-semibold text-[#F0B968]">Deadline: </dt>
                              <dd className="inline text-[#F4F5F7]">{sch.deadline}</dd>
                            </div>
                          </dl>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#34445A] pt-3">
                          <a
                            href={sch.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F0B968] underline underline-offset-4"
                          >
                            <span>Open Official Page</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <span className="text-[11px] text-[#B6C0CD]">Saved {sch.savedAt}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming International Scholarship Deadlines */}
              <div className="mt-8 rounded-3xl border border-[#34445A] bg-[#19263A] p-5 sm:p-7">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                      Live Deadlines · {scholarshipsFeed?.sourceName ?? "Official providers"}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F5F7]">
                      {state.selectedCountry.trim() && scholarshipsFeed?.matchedNationality
                        ? `Upcoming scholarship deadlines open to ${scholarshipsFeed.country}`
                        : "Upcoming international scholarship deadlines"}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">
                      {state.selectedCountry.trim() && scholarshipsFeed?.matchedNationality
                        ? `Showing ${scholarshipsFeed.scholarships.length} verified upcoming routes out of ${scholarshipsFeed.totalMatching} openings accessible to ${scholarshipsFeed.country}.`
                        : "Showing upcoming international scholarship deadlines with live-verified official provider links. Select your country above to filter by nationality."}
                    </p>
                  </div>
                  <a
                    href={scholarshipsFeed?.sourceUrl ?? "https://degreestep.com/embed/deadlines/?n=12"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F0B968] underline decoration-[#F0B968]/50 underline-offset-4 hover:decoration-[#F0B968] shrink-0"
                  >
                    <span>Verify full schedule on DegreeStep</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                {scholarshipsLoading ? (
                  <div className="mt-6 flex items-center gap-2 text-sm text-[#B6C0CD]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#F0B968]" aria-hidden="true" />
                    <span>Checking official provider websites and upcoming deadlines…</span>
                  </div>
                ) : scholarshipsFeed && scholarshipsFeed.scholarships.length > 0 ? (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {scholarshipsFeed.scholarships.map((item) => {
                      const feedSavedItem = buildFeedScholarshipItem(item);
                      const isSaved = isScholarshipSaved(feedSavedItem.id);
                      return (
                        <article
                          key={`${item.id}-${item.deadlineDate}`}
                          className="flex flex-col justify-between rounded-2xl border border-[#34445A] bg-[#22324A] p-4 sm:p-5"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-mono text-[11px] text-[#7CCFD0]">
                                Study in {item.hostCountry}
                              </p>
                              <p className="font-mono text-[11px] text-[#F0B968] tabular-nums shrink-0">
                                {item.daysUntil === 0 ? "Due today" : `${item.daysUntil}d left`}
                              </p>
                            </div>
                            <h4 className="mt-2 font-semibold text-base leading-snug text-[#F4F5F7]">
                              {item.name}
                            </h4>
                            <p className="mt-1.5 text-xs text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">Provider:</span> {item.providerName}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">Eligibility:</span> {item.eligibilitySummary}
                            </p>
                            <p className="mt-2 font-mono text-xs text-[#F0B968]">
                              Deadline: {item.deadlineDate}
                              {item.approximate ? " (approx. cycle)" : ""}
                            </p>

                            <div className="mt-2.5 text-[11px] leading-relaxed">
                              {item.linkStatus === "verified" && (
                                <span className="inline-flex items-center gap-1 text-[#7CCFD0]">
                                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  Direct official website verified
                                </span>
                              )}
                              {item.linkStatus === "provider_fallback" && (
                                <span className="inline-flex items-start gap-1 text-[#F0B968]">
                                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{item.linkNote ?? "Direct application page unverified; opens official provider site."}</span>
                                </span>
                              )}
                              {item.linkStatus === "temporarily_unavailable" && (
                                <span className="inline-flex items-start gap-1 text-[#F0B968]">
                                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{item.linkNote ?? "Official site took long to respond — open directly or check schedule."}</span>
                                </span>
                              )}
                              {item.linkStatus === "broken" && (
                                <span className="inline-flex items-start gap-1 text-rose-300">
                                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{item.linkNote ?? "Official link failed check; inspect schedule reference."}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#34445A] pt-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F0B968] underline underline-offset-4"
                              >
                                <span>
                                  {item.linkStatus === "provider_fallback" ? "Official Provider Site" : "Official Application"}
                                </span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                              <a
                                href={item.sourceReferenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-[#B6C0CD] hover:text-[#F4F5F7] underline underline-offset-4"
                              >
                                Verify schedule
                              </a>
                            </div>

                            <button
                              type="button"
                              aria-pressed={isSaved}
                              onClick={() => toggleSaveScholarship(feedSavedItem)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                isSaved
                                  ? "border-[#F0B968] bg-[#19263A] text-[#F0B968]"
                                  : "border-[#34445A] bg-[#19263A] text-[#F4F5F7] hover:border-[#F0B968]"
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Saved</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Save Scholarship</span>
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-[#34445A] p-5 text-sm text-[#B6C0CD]">
                    Live deadlines could not be loaded right now. Use the direct DegreeStep verification link above to inspect current closing dates.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-12 flex justify-center pb-8">
              <button
                type="button"
                onClick={() => scrollToSection("opportunities")}
                className="inline-flex items-center gap-2 rounded-full bg-[#E5A84F] px-8 py-3.5 text-sm font-semibold text-[#1D1A16] hover:bg-[#D99B3D] shadow-md transition"
              >
                <span>Explore Opportunities</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Opportunities Section */}
          <section
            id="opportunities"
            aria-labelledby="opportunities-heading"
            className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 border-b border-[#34445A]"
          >
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-medium tracking-wide text-[#B6C0CD]">
                04 · Interest-Aligned Extracurricular Opportunities
              </p>
              <h2
                id="opportunities-heading"
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F4F5F7] text-balance"
              >
                {hasInterestSignals && !showAllDirectoryOpps
                  ? "Opportunities tailored to your interests"
                  : "Hackathons, research, olympiads, summer schools & fellowships"}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#B6C0CD]">
                Prioritises direct subject matches and genuine interdisciplinary connections based on your Explore interests, written profile, career preferences, age, academic stage, and country — without showing unrelated activities just to fill space.
              </p>
            </div>

            {/* Inline Interest Profile & Quick Refresh */}
            <div className="mt-8 rounded-3xl border border-[#34445A] bg-[#19263A] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                    Your Interests &amp; Opportunity Profile ·{" "}
                    {account ? `Synced to ${account.username}` : "Guest mode (saved locally)"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#B6C0CD]">
                    Toggle themes or refine your curiosity keywords right here—recommendations and career links update immediately.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllDirectoryOpps(false);
                      setShowAllOpportunities(false);
                      if (accountRef.current && accountSyncReadyRef.current) {
                        void syncUserStateToServerAsync(latestStateRef.current);
                      }
                      setOppRefreshNotice(
                        hasInterestSignals
                          ? `Refreshed ${recommendedOpportunityCount} interest-aligned recommendations.`
                          : "Select an interest or type keywords below to generate tailored recommendations."
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F0B968] px-3.5 py-2 text-xs font-semibold text-[#101827] hover:bg-[#D9A04E] transition-colors"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Refresh recommendations</span>
                  </button>
                  <a
                    href="/explore"
                    onClick={(e) => handleNavLinkClick(e, "/explore")}
                    className="text-xs font-medium text-[#F0B968] underline underline-offset-4"
                  >
                    Edit full Explore profile
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-2" role="group" aria-label="Quick interest toggles for opportunities">
                {INTEREST_OPTIONS.map((interest) => {
                  const active = state.selectedInterests.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        toggleInterest(interest.id);
                        setOppRefreshNotice(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#F0B968] bg-[#22324A] text-[#F0B968]"
                          : "border-[#34445A] bg-[#101827] text-[#B6C0CD] hover:border-[#7CCFD0] hover:text-[#F4F5F7]"
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{interest.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
                <label className="block text-xs">
                  <span className="block font-medium text-[#B6C0CD] mb-1">
                    Specific subjects, topics, or STEM curiosities (auto-ranks opportunities)
                  </span>
                  <input
                    type="text"
                    value={state.profile.interests}
                    onChange={(e) => {
                      const val = e.target.value;
                      setOppRefreshNotice(null);
                      setState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, interests: val },
                      }));
                    }}
                    placeholder="e.g. astrophysics, physics, AI, robotics, medicine, climate science, essay writing…"
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#B6C0CD]/65 focus:border-[#7CCFD0] focus:outline-none"
                  />
                </label>

                <div className="rounded-xl border border-[#34445A] bg-[#22324A] p-3 text-xs leading-relaxed">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                    Active career connections
                  </p>
                  <p className="mt-1 text-[#B6C0CD]">
                    {topCareerMatchesForRanking.length > 0
                      ? topCareerMatchesForRanking.slice(0, 3).map((c) => c.title).join(" · ")
                      : "Add interests above to link Pathlight career pathways."}
                  </p>
                </div>
              </div>

              {oppRefreshNotice && (
                <p className="text-xs font-medium text-[#7CCFD0]">{oppRefreshNotice}</p>
              )}
            </div>

            {/* Filter & Profile Alignment Bar */}
            <div className="mt-6 rounded-3xl border border-[#34445A] bg-[#19263A] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Filter &amp; check eligibility</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#B6C0CD]">
                  <span className="tabular-nums">
                    {isFilteringToTailoredMatches
                      ? `Showing ${displayedOpportunities.length} of ${filteredOpportunities.length} tailored matches (${EXTRACURRICULAR_OPPORTUNITIES.length} verified in directory)`
                      : `Showing ${displayedOpportunities.length} of ${filteredOpportunities.length} matching (${EXTRACURRICULAR_OPPORTUNITIES.length} verified total)`}
                  </span>
                  {hasInterestSignals && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllDirectoryOpps((prev) => !prev);
                        setShowAllOpportunities(false);
                      }}
                      className="font-semibold text-[#7CCFD0] underline underline-offset-4"
                    >
                      {showAllDirectoryOpps ? "Show tailored matches only" : "Browse full directory"}
                    </button>
                  )}
                  {(hasActiveOppFilters || showAllDirectoryOpps) && (
                    <button
                      type="button"
                      onClick={() => {
                        setOppSearch("");
                        setOppCategory("all");
                        setOppSubject("all");
                        setOppLocationScope("all");
                        setOppCost("all");
                        setOppStatus("all");
                        setShowAllOpportunities(false);
                        setShowAllDirectoryOpps(false);
                        setState((prev) => ({
                          ...prev,
                          ageGroup: "",
                          academicLevel: "",
                          preferredFormat: "",
                        }));
                      }}
                      className="font-semibold text-[#F0B968] underline underline-offset-4"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <label className="block sm:col-span-2">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Search by topic, organizer, skill, or country</span>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B6C0CD]" aria-hidden="true" />
                    <input
                      type="search"
                      value={oppSearch}
                      onChange={(e) => setOppSearch(e.target.value)}
                      placeholder="e.g. robotics, astrophysics, essay, Yale, Botswana, volunteer…"
                      className="w-full rounded-xl border border-[#34445A] bg-[#101827] pl-9 pr-3 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#B6C0CD]/70 focus:border-[#7CCFD0] focus:outline-none"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Opportunity type</span>
                  <select
                    value={oppCategory}
                    onChange={(e) => setOppCategory(e.target.value as OpportunityCategory | "all")}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="all">All 7 categories</option>
                    {Object.entries(OPPORTUNITY_CATEGORY_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Subject</span>
                  <select
                    value={oppSubject}
                    onChange={(e) => setOppSubject(e.target.value)}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="all">All subjects</option>
                    {availableSubjects.map((subj) => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Country &amp; Botswana access</span>
                  <select
                    value={oppLocationScope}
                    onChange={(e) => setOppLocationScope(e.target.value as typeof oppLocationScope)}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="all">All locations (profile prioritised)</option>
                    <option value="botswana">Accessible in Botswana</option>
                    <option value="online">Online / Remote worldwide</option>
                    <option value="country-match">
                      {state.selectedCountry.trim() ? `Matches ${state.selectedCountry}` : "Matches selected country"}
                    </option>
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Preferred format</span>
                  <select
                    value={state.preferredFormat || "all"}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        preferredFormat:
                          e.target.value === "all"
                            ? ""
                            : (e.target.value as PreferredFormatValue),
                      }))
                    }
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="all">Online, In-person &amp; Hybrid</option>
                    <option value="Online">Online only</option>
                    <option value="In-person">In-person</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Academic stage</span>
                  <select
                    value={state.academicLevel}
                    onChange={(e) => setState((prev) => ({ ...prev, academicLevel: e.target.value }))}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="">All school &amp; gap stages</option>
                    <option value="middle-school">Middle / Junior Secondary (ages 8–13)</option>
                    <option value="high-school">High School / Senior Secondary (ages 14–18)</option>
                    <option value="undergraduate-gap">Gap Year / Incoming University (18+)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Age band</span>
                  <select
                    value={state.ageGroup}
                    onChange={(e) => setState((prev) => ({ ...prev, ageGroup: e.target.value }))}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="">All ages</option>
                    <option value="11">Ages 8–12 (Primary / Form 1)</option>
                    <option value="14">Ages 13–15 (Junior Secondary)</option>
                    <option value="16">Ages 16–18 (Senior High)</option>
                    <option value="19">Ages 18+ (School Leaver / Uni)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Cost &amp; financial support</span>
                  <select
                    value={oppCost}
                    onChange={(e) => setOppCost(e.target.value as typeof oppCost)}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="all">All costs &amp; aid options</option>
                    <option value="Free">100% Free</option>
                    <option value="Free / Financial Aid">Free / Full Financial Aid</option>
                    <option value="Paid (Aid Available)">Paid (Financial Aid Available)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block font-medium text-[#B6C0CD] mb-1">Cycle status</span>
                  <select
                    value={oppStatus}
                    onChange={(e) => setOppStatus(e.target.value as typeof oppStatus)}
                    className="w-full rounded-xl border border-[#34445A] bg-[#101827] px-3 py-2.5 text-sm text-[#F4F5F7] focus:border-[#7CCFD0] focus:outline-none"
                  >
                    <option value="all">All statuses</option>
                    <option value="Open">Open now</option>
                    <option value="Rolling">Rolling</option>
                    <option value="Upcoming">Upcoming cycle</option>
                    <option value="Closed">Closed (next cycle reference)</option>
                  </select>
                </label>
              </div>
            </div>

            {!hasInterestSignals && (
              <div className="mt-8 rounded-2xl border border-[#34445A] bg-[#19263A] p-5 text-sm leading-relaxed text-[#B6C0CD]">
                <p className="font-semibold text-[#F4F5F7]">
                  Start with your interests for sharper recommendations
                </p>
                <p className="mt-1">
                  You have not selected quick interests or written topics yet, so Pathlight is showing the verified directory in default order. Pick a theme above, type topics like <span className="text-[#F4F5F7]">astrophysics, AI, biology, leadership</span>, or visit{" "}
                  <a
                    href="/explore"
                    onClick={(e) => handleNavLinkClick(e, "/explore")}
                    className="text-[#F0B968] underline underline-offset-4"
                  >
                    Explore
                  </a>{" "}
                  to filter out unrelated programmes automatically.
                </p>
              </div>
            )}

            {displayedOpportunities.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-[#34445A] p-8 text-center text-sm text-[#B6C0CD] space-y-3">
                <p>
                  {isFilteringToTailoredMatches
                    ? "No opportunities meet both your current interest profile and active age/stage/location filters."
                    : "No verified opportunities match every filter you chose."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  {isFilteringToTailoredMatches && (
                    <button
                      type="button"
                      onClick={() => setShowAllDirectoryOpps(true)}
                      className="rounded-xl border border-[#34445A] bg-[#19263A] px-4 py-2 text-xs font-semibold text-[#7CCFD0] hover:border-[#7CCFD0]"
                    >
                      Browse full verified directory
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOppSearch("");
                      setOppCategory("all");
                      setOppSubject("all");
                      setOppLocationScope("all");
                      setOppCost("all");
                      setOppStatus("all");
                      setShowAllDirectoryOpps(false);
                      setState((prev) => ({ ...prev, ageGroup: "", academicLevel: "", preferredFormat: "" }));
                    }}
                    className="rounded-xl border border-[#F0B968] px-4 py-2 text-xs font-semibold text-[#F0B968]"
                  >
                    Reset filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedOpportunities.map((opp, index) => {
                  const isSaved = state.savedOpportunityIds.includes(opp.id);
                  const badgeClass =
                    opp.eligibilityAssessment.tone === "positive"
                      ? "border-[#7CCFD0]/40 bg-[#101827] text-[#7CCFD0]"
                      : opp.eligibilityAssessment.tone === "caution"
                        ? "border-[#F0B968]/40 bg-[#101827] text-[#F0B968]"
                        : opp.eligibilityAssessment.tone === "ineligible"
                          ? "border-rose-400/40 bg-[#101827] text-rose-300"
                          : "border-[#34445A] bg-[#101827] text-[#B6C0CD]";

                  return (
                    <article
                      key={opp.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#34445A] bg-[#19263A] p-6"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-mono text-[11px] text-[#F0B968]">
                            {String(index + 1).padStart(2, "0")} · {opp.categoryLabel}
                          </p>
                          <span
                            className={`font-mono text-[11px] uppercase tracking-wider shrink-0 ${
                              opp.status === "Open" || opp.status === "Rolling"
                                ? "text-[#7CCFD0]"
                                : opp.status === "Upcoming"
                                  ? "text-[#F0B968]"
                                  : "text-[#B6C0CD]"
                            }`}
                          >
                            {opp.status}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] ${badgeClass}`}>
                            {opp.eligibilityAssessment.badge}
                          </span>
                          {opp.isInterdisciplinary && (
                            <span className="inline-block rounded-md border border-[#F0B968]/35 bg-[#101827] px-2 py-0.5 font-mono text-[11px] text-[#F0B968]">
                              Interdisciplinary fit
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 font-display text-2xl font-semibold text-[#F4F5F7]">
                          {opp.name}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#7CCFD0]">
                          {opp.organizer}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-[#B6C0CD]">
                          {opp.summary}
                        </p>

                        {/* 4-Part Personalised Explanation & Verified Details */}
                        <div className="mt-4 rounded-xl border border-[#34445A] bg-[#22324A] p-4 space-y-3 text-xs leading-relaxed">
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[#F0B968]">
                              Why recommended
                            </p>
                            <p className="mt-1 text-[#F4F5F7]">{opp.whyRecommended}</p>
                          </div>

                          {(opp.matchedInterestsList.length > 0 || opp.connectedCareers.length > 0) && (
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                                Connected interests &amp; careers
                              </p>
                              {opp.matchedInterestsList.length > 0 && (
                                <p className="mt-1 text-[#F4F5F7]/90">
                                  Interests: {opp.matchedInterestsList.join(" · ")}
                                </p>
                              )}
                              {opp.connectedCareers.length > 0 && (
                                <p className="mt-0.5 text-[#B6C0CD]">
                                  Careers: {opp.connectedCareers.join(", ")}
                                </p>
                              )}
                            </div>
                          )}

                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                              What you can learn &amp; gain
                            </p>
                            <p className="mt-1 text-[#B6C0CD]">{opp.whatYouGain}</p>
                          </div>

                          <div className="border-t border-[#34445A]/70 pt-2.5">
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                              Eligibility assessment
                            </p>
                            <p className="mt-1 text-[#F4F5F7]/95">{opp.eligibilityAssessment.explanation}</p>
                            <p className="mt-1 text-[#B6C0CD]">{opp.eligibilitySummary}</p>
                            <p className="mt-1 text-[#B6C0CD]">
                              Ages: {opp.ageRange} · Scope: {opp.countryScope}
                              {opp.botswanaEligible === "yes"
                                ? " · Open in Botswana"
                                : opp.botswanaEligible === "no"
                                  ? " · Excludes Botswana"
                                  : " · Confirm local affiliate"}
                            </p>
                          </div>

                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">Deadline, Format &amp; Cost</p>
                            <p className="mt-1 text-[#F4F5F7]/90">{opp.deadlineText}</p>
                            <p className="text-[#B6C0CD]">Dates: {opp.programDatesText}</p>
                            <p className="text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">{opp.locationFormat}:</span> {opp.locationDetail}
                            </p>
                            <p className="text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">{opp.costTier}:</span> {opp.costDetails}
                            </p>
                          </div>

                          <p className="pt-1 border-t border-[#34445A]/70 text-[11px] text-[#B6C0CD]">
                            Source: {opp.sourceCitation} · Verified {opp.lastVerified}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#34445A] flex flex-wrap items-center gap-3">
                        <a
                          href={opp.officialUrl}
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
                              ? "border-[#F0B968] bg-[#22324A] text-[#F0B968]"
                              : "border-[#34445A] bg-[#19263A] text-[#F4F5F7] hover:border-[#F0B968]"
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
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
            )}

            {filteredOpportunities.length > 9 && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllOpportunities((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#34445A] bg-[#19263A] px-5 py-2.5 text-sm font-medium text-[#F4F5F7] hover:border-[#F0B968] transition-colors"
                >
                  {showAllOpportunities
                    ? "Show top 9 most relevant matches"
                    : `Show all ${filteredOpportunities.length} matching opportunities`}
                </button>
              </div>
            )}

            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => scrollToSection("my-path")}
                className="inline-flex items-center gap-2 rounded-full bg-[#E5A84F] px-8 py-3.5 text-sm font-semibold text-[#1D1A16] hover:bg-[#D99B3D] shadow-md transition"
              >
                <span>Build My Path</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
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
                  {account
                    ? `Everything saved under ${account.username} syncs automatically across sessions and devices.`
                    : "Your exploration progress is currently saved locally in guest mode. Sign in or create a free username to sync across devices."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleStartOver()}
                className="self-start sm:self-auto inline-flex items-center gap-2 rounded-lg border border-[#34445A] bg-[#19263A] px-4 py-2.5 text-sm font-medium text-[#F4F5F7] hover:border-[#F0B968] hover:bg-[#19263A]/45 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Start over</span>
              </button>
            </div>

            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#34445A] bg-[#19263A] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="max-w-2xl">
                <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                  {account ? `Signed in as ${account.username} · Account sync active` : "Guest mode · Saved on this device only"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">
                  {account
                    ? "Your interests, country preference, saved careers, scholarships, opportunities, and checklist progress are backed up to your account and restored automatically whenever you log back in."
                    : "Your progress stays on this browser as a guest. Create a username or log in to keep your saved progress securely isolated to your own account across devices."}
                </p>
              </div>
              {account ? (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#34445A] bg-[#22324A] px-5 py-2.5 text-sm font-semibold text-[#F4F5F7] hover:border-[#F0B968]"
                >
                  Log out ({account.username})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAccountMode("register");
                    setAccountOpen(true);
                  }}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#F0B968] px-5 py-2.5 text-sm font-semibold text-[#101827] hover:bg-[#F5C980]"
                >
                  Create an account / log in
                </button>
              )}
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Saved Careers, Saved Scholarships & Saved Opportunities */}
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

                {/* Saved Scholarships */}
                <div className="rounded-2xl border border-[#34445A] bg-[#19263A] p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold text-[#F4F5F7]">
                      Saved Scholarships
                    </h3>
                    <span className="font-mono text-xs text-[#F0B968] tabular-nums">
                      {state.savedScholarships.length} saved
                    </span>
                  </div>

                  {state.savedScholarships.length === 0 ? (
                    <div className="mt-4 rounded-xl bg-[#19263A] p-5 text-sm text-[#B6C0CD]">
                      No scholarships saved yet.{" "}
                      <button
                        type="button"
                        onClick={() => scrollToSection("scholarships")}
                        className="font-medium text-[#F0B968] hover:underline underline-offset-4"
                      >
                        Browse Scholarships
                      </button>{" "}
                      to save national aid routes or international deadlines.
                    </div>
                  ) : (
                    <ul className="mt-5 divide-y divide-[#34445A]">
                      {state.savedScholarships.map((sch) => (
                        <li
                          key={sch.id}
                          className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1 text-xs">
                            <a
                              href={sch.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-base text-[#F0B968] hover:underline underline-offset-4"
                            >
                              <span>{sch.name}</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                            <p className="text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">Provider:</span> {sch.provider} ·{" "}
                              <span className="font-semibold text-[#F4F5F7]">Country:</span> {sch.country}
                            </p>
                            <p className="text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">Eligibility:</span> {sch.eligibility}
                            </p>
                            <p className="font-mono text-[#7CCFD0]">
                              Deadline: {sch.deadline}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${sch.name} from My Path`}
                            onClick={() => removeSavedScholarship(sch.id)}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#34445A] text-[#B6C0CD] hover:border-rose-300 hover:text-rose-300 transition-colors"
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
                          <div className="space-y-1 text-xs">
                            <a
                              href={opp.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-base text-[#F0B968] hover:underline underline-offset-4"
                            >
                              <span>{opp.name}</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                            <p className="text-[#B6C0CD]">
                              {opp.organizer} · {opp.locationFormat} · {opp.costTier}
                            </p>
                            <p className="font-mono text-[#7CCFD0]">
                              {opp.deadlineText}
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
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-[#F0B968]">
                        Guide Inputs
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F5F7]">
                        Personalised Pathlight Guide
                      </h3>
                    </div>
                    <Sparkles className="h-5 w-5 text-[#F0B968] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#B6C0CD]">
                    Combines your selected interests, written profile, career preferences, chosen country, saved scholarships, and saved opportunities into one cohesive roadmap grounded in Pathlight’s verified sources.
                  </p>

                  <div className="mt-5">
                    <CountryCombobox
                      id="my-path-country"
                      label="Your country / study destination"
                      value={state.selectedCountry}
                      onChange={setSelectedCountry}
                      placeholder="Choose or type any country…"
                    />
                  </div>

                  <dl className="mt-5 space-y-2 text-xs text-[#B6C0CD] border-t border-[#34445A] pt-4">
                    <div className="flex justify-between gap-3">
                      <dt>Interests &amp; profile</dt>
                      <dd className="text-[#F4F5F7] text-right">
                        {selectedInterestLabels.length > 0
                          ? `${selectedInterestLabels.length} selected`
                          : profileText.trim()
                            ? "Written profile"
                            : "Not set yet"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>Careers in focus</dt>
                      <dd className="text-[#F4F5F7] text-right">
                        {savedCareers.length > 0
                          ? `${savedCareers.length} saved`
                          : hasMatches
                            ? `${Math.min(rankedCareers.length, 3)} profile matches`
                            : "General catalog"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>Saved scholarships</dt>
                      <dd className="text-[#F4F5F7] text-right">
                        {state.savedScholarships.length > 0
                          ? `${state.savedScholarships.length} saved`
                          : "None saved"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>Country &amp; aid</dt>
                      <dd className="text-[#F4F5F7] text-right">
                        {state.selectedCountry.trim() || "None selected"}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => {
                      setGuideRequested(true);
                      setGuideUpdatedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
                    }}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F0B968] px-4 py-3 text-sm font-semibold text-[#101827] hover:bg-[#D9A04E] transition-colors"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{guideRequested ? "Refresh Personalised Guide" : "Prepare My Personalised Guide"}</span>
                  </button>
                </div>
              </div>
            </div>

            {guideRequested && (() => {
              const guideCareers = savedCareers.length > 0
                ? savedCareers.map((c) => {
                    const matched = rankedCareers.find((r) => r.id === c.id);
                    return { ...c, matchedLabels: matched?.matchedLabels ?? [] };
                  })
                : (hasMatches ? rankedCareers.slice(0, 3) : CAREERS_CATALOG.slice(0, 3).map((c) => ({ ...c, matchedLabels: [] as string[] })));

              const guideOpportunities = savedOpportunities.length > 0
                ? savedOpportunities.map((saved) =>
                    rankedOpportunities.find((r) => r.id === saved.id) ?? rankedOpportunities[0]!
                  ).filter(Boolean)
                : (recommendedOpportunityCount > 0
                    ? rankedOpportunities.filter((r) => r.isRecommendedMatch).slice(0, 3)
                    : rankedOpportunities.slice(0, 3));

              const remainingChecklist = checklistItems.filter(
                (item) => !state.completedChecklistIds.includes(item.id)
              );

              const hasAnyPersonalInputs = Boolean(
                selectedInterestLabels.length ||
                profileText.trim() ||
                state.selectedCountry.trim() ||
                savedCareers.length ||
                savedOpportunities.length ||
                state.savedScholarships.length
              );

              return (
                <article
                  aria-label="Your Personalised Pathlight Guide"
                  className="mt-10 rounded-3xl border border-[#34445A] bg-[#19263A] p-6 sm:p-8 space-y-8"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#34445A] pb-6">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-wider text-[#F0B968]">
                        Prepared from your Pathlight choices{guideUpdatedAt ? ` · Updated ${guideUpdatedAt}` : ""}
                      </p>
                      <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F4F5F7]">
                        Your Personalised Pathlight Guide
                      </h3>
                    </div>
                    {!hasAnyPersonalInputs && (
                      <a
                        href="/explore"
                        onClick={(e) => handleNavLinkClick(e, "/explore")}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#F0B968] px-4 py-2 text-xs font-semibold text-[#F0B968] hover:bg-[#22324A] shrink-0"
                      >
                        <span>Add your interests first</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* 1. Profile & Curiosity Synthesis */}
                    <section className="rounded-2xl border border-[#34445A] bg-[#22324A] p-5 space-y-3">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                        1 · Your Curiosity &amp; Strengths
                      </p>
                      {hasAnyPersonalInputs ? (
                        <div className="space-y-2.5 text-sm leading-relaxed text-[#B6C0CD]">
                          {selectedInterestLabels.length > 0 && (
                            <p>
                              <span className="font-semibold text-[#F4F5F7]">Selected themes:</span>{" "}
                              {selectedInterestLabels.join(", ")}.
                            </p>
                          )}
                          {state.profile.interests.trim() && (
                            <p>
                              <span className="font-semibold text-[#F4F5F7]">Your interests:</span>{" "}
                              {state.profile.interests.trim()}
                            </p>
                          )}
                          {state.profile.skills.trim() && (
                            <p>
                              <span className="font-semibold text-[#F4F5F7]">Skills you are building:</span>{" "}
                              {state.profile.skills.trim()}
                            </p>
                          )}
                          {state.profile.strengths.trim() && (
                            <p>
                              <span className="font-semibold text-[#F4F5F7]">Strengths:</span>{" "}
                              {state.profile.strengths.trim()}
                            </p>
                          )}
                          {state.profile.achievements.trim() && (
                            <p>
                              <span className="font-semibold text-[#F4F5F7]">What you have tried:</span>{" "}
                              {state.profile.achievements.trim()}
                            </p>
                          )}
                          {!selectedInterestLabels.length && !profileText.trim() && (
                            <p>
                              You have chosen {state.selectedCountry || "saved items"}—add your interests on{" "}
                              <a href="/explore" onClick={(e) => handleNavLinkClick(e, "/explore")} className="text-[#F0B968] underline underline-offset-4">Explore</a>{" "}
                              to sharpen this section even further.
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed text-[#B6C0CD]">
                          No interests or written notes saved yet. Visit{" "}
                          <a href="/explore" onClick={(e) => handleNavLinkClick(e, "/explore")} className="text-[#F0B968] underline underline-offset-4">Explore</a>{" "}
                          to tell Pathlight what interests you, or pick a country above to tailor funding and careers.
                        </p>
                      )}
                    </section>

                    {/* 2. Country, Aid & Deadlines Plan */}
                    <section className="rounded-2xl border border-[#34445A] bg-[#22324A] p-5 space-y-3">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                        2 · Country &amp; Funding Plan
                      </p>
                      {state.selectedCountry.trim() ? (
                        <div className="space-y-3 text-sm leading-relaxed text-[#B6C0CD]">
                          {selectedCountryProfile ? (
                            <>
                              <p>
                                <span className="font-semibold text-[#F4F5F7]">{selectedCountryProfile.name} primary aid route:</span>{" "}
                                {selectedCountryProfile.aid.programName} ({selectedCountryProfile.aid.agency}).{" "}
                                {selectedCountryProfile.aid.summary}
                              </p>
                              <p className="text-xs">
                                <span className="font-semibold text-[#F4F5F7]">Key eligibility check:</span>{" "}
                                {selectedCountryProfile.aid.eligibility[0]}
                              </p>
                              <div className="flex flex-wrap gap-3 text-xs">
                                <a
                                  href={selectedCountryProfile.aid.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#F0B968] underline underline-offset-4"
                                >
                                  <span>{selectedCountryProfile.aid.sourceCitation}</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                                <a
                                  href={selectedCountryProfile.labour.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#7CCFD0] underline underline-offset-4"
                                >
                                  <span>{selectedCountryProfile.labour.sourceCitation}</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              </div>
                            </>
                          ) : (
                            <p>
                              Selected country: <span className="font-semibold text-[#F4F5F7]">{countryContext?.name ?? state.selectedCountry}</span>.
                              Check national higher-education grants and target university aid offices alongside international deadlines below.
                            </p>
                          )}

                          {state.savedScholarships.length > 0 && (
                            <div className="border-t border-[#34445A] pt-3">
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7CCFD0]">
                                Your Saved Scholarships ({state.savedScholarships.length})
                              </p>
                              <ul className="mt-2 space-y-1.5 text-xs">
                                {state.savedScholarships.slice(0, 3).map((sch) => (
                                  <li key={sch.id} className="flex flex-wrap items-baseline justify-between gap-2">
                                    <a
                                      href={sch.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#F4F5F7] hover:text-[#F0B968] underline underline-offset-4"
                                    >
                                      {sch.name}
                                    </a>
                                    <span className="font-mono text-[#B6C0CD]">{sch.deadline}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {scholarshipsFeed && scholarshipsFeed.scholarships.length > 0 && (
                            <div className="border-t border-[#34445A] pt-3">
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#F0B968]">
                                Next deadlines ({scholarshipsFeed.matchedNationality ? `open to ${scholarshipsFeed.country}` : "international"})
                              </p>
                              <ul className="mt-2 space-y-1.5 text-xs">
                                {scholarshipsFeed.scholarships.slice(0, 3).map((item) => (
                                  <li key={`${item.id}-${item.deadlineDate}`} className="flex flex-wrap items-baseline justify-between gap-2">
                                    <a
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#F4F5F7] hover:text-[#F0B968] underline underline-offset-4"
                                    >
                                      {item.name} ({item.hostCountry})
                                    </a>
                                    <span className="font-mono text-[#B6C0CD] tabular-nums">{item.deadlineDate}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2 text-sm leading-relaxed text-[#B6C0CD]">
                          <p>
                            Select your country in the input card above to include verified national student-aid criteria, labour context, and live upcoming scholarship deadlines tailored to your nationality.
                          </p>
                          {state.savedScholarships.length > 0 && (
                            <p className="text-xs text-[#F4F5F7]">
                              You have {state.savedScholarships.length} saved scholarship{state.savedScholarships.length === 1 ? "" : "s"} listed in your Saved Scholarships panel above.
                            </p>
                          )}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* 3. Career Pathways & Country Outlook */}
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                        3 · {savedCareers.length > 0 ? "Your Saved Career Pathways" : hasMatches ? "Top Matched Career Pathways" : "Suggested Starting Careers"}
                      </p>
                      <a href="/careers" onClick={(e) => handleNavLinkClick(e, "/careers")} className="text-xs font-medium text-[#F0B968] underline underline-offset-4">
                        Review all on Careers
                      </a>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      {guideCareers.map((career) => {
                        const facts = CAREER_OFFICIAL_FACTS[career.id];
                        const outlook = getCareerOutlookForCountry(
                          career.id,
                          career.market,
                          state.selectedCountry,
                          countryContext
                        );
                        return (
                          <div key={career.id} className="rounded-2xl border border-[#34445A] bg-[#22324A] p-4 space-y-2.5 text-xs leading-relaxed">
                            <h4 className="font-display text-lg font-semibold text-[#F4F5F7]">{career.title}</h4>
                            {career.matchedLabels.length > 0 && (
                              <p className="font-mono text-[11px] text-[#F0B968]">
                                Connects with: {career.matchedLabels.join(", ")}
                              </p>
                            )}
                            {facts && (
                              <p className="text-[#B6C0CD]">
                                <span className="font-semibold text-[#F4F5F7]">Preparation:</span> {facts.typicalEntryEducation}
                              </p>
                            )}
                            {outlook && (
                              <p className="text-[#B6C0CD]">
                                <span className="font-semibold text-[#7CCFD0]">{outlook.signal}:</span> {outlook.detail}
                              </p>
                            )}
                            <p className="rounded-lg bg-[#19263A] p-3 text-[#F4F5F7]">
                              <span className="font-mono text-[11px] text-[#F0B968] block">First step to try</span>
                              {career.nextStep}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* 4. Opportunities & Remaining Action Steps */}
                  <div className="grid gap-6 lg:grid-cols-2 border-t border-[#34445A] pt-6">
                    <section className="space-y-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                          4 · {savedOpportunities.length > 0 ? "Your Saved Programs" : "Top Aligned Official Programs"}
                        </p>
                        <a
                          href="/opportunities"
                          onClick={(e) => handleNavLinkClick(e, "/opportunities")}
                          className="text-xs font-medium text-[#F0B968] underline underline-offset-4"
                        >
                          See all on Opportunities
                        </a>
                      </div>
                      <ul className="space-y-3 text-xs leading-relaxed">
                        {guideOpportunities.map((opp) => (
                          <li key={opp.id} className="rounded-xl border border-[#34445A] bg-[#22324A] p-4 space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <a
                                href={opp.officialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-semibold text-sm text-[#F0B968] underline underline-offset-4"
                              >
                                <span>{opp.name}</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                              <span className="font-mono text-[11px] text-[#7CCFD0]">
                                {opp.eligibilityAssessment.badge}
                              </span>
                            </div>
                            <p className="text-[#F4F5F7]">{opp.whyRecommended}</p>
                            {opp.matchedInterestsList.length > 0 && (
                              <p className="text-[#B6C0CD]">
                                <span className="font-semibold text-[#F4F5F7]">Related interests:</span>{" "}
                                {opp.matchedInterestsList.join(" · ")}
                              </p>
                            )}
                            <p className="text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">What you gain:</span> {opp.whatYouGain}
                            </p>
                            <p className="text-[#B6C0CD]">
                              <span className="font-semibold text-[#F4F5F7]">Eligibility &amp; deadline:</span>{" "}
                              {opp.eligibilityAssessment.explanation} {opp.deadlineText}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section className="space-y-3">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#7CCFD0]">
                        5 · Immediate Next Actions
                      </p>
                      {remainingChecklist.length === 0 ? (
                        <p className="rounded-xl border border-[#34445A] bg-[#22324A] p-4 text-sm text-[#F4F5F7]">
                          All current items on your Next-Step Checklist are marked complete. Save another career, scholarship, or opportunity to add new hands-on steps.
                        </p>
                      ) : (
                        <ol className="list-decimal pl-5 space-y-2.5 text-sm leading-relaxed text-[#B6C0CD]">
                          {remainingChecklist.slice(0, 4).map((step) => (
                            <li key={step.id}>
                              <span className="font-medium text-[#F4F5F7]">{step.label}</span>
                              <span className="block text-xs text-[#B6C0CD]">{step.detail}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </section>
                  </div>
                </article>
              );
            })()}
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
            <a href="/explore" onClick={(e) => handleNavLinkClick(e, "/explore")} className="hover:text-white transition-colors">
              Explore
            </a>
            <a href="/careers" onClick={(e) => handleNavLinkClick(e, "/careers")} className="hover:text-white transition-colors">
              Careers
            </a>
            <a href="/scholarships" onClick={(e) => handleNavLinkClick(e, "/scholarships")} className="hover:text-white transition-colors">
              Scholarships
            </a>
            <a href="/opportunities" onClick={(e) => handleNavLinkClick(e, "/opportunities")} className="hover:text-white transition-colors">
              Opportunities
            </a>
            <a href="/my-path" onClick={(e) => handleNavLinkClick(e, "/my-path")} className="hover:text-white transition-colors">
              My Path
            </a>
          </nav>
        </div>
      </footer>}
    </div>
  );
}




