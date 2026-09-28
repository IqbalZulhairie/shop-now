"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <Link className="site-logo" href="/" aria-label="SHOP NOW home">
        SHOP<span>NOW</span>
      </Link>
      {pathname === "/" && (
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/register">Register</Link>
          <Link href="/login">Login</Link>
        </nav>
      )}
    </header>
  );
}