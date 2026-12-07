import Link from "next/link";
import { signOutAction } from "@/app/actions/auth";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { unreadCount } from "@/lib/data/profiles";
import { Avatar } from "./media";
import { ThemeToggle } from "./ThemeToggle";
import { Dropdown, menuItem } from "./Dropdown";
import { NavActiveLinks } from "./NavActiveLinks";
import { BellIcon, CameraIcon, MenuIcon, SearchIcon, ShieldIcon } from "./icons";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`arena-global-nav__logo ${className}`} aria-label="ArenaLive home">
      <img src="/arenalive-mark.svg" alt="" width={35} height={35} />
      <span>Arena<span>Live</span></span>
    </Link>
  );
}

export async function Navbar() {
  const user = await getCurrentUser();
  const unread = user ? await unreadCount(user.id) : 0;
  const streamer = hasRole(user, "streamer");
  const staff = hasRole(user, "moderator");

  return (
    <header className="arena-global-nav sticky top-0 z-[80]" role="banner">
      <div className="arena-global-nav__inner">
        <Logo />
        <nav className="arena-global-nav__links" aria-label="Main navigation">
          <NavActiveLinks />
        </nav>
        <div className="arena-global-nav__utilities">
          {streamer && <Link href="/dashboard/go-live" className="arena-global-nav__go-live hidden xl:inline-flex"><CameraIcon width={16} height={16} /> Go live</Link>}
          <Link href="/search" className="arena-global-nav__icon" aria-label="Search"><SearchIcon width={22} height={22} /></Link>
          <div className="arena-global-nav__theme"><ThemeToggle /></div>
          {user ? (
            <>
              <Link href="/dashboard/notifications" className="arena-global-nav__icon arena-global-nav__notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
                <BellIcon width={21} height={21} />
                {unread > 0 && <span className="arena-global-nav__unread">{unread > 9 ? "9+" : unread}</span>}
              </Link>
              <Dropdown label="Account menu" trigger={<span className="arena-global-nav__avatar"><Avatar src={user.profile.avatar_url} name={user.profile.display_name} size={32} /></span>}>
                <div className="border-b border-line px-3 py-2"><p className="truncate text-sm font-semibold">{user.profile.display_name}</p><p className="truncate text-xs text-muted">@{user.profile.username}</p></div>
                <Link role="menuitem" href="/dashboard" className={menuItem}>Dashboard</Link>
                <Link role="menuitem" href={`/streamer/${user.profile.username}`} className={menuItem}>My channel</Link>
                <Link role="menuitem" href="/dashboard/following" className={menuItem}>Following</Link>
                <Link role="menuitem" href="/dashboard/favorites" className={menuItem}>Favorites</Link>
                <Link role="menuitem" href="/settings" className={menuItem}>Settings</Link>
                {staff && <Link role="menuitem" href="/admin" className={menuItem}><ShieldIcon width={16} height={16} /> Admin</Link>}
                <form action={signOutAction}><button role="menuitem" type="submit" className={`${menuItem} text-red-300`}>Sign out</button></form>
              </Dropdown>
            </>
          ) : (
            <Link href="/login" className="arena-global-nav__icon" aria-label="Sign in to your account" title="Sign in">
              <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="7.2" r="3.2" /><path d="M4.5 21v-2.3a7.5 7.5 0 0 1 15 0V21" /></svg>
            </Link>
          )}
          <div className="arena-global-nav__mobile-wrap"><Dropdown label="Open menu" className="arena-global-nav__menu-panel" trigger={<span className="arena-global-nav__mobile-toggle" aria-hidden="true"><MenuIcon width={23} height={23} /></span>}>
            <div className="arena-global-nav__mobile-links" role="group"><NavActiveLinks mobile /></div>
            <Link role="menuitem" href="/completed" className="arena-global-nav__mobile-link">Results</Link>
            {!user && <Link role="menuitem" href="/login" className="arena-global-nav__mobile-link">Sign in</Link>}
            <div className="arena-global-nav__mobile-theme"><span>Appearance</span><ThemeToggle /></div>
          </Dropdown></div>
        </div>
      </div>
    </header>
  );
}
