import Link from "next/link";
import { signOutAction } from "@/app/actions/auth";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { unreadCount } from "@/lib/data/profiles";
import { Avatar } from "./media";
import { ThemeToggle } from "./ThemeToggle";
import { Dropdown, menuItem } from "./Dropdown";
import { BellIcon, CameraIcon, MenuIcon, SearchIcon, ShieldIcon } from "./icons";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/live", label: "Live" },
  { href: "/sports", label: "Sports" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/videos", label: "Videos" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="/" className={`inline-flex items-center gap-2 arena-display font-bold tracking-tight ${className}`} aria-label="ArenaLive home">
      <span className="rounded-lg bg-primary px-2 py-1 text-xs font-bold">A</span>
      <span>Arena<span className="text-accent">Live</span></span>
    </a>
  );
}

export async function Navbar() {
  const user = await getCurrentUser();
  const unread = user ? await unreadCount(user.id) : 0;
  const streamer = hasRole(user, "streamer");
  const staff = hasRole(user, "moderator");
  return (
    <header className="sticky top-0 z-[60] border-b border-line/50 bg-bg/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-4 lg:gap-8">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => <a key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted transition-colors hover:bg-card hover:text-fg">{n.label}</a>)}
        </nav>
        <form action="/search" role="search" className="ml-auto hidden max-w-sm flex-1 md:block">
          <label htmlFor="nav-search" className="sr-only">Search</label>
          <div className="relative">
            <SearchIcon width={16} height={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input id="nav-search" name="q" type="search" placeholder="Search streams, teams, sports…" className="input rounded-full py-2 pl-9" autoComplete="off" />
          </div>
        </form>
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <ThemeToggle />
          <Link href="/search" className="btn-ghost p-2 md:hidden" aria-label="Search"><SearchIcon /></Link>
          {user ? (
            <>
              {streamer && <Link href="/dashboard/go-live" className="btn-primary btn-sm hidden sm:inline-flex"><CameraIcon width={16} height={16} />Go live</Link>}
              <Link href="/dashboard/notifications" className="btn-ghost relative p-2" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
                <BellIcon />
                {unread > 0 && <span className="absolute right-0 top-0.5 grid min-w-[16px] h-[16px] place-items-center rounded-full bg-live px-1 text-[10px] font-bold leading-none text-white">{unread > 9 ? "9+" : unread}</span>}
              </Link>
              <Dropdown label="Account menu" trigger={<Avatar src={user.profile.avatar_url} name={user.profile.display_name} size={34} />}>
                <div className="border-b border-line px-3 py-2"><p className="truncate text-sm font-semibold">{user.profile.display_name}</p><p className="truncate text-xs text-muted">@{user.profile.username}</p></div>
                <Link role="menuitem" href="/dashboard" className={menuItem}>Dashboard</Link>
                <Link role="menuitem" href={`/streamer/${user.profile.username}`} className={menuItem}>My channel</Link>
                <Link role="menuitem" href="/dashboard/following" className={menuItem}>Following</Link>
                <Link role="menuitem" href="/dashboard/favorites" className={menuItem}>Favorites</Link>
                <Link role="menuitem" href="/settings" className={menuItem}>Settings</Link>
                {staff && <Link role="menuitem" href="/admin" className={menuItem}><ShieldIcon width={16} height={16} />Admin</Link>}
                <form action={signOutAction}><button role="menuitem" type="submit" className={`${menuItem} text-red-300`}>Sign out</button></form>
              </Dropdown>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Sign in</Link>
              <Link href="/register" className="btn-primary btn-sm">Sign up</Link>
            </>
          )}
          <Dropdown label="Open menu" trigger={<span className="btn-ghost block p-2 lg:hidden"><MenuIcon /></span>} className="lg:hidden">
            {NAV.map((n) => <a role="menuitem" key={n.href} href={n.href} className={menuItem}>{n.label}</a>)}
            <Link role="menuitem" href="/completed" className={menuItem}>Results</Link>
          </Dropdown>
        </div>
      </div>
    </header>
  );
}
