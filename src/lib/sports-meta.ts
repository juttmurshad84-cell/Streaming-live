/** Static presentation metadata for the sport categories (icons + gradients, no remote imagery). */
export const SPORT_META: Record<string, { emoji: string; from: string; to: string; image: string }> = {
  cricket: { emoji: "🏏", from: "#14532d", to: "#16a34a", image: "/sports/cricket.webp" },
  football: { emoji: "⚽", from: "#064e3b", to: "#10b981", image: "/sports/football.webp" },
  basketball: { emoji: "🏀", from: "#7c2d12", to: "#f97316", image: "/sports/basketball.webp" },
  tennis: { emoji: "🎾", from: "#365314", to: "#a3e635", image: "/sports/tennis.webp" },
  volleyball: { emoji: "🏐", from: "#78350f", to: "#fbbf24", image: "/sports/volleyball.webp" },
  hockey: { emoji: "🏒", from: "#0c4a6e", to: "#38bdf8", image: "/sports/hockey.webp" },
  rugby: { emoji: "🏉", from: "#4c1d95", to: "#8b5cf6", image: "/sports/rugby.webp" },
  baseball: { emoji: "⚾", from: "#7f1d1d", to: "#ef4444", image: "/sports/baseball.webp" },
  badminton: { emoji: "🏸", from: "#134e4a", to: "#2dd4bf", image: "/sports/badminton.webp" },
  esports: { emoji: "🎮", from: "#312e81", to: "#6366f1", image: "/sports/esports.webp" },
  "pubg-mobile": { emoji: "🎮", from: "#172554", to: "#7c3aed", image: "/sports/pubg-mobile.webp" },
  other: { emoji: "🏅", from: "#1e293b", to: "#475569", image: "/sports/other.webp" },
};
export const sportMeta = (slug: string | undefined | null) =>
  SPORT_META[slug ?? "other"] ?? SPORT_META.other;
