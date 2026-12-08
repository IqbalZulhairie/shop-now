"use client";

import { faCartShopping } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import supabase from "@/lib/supabase";
import { useCustomerCart } from "@/app/components/customer-cart-provider";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, subtotal, openCart } = useCustomerCart();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [storefrontAccess, setStorefrontAccess] = useState<{
    pathname: string;
    isAuthenticated: boolean;
    isAdmin: boolean;
  } | null>(null);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function verifyAdminAccess() {
      const isStorefrontPage = pathname === "/customer" || pathname.startsWith("/product/");
      if (!isStorefrontPage) return;

      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        if (isActive) {
          setStorefrontAccess({ pathname, isAuthenticated: false, isAdmin: false });
        }
        return;
      }

      let role = data.user.app_metadata?.role;
      if (!role) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        role = profile?.role;
      }

      if (isActive) {
        setStorefrontAccess({ pathname, isAuthenticated: true, isAdmin: role === "admin" });
      }
    }

    void verifyAdminAccess();
    return () => {
      isActive = false;
    };
  }, [pathname]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setSignOutError("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setIsSigningOut(false);
      setSignOutError(`Could not log out. ${error.message}`);
      return;
    }
    setIsSigningOut(false);
    router.replace("/");
    router.refresh();
  }

  const formatPrice = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  const showCustomerActions = pathname === "/customer" || pathname.startsWith("/product/");
  const showAdminActions = pathname === "/admin" || pathname.startsWith("/admin/");
  const currentStorefrontAccess =
    storefrontAccess?.pathname === pathname ? storefrontAccess : null;
  const showLogout = showAdminActions || currentStorefrontAccess?.isAuthenticated === true;
  const isAdmin = currentStorefrontAccess?.isAdmin === true;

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
          {signOutError && <p className="site-header__error" role="alert">{signOutError}</p>}
          {showAdminActions && (
            <Link className="admin-store-link" href="/">
              View storefront <span aria-hidden="true">↗</span>
            </Link>
          )}
          {showCustomerActions && (
            <button
              className="site-header__cart"
              type="button"
              aria-label="Open shopping bag"
              onClick={openCart}
            >
              <FontAwesomeIcon icon={faCartShopping} />
              <strong>{String(itemCount).padStart(2, "0")}</strong>
              <span>{formatPrice(subtotal)}</span>
            </button>
          )}
          {showCustomerActions && isAdmin && (
            <Link className="admin-store-link" href="/admin">
              Seller dashboard <span aria-hidden="true">↗</span>
            </Link>
          )}
          {showLogout && (
            <button
              className="site-header__logout"
              type="button"
              onClick={() => void handleSignOut()}
              disabled={isSigningOut}
            >
              {isSigningOut ? "Logging out..." : "Log out"}
            </button>
          )}
        </div>
      )}
    </header>
  );
}