/**
 * Team affiliation flags. Never confuse a tournament host country or a qualifying
 * REGION with the country of a club. Unknown affiliation is intentionally empty.
 * Country codes in this file are ISO 3166-1 alpha-2 (GB for UK-based clubs).
 */
const aliases: Record<string, string> = {
  "united states":"US", "united states of america":"US", "usa":"US", "us":"US", "america":"US",
  "united kingdom":"GB", "uk":"GB", "great britain":"GB", "england":"GB", "scotland":"GB", "wales":"GB", "northern ireland":"GB",
  "pakistan":"PK", "india":"IN", "bangladesh":"BD", "afghanistan":"AF", "sri lanka":"LK", "nepal":"NP", "bhutan":"BT",
  "australia":"AU", "canada":"CA", "new zealand":"NZ", "ireland":"IE", "france":"FR", "germany":"DE", "spain":"ES", "italy":"IT", "portugal":"PT",
  "netherlands":"NL", "belgium":"BE", "brazil":"BR", "argentina":"AR", "mexico":"MX", "chile":"CL", "peru":"PE", "uruguay":"UY", "colombia":"CO",
  "nigeria":"NG", "ghana":"GH", "senegal":"SN", "morocco":"MA", "egypt":"EG", "algeria":"DZ", "tunisia":"TN", "turkey":"TR", "türkiye":"TR", "turkiye":"TR",
  "south africa":"ZA", "zimbabwe":"ZW", "kenya":"KE", "uganda":"UG", "japan":"JP", "south korea":"KR", "republic of korea":"KR", "korea":"KR", "china":"CN", "taiwan":"TW",
  "indonesia":"ID", "malaysia":"MY", "thailand":"TH", "vietnam":"VN", "philippines":"PH", "singapore":"SG", "mongolia":"MN", "uzbekistan":"UZ", "kazakhstan":"KZ", "kyrgyzstan":"KG",
  "saudi arabia":"SA", "uae":"AE", "united arab emirates":"AE", "qatar":"QA", "kuwait":"KW", "iraq":"IQ", "iran":"IR", "israel":"IL", "jordan":"JO",
  "poland":"PL", "sweden":"SE", "norway":"NO", "denmark":"DK", "finland":"FI", "croatia":"HR", "serbia":"RS", "greece":"GR", "switzerland":"CH", "austria":"AT", "ukraine":"UA", "russia":"RU", "czechia":"CZ", "czech republic":"CZ",
  "monaco":"MC", "united republic of tanzania":"TZ", "tanzania":"TZ", "cameroon":"CM", "cote d'ivoire":"CI", "ivory coast":"CI", "côte d’ivoire":"CI", "cote divoire":"CI", "bolivia":"BO", "paraguay":"PY",
  "hungary":"HU", "romania":"RO", "slovakia":"SK", "slovenia":"SI", "georgia":"GE", "iceland":"IS", "ecuador":"EC", "venezuela":"VE", "costa rica":"CR", "jamaica":"JM", "panama":"PA", "united states virgin islands":"VI",
};

// Explicit known cross-border clubs, and common UEFA Champions League clubs.
// This mapping is *only* for the exact named club, never the host venue.
const clubCountries: Record<string, string> = {
  // Verified club locations in the mixed homepage scoreboard. Keep this per-team:
  // AHL has both US and Canadian clubs, so a league-wide AHL flag would be wrong.
  "naranjeros de hermosillo":"MX", "cañeros de los mochis":"MX", "caneros de los mochis":"MX",
  "yaquis de obregón":"MX", "yaquis de obregon":"MX", "yaquis de ciudad obregón":"MX",
  "algodoneros de guasave":"MX",
  "dubai capitals":"AE", "sharjah warriorz":"AE", "sharjah warriors":"AE",
  "coachella valley firebirds":"US", "bakersfield condors":"US",
  "toronto raptors":"CA", "toronto tempo":"CA", "toronto blue jays":"CA", "toronto fc":"CA", "cf montreal":"CA", "cf montréal":"CA", "montreal impact":"CA", "vancouver whitecaps":"CA", "vancouver whitecaps fc":"CA",
  "toronto maple leafs":"CA", "montreal canadiens":"CA", "montréal canadiens":"CA", "vancouver canucks":"CA", "calgary flames":"CA", "edmonton oilers":"CA", "ottawa senators":"CA", "winnipeg jets":"CA",
  "swansea city":"GB", "cardiff city":"GB", "wrexham":"GB",
  "real madrid":"ES", "real madrid cf":"ES", "fc barcelona":"ES", "barcelona":"ES", "atletico madrid":"ES", "atlético madrid":"ES", "athletic club":"ES", "villarreal":"ES", "real sociedad":"ES", "girona":"ES",
  "arsenal":"GB", "arsenal fc":"GB", "chelsea":"GB", "chelsea fc":"GB", "liverpool":"GB", "liverpool fc":"GB", "manchester city":"GB", "manchester city fc":"GB", "manchester united":"GB", "tottenham hotspur":"GB", "newcastle united":"GB", "aston villa":"GB", "nottingham forest":"GB", "celtic":"GB", "rangers":"GB",
  "bayern munich":"DE", "bayern münchen":"DE", "fc bayern münchen":"DE", "borussia dortmund":"DE", "bayer leverkusen":"DE", "rb leipzig":"DE", "eintracht frankfurt":"DE", "vfb stuttgart":"DE",
  "inter milan":"IT", "internazionale":"IT", "inter":"IT", "ac milan":"IT", "milan":"IT", "juventus":"IT", "napoli":"IT", "atalanta":"IT", "as roma":"IT", "roma":"IT", "lazio":"IT", "fiorentina":"IT",
  "paris saint-germain":"FR", "paris saint germain":"FR", "psg":"FR", "olympique marseille":"FR", "marseille":"FR", "as monaco":"MC", "as monaco fc":"MC", "monaco":"MC", "lille":"FR", "lyon":"FR", "lens":"FR",
  "benfica":"PT", "sl benfica":"PT", "fc porto":"PT", "porto":"PT", "sporting cp":"PT", "sporting lisbon":"PT", "braga":"PT",
  "ajax":"NL", "afc ajax":"NL", "psv":"NL", "psv eindhoven":"NL", "feyenoord":"NL", "az alkmaar":"NL",
  "club brugge":"BE", "club brugge kv":"BE", "union saint-gilloise":"BE", "royale union saint-gilloise":"BE", "anderlecht":"BE",
  "galatasaray":"TR", "galatasaray sk":"TR", "fenerbahce":"TR", "fenerbahçe":"TR", "besiktas":"TR", "beşiktaş":"TR",
  "olympiacos":"GR", "olympiakos":"GR", "panathinaikos":"GR", "red star belgrade":"RS", "crvena zvezda":"RS", "dinamo zagreb":"HR", "shakhtar donetsk":"UA", "dynamo kyiv":"UA", "slavia prague":"CZ", "sparta prague":"CZ",
};

const leagueCountries: Record<string, string> = {
  // Only single-country domestic leagues. Do not map AHL (US + Canadian teams).
  "mexican pacific league":"MX", "liga mexicana del pacífico":"MX", "liga mexicana del pacifico":"MX",
  "international league t20":"AE", "ilt20":"AE", "dp world ilt20":"AE",
  nba:"US", wnba:"US", ncaab:"US", nfl:"US", nhl:"US", mlb:"US", mls:"US", "usa.1":"US",
  "premier-league":"GB", "eng.1":"GB", "premier league":"GB", "english premier league":"GB", "la-liga":"ES", "esp.1":"ES", "spanish la liga":"ES",
  "serie-a":"IT", "serie a":"IT", "ita.1":"IT", "bundesliga":"DE", "german bundesliga":"DE", "ger.1":"DE", "ligue-1":"FR", "ligue 1":"FR", "fra.1":"FR",
  // Champions League is international: do not assign a single country.
};

export function countryCode(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim().toLowerCase().replace(/\s+/g, " ");
  if (!v) return null;
  const code = aliases[v] ?? (/^[a-z]{2}$/.test(v) ? v.toUpperCase() : null);
  return code && /^[A-Z]{2}$/.test(code) ? code : null;
}

export function teamCountryCode({ country, teamName, league }: { country?: string | null; teamName?: string | null; league?: string | null }): string | null {
  // 1. Explicit provider metadata always wins (if it actually names a country).
  const provider = countryCode(country);
  if (provider) return provider;
  const name = teamName?.trim().toLowerCase().replace(/\s+/g, " ") || "";
  // 2. A national side can itself be named after a country.
  if (name && countryCode(name)) return countryCode(name);
  // 3. Cross-border exceptions and confirmed international clubs.
  if (clubCountries[name]) return clubCountries[name];
  // 4. Domestic leagues (cross-border clubs above take priority).
  const key = league?.trim().toLowerCase() || "";
  return leagueCountries[key] || null;
}

export function flagForCountry(value: string | null | undefined): string | null {
  const code = countryCode(value);
  return code ? String.fromCodePoint(...code.split("").map(s => 127397 + s.charCodeAt(0))) : null;
}

export function flagForTeam(options: { country?: string | null; teamName?: string | null; league?: string | null }): string | null {
  return flagForCountry(teamCountryCode(options));
}

export function countryDisplayName(code: string | null): string | null {
  if (!code) return null;
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code; }
  catch { return code; }
}
