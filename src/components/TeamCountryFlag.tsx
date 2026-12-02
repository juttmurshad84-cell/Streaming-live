import { countryDisplayName, flagForCountry, teamCountryCode } from "@/lib/country-flags";

/** Compact shared badge for all match cards, standings and team pages.
 * A muted globe is shown for unknown affiliation instead of a guessed flag. */
export function TeamCountryFlag({ country, teamName, league, className = "", hideUnknown = false }:{
  country?: string | null; teamName?: string | null; league?: string | null;
  className?: string; hideUnknown?: boolean;
}) {
  const code = teamCountryCode({ country, teamName, league });
  if (!code && hideUnknown) return null;
  const flag = flagForCountry(code);
  const title = code ? `Team country: ${countryDisplayName(code)}` : "Team country not verified";
  return <span
    className={`inline-flex h-[20px] w-[24px] shrink-0 items-center justify-center rounded-[5px] border border-line/60 bg-surface/80 align-middle text-[14px] leading-none ${className}`}
    role="img" aria-label={title} title={title}
  >{flag ?? "🌐"}</span>;
}
