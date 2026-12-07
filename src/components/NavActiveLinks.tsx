"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/live", label: "Live" },
  { href: "/upcoming", label: "Fixtures" },
  { href: "/videos", label: "Highlights" },
  { href: "/sports", label: "Sports" },
  { href: "/register", label: "Subscribe" },
] as const;

export function NavActiveLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return <>
    {links.map((link) => {
      const active = link.href === "/"
        ? pathname === "/"
        : pathname === link.href || pathname.startsWith(`${link.href}/`);
      return <Link
        key={link.href}
        href={link.href}
        aria-current={active ? "page" : undefined}
        className={mobile ? "arena-global-nav__mobile-link" : "arena-global-nav__link"}
        role={mobile ? "menuitem" : undefined}
      >{link.label}</Link>;
    })}
  </>;
}
