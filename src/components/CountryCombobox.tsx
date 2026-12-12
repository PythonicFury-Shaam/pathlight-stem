import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { ALL_COUNTRIES_LIST, COUNTRY_PROFILES, findCountryProfile } from "../data/countryAndSourceData";

interface CountryComboboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (country: string) => void;
  placeholder?: string;
}

export default function CountryCombobox({
  id,
  label,
  value,
  onChange,
  placeholder = "Type or choose any country…",
}: CountryComboboxProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery(value);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [value]);

  const allCountryNames = useMemo(() => {
    const curatedSet = new Set(COUNTRY_PROFILES.map((p) => p.name));
    const others = ALL_COUNTRIES_LIST.filter((name) => !curatedSet.has(name)).sort((a, b) => a.localeCompare(b));
    return [...COUNTRY_PROFILES.map((p) => p.name), ...others];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q === value.toLowerCase()) {
      return allCountryNames;
    }
    const profileMatches = new Set(
      COUNTRY_PROFILES.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase() === q ||
          p.aliases?.some((alias) => alias.toLowerCase().includes(q))
      ).map((p) => p.name)
    );
    const startsWith: string[] = [];
    const contains: string[] = [];
    for (const name of allCountryNames) {
      const lower = name.toLowerCase();
      if (lower.startsWith(q) || profileMatches.has(name)) {
        startsWith.push(name);
      } else if (lower.includes(q)) {
        contains.push(name);
      }
    }
    return [...startsWith, ...contains];
  }, [allCountryNames, query, value]);

  const trimmedQuery = query.trim();
  const hasExactMatch = useMemo(() => {
    if (!trimmedQuery) return true;
    const lower = trimmedQuery.toLowerCase();
    return allCountryNames.some((n) => n.toLowerCase() === lower) || Boolean(findCountryProfile(trimmedQuery));
  }, [allCountryNames, trimmedQuery]);

  const optionsList = useMemo(() => {
    const base = filtered.slice(0, 60);
    if (trimmedQuery.length >= 2 && !hasExactMatch) {
      return [...base, `__custom__:${trimmedQuery}`];
    }
    return base;
  }, [filtered, hasExactMatch, trimmedQuery]);

  const selectCountry = (rawOption: string) => {
    const nextValue = rawOption.startsWith("__custom__:")
      ? rawOption.slice("__custom__:".length)
      : rawOption;
    onChange(nextValue);
    setQuery(nextValue);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-[#F4F5F7]">
        {label}
      </label>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#B6C0CD]" aria-hidden="true" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
              setOpen(true);
              return;
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((prev) => Math.min(optionsList.length - 1, prev + 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((prev) => Math.max(0, prev - 1));
            } else if (event.key === "Enter" && open) {
              event.preventDefault();
              const chosen = optionsList[activeIndex] ?? (trimmedQuery ? `__custom__:${trimmedQuery}` : "");
              if (chosen) selectCountry(chosen);
            } else if (event.key === "Escape") {
              setOpen(false);
              setQuery(value);
            }
          }}
          className="min-h-12 w-full rounded-xl border border-[#34445A] bg-[#19263A] py-3 pl-10 pr-16 text-sm text-[#F4F5F7] placeholder:text-[#B6C0CD] focus:border-[#7CCFD0] focus:outline-none focus:ring-2 focus:ring-[#7CCFD0]/25"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {(query || value) && (
            <button
              type="button"
              aria-label="Clear selected country"
              onClick={() => {
                setQuery("");
                onChange("");
                setOpen(false);
              }}
              className="rounded-lg p-1.5 text-[#B6C0CD] hover:bg-[#22324A] hover:text-[#F4F5F7]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            aria-label={open ? "Close country list" : "Open country list"}
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-lg p-1.5 text-[#B6C0CD] hover:bg-[#22324A] hover:text-[#F4F5F7]"
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Countries"
          className="absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-[#34445A] bg-[#19263A] p-1.5 shadow-2xl"
        >
          {optionsList.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-[#B6C0CD]">
              Type at least 2 characters to search or enter a custom country.
            </li>
          ) : (
            optionsList.map((option, idx) => {
              const isCustom = option.startsWith("__custom__:");
              const display = isCustom ? option.slice("__custom__:".length) : option;
              const profile = !isCustom ? findCountryProfile(display) : null;
              const isSelected = value.toLowerCase() === display.toLowerCase();
              const isActive = idx === activeIndex;
              return (
                <li
                  key={option}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    selectCountry(option);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive ? "bg-[#22324A] text-[#F4F5F7]" : "text-[#F4F5F7]"
                  }`}
                >
                  <span className={isCustom ? "text-[#F0B968] font-medium" : ""}>
                    {isCustom ? `Use "${display}"` : display}
                  </span>
                  {profile ? (
                    <span className="font-mono text-[11px] text-[#7CCFD0] shrink-0">
                      {profile.region}
                    </span>
                  ) : isCustom ? (
                    <span className="font-mono text-[11px] text-[#B6C0CD] shrink-0">Custom entry</span>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
