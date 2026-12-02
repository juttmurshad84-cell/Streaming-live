import { countryDisplayName, flagForCountry, teamCountryCode } from "@/lib/country-flags";

/** Tiny affiliation flag beside the team name, not a competing logo or badge.
 * English Premier League clubs use the England flag, not the UK Union Jack.
 * If the country cannot be identified, do not guess a flag. */
const englandLeagues = new Set(["premier-league", "eng.1", "premier league", "english premier league"]);
const welshClubs = new Set(["cardiff city", "swansea city", "wrexham", "newport county"]);
const scottishClubs = new Set(["celtic", "celtic fc", "rangers", "rangers fc", "heart of midlothian", "hibernian", "aberdeen", "dundee united"]);
const englishClubs = new Set([
  "arsenal", "arsenal fc", "aston villa", "bournemouth", "afc bournemouth", "brentford", "brighton", "brighton & hove albion",
  "burnley", "chelsea", "chelsea fc", "c palace", "crystal palace", "everton", "fulham", "hull", "hull city",
  "leeds", "leeds united", "leicester city", "liverpool", "liverpool fc", "man city", "manchester city",
  "man utd", "manchester united", "newcastle", "newcastle united", "nottm forest", "nottingham forest",
  "sunderland", "tottenham", "tottenham hotspur", "west ham", "west ham united", "wolves", "wolverhampton wanderers",
]);
const normalize = (value?: string | null) => (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

function EnglandFlag() {
  return <svg className="block h-[12px] w-[17px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]" viewBox="0 0 20 14" aria-hidden="true" focusable="false">
    <rect width="20" height="14" fill="#fff" />
    <path d="M0 5.5h20v3H0zM8.5 0h3v14h-3z" fill="#CE1124" />
  </svg>;
}
function ScotlandFlag() {
  return <svg className="block h-[12px] w-[17px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]" viewBox="0 0 20 14" aria-hidden="true" focusable="false">
    <rect width="20" height="14" fill="#0065BD" />
    <path d="M0 0 20 14M20 0 0 14" stroke="#fff" strokeWidth="3" />
  </svg>;
}

export function TeamCountryFlag({ country, teamName, league, className = "", hideUnknown = true }: {
  country?: string | null; teamName?: string | null; league?: string | null;
  className?: string; hideUnknown?: boolean;
}) {
  const code = teamCountryCode({ country, teamName, league });
  if (!code && hideUnknown) return null;
  const team = normalize(teamName);
  const rawCountry = normalize(country);
  const leagueKey = normalize(league);
  const isWelsh = code === "GB" && (rawCountry === "wales" || welshClubs.has(team));
  const isScottish = code === "GB" && (rawCountry === "scotland" || scottishClubs.has(team));
  const isEnglish = code === "GB" && !isWelsh && !isScottish &&
    (rawCountry === "england" || englandLeagues.has(leagueKey) || englishClubs.has(team));
  const flagTitle = isWelsh ? "Wales" : isScottish ? "Scotland" : isEnglish ? "England" : countryDisplayName(code);
  // Emoji subdivision flag sequence: native flag glyph on compatible systems.
  const welshFlag = "\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}";
  const graphic = isEnglish ? <EnglandFlag /> : isScottish ? <ScotlandFlag />
    : isWelsh ? welshFlag : flagForCountry(code);
  return <span
    className={`inline-flex h-[14px] w-[18px] shrink-0 items-center justify-center align-middle text-[13px] leading-none opacity-85 ${className}`}
    role="img" aria-label={flagTitle ? `Team country: ${flagTitle}` : "Country not verified"}
    title={flagTitle ? `Team country: ${flagTitle}` : "Country not verified"}
  >{graphic ?? ""}</span>;
}
