"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PrimaryNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  return <nav aria-label="Primary" className="arena-main-nav hidden items-center lg:flex">
    {items.map(({ href, label }) => (
      <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>
        {label}
      </Link>
    ))}
  </nav>;
}
