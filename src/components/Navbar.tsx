import Link from "next/link";
import { signOutAction } from "@/app/actions/auth";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { unreadCount } from "@/lib/data/profiles";
import { Avatar } from "./media";
import { Dropdown } from "./Dropdown";
import { NavActiveLinks } from "./NavActiveLinks";
import { BellIcon, CameraIcon, ChevronRight, HeartIcon, HomeIcon, MenuIcon, SearchIcon, SettingsIcon, ShieldIcon, UserIcon, UsersIcon } from "./icons";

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
          {user ? (
            <>
              <Link href="/dashboard/notifications" className="arena-global-nav__icon arena-global-nav__notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
                <BellIcon width={21} height={21} />
                {unread > 0 && <span className="arena-global-nav__unread">{unread > 9 ? "9+" : unread}</span>}
              </Link>
              <Dropdown label="Account menu" className="arena-account-menu" trigger={<span className="arena-global-nav__avatar"><Avatar src={user.profile.avatar_url} name={user.profile.display_name} size={32} /></span>}>
                <div className="arena-account-menu__header" role="presentation">
                  <span className="arena-account-menu__eyebrow">YOUR ACCOUNT</span>
                  <div className="arena-account-menu__identity">
                    <span className="arena-account-menu__avatar"><Avatar src={user.profile.avatar_url} name={user.profile.display_name} size={48} /></span>
                    <span className="arena-account-menu__identity-text">
                      <strong title={user.profile.display_name}>{user.profile.display_name}</strong>
                      <small title={`@${user.profile.username}`}>@{user.profile.username}</small>
                    </span>
                  </div>
                </div>
                <div className="arena-account-menu__content" role="presentation">
                  <Link role="menuitem" href="/dashboard" className="arena-account-menu__dashboard">
                    <span className="arena-account-menu__dashboard-icon"><HomeIcon width={21} height={21} /></span>
                    <span className="arena-account-menu__dashboard-copy"><strong>Dashboard</strong><small>Manage your sports experience</small></span>
                    <ChevronRight width={17} height={17} />
                  </Link>
                  <p className="arena-account-menu__section-label">QUICK ACCESS</p>
                  <div className="arena-account-menu__grid" role="presentation">
                    <Link role="menuitem" href={`/streamer/${user.profile.username}`} className="arena-account-menu__tile"><UserIcon width={19} height={19} /><span>My channel</span></Link>
                    <Link role="menuitem" href="/dashboard/following" className="arena-account-menu__tile"><UsersIcon width={19} height={19} /><span>Following</span></Link>
                    <Link role="menuitem" href="/dashboard/favorites" className="arena-account-menu__tile"><HeartIcon width={19} height={19} /><span>Favorites</span></Link>
                    <Link role="menuitem" href="/settings" className="arena-account-menu__tile"><SettingsIcon width={19} height={19} /><span>Settings</span></Link>
                  </div>
                  {staff && <Link role="menuitem" href="/admin" className="arena-account-menu__admin"><ShieldIcon width={18} height={18} /><span>Admin panel</span><ChevronRight width={16} height={16} /></Link>}
                </div>
                <div className="arena-account-menu__footer" role="presentation">
                  <form action={signOutAction}><button role="menuitem" type="submit" className="arena-account-menu__signout">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="m16 7 5 5-5 5M21 12H9"/></svg>
                    <span>Sign out</span>
                  </button></form>
                </div>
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
          </Dropdown></div>
        </div>
      </div>
    </header>
  );
}
