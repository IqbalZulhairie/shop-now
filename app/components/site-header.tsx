"use client";

import { faCartShopping } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import supabase from "@/lib/supabase";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [bagSummary, setBagSummary] = useState({ count: 0, total: 0 });
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const handleBagUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{ count: number; total: number }>;
      if (customEvent.detail) {
        setBagSummary(customEvent.detail);
      }
    };

    window.addEventListener("customer-cart-update", handleBagUpdate);
    return () => window.removeEventListener("customer-cart-update", handleBagUpdate);
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setIsSigningOut(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  const formatPrice = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  const showCustomerActions = pathname === "/customer";
  const showAdminActions = pathname === "/admin" || pathname.startsWith("/admin/");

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
      {(showCustomerActions || showAdminActions) && (
        <div className="site-header__customer-actions">
          {showCustomerActions && (
            <button
              className="site-header__cart"
              type="button"
              aria-label="Open shopping bag"
              onClick={() => window.dispatchEvent(new CustomEvent("customer-cart-toggle"))}
            >
              <FontAwesomeIcon icon={faCartShopping} />
              <strong>{String(bagSummary.count).padStart(2, "0")}</strong>
              <span>{formatPrice(bagSummary.total)}</span>
            </button>
          )}
          <button
            className="site-header__logout"
            type="button"
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
          >
            {isSigningOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      )}
    </header>
  );
}