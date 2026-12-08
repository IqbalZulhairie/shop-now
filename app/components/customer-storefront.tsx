"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import supabase from "@/lib/supabase";
import { useCustomerCart } from "@/app/components/customer-cart-provider";

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  price: number;
  stock: number;
  categories: { name: string } | null;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

export default function CustomerStorefront({
  products,
  catalogError,
}: {
  products: Product[];
  catalogError: boolean;
}) {
  const router = useRouter();
  const { addToCart, cart } = useCustomerCart();
  const [isStorefrontSessionVerified, setIsStorefrontSessionVerified] = useState(false);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function verifyCustomerSession() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      let role = data.user.app_metadata?.role;
      if (!role) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profileError) {
          if (isActive) setSessionError(`Could not verify your account. ${profileError.message}`);
          return;
        }
        role = profile?.role;
      }

      if (role !== "customer" && role !== "admin") {
        router.replace("/login");
        return;
      }

      if (isActive) setIsStorefrontSessionVerified(true);
    }

    void verifyCustomerSession();
    return () => {
      isActive = false;
    };
  }, [router]);

  if (!isStorefrontSessionVerified) {
    return (
      <p className="customer-catalog-message" role={sessionError ? "alert" : "status"}>
        {sessionError || "Checking customer session..."}
      </p>
    );
  }

  return (
    <>
      <section className="product-section customer-product-section" id="customer-catalog">
        <div className="customer-catalog-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2>Find your next favorite.</h2>
          </div>
          <p>{products.length} {products.length === 1 ? "piece" : "pieces"} in the shop</p>
        </div>

        {catalogError ? (
          <p className="customer-catalog-message" role="alert">
            Products are unavailable right now. Please try again shortly.
          </p>
        ) : products.length === 0 ? (
          <p className="customer-catalog-message">There are no products to show yet.</p>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <Link className="product-card__detail-link" href={`/product/${encodeURIComponent(product.slug)}`} aria-label={`View ${product.name} details`}>
                  <div className="product-card__image">
                    {product.image_url && (
                      <Image
                        className="product-card__photo"
                        src={product.image_url}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 760px) 100vw, (max-width: 1100px) 40vw, 25vw"
                      />
                    )}
                    <span className="product-card__category">
                      {product.categories?.name ?? "Uncategorized"}
                    </span>
                  </div>
                </Link>
                <div className="product-card__body">
                  <div className="product-card__copy">
                    <h3><Link className="product-card__title-link" href={`/product/${encodeURIComponent(product.slug)}`}>{product.name}</Link></h3>
                    {product.description && (
                      <p className="product-card__description">{product.description}</p>
                    )}
                  </div>
                  <div className="product-card__footer">
                    <p className="product-card__price">{formatPrice(product.price)}</p>
                    <button
                      className="product-card__add"
                      type="button"
                      onClick={() => addToCart(product)}
                      disabled={
                        product.stock <= 0 ||
                        (cart.find((line) => line.product.id === product.id)?.quantity ?? 0) >= product.stock
                      }
                    >
                      {product.stock <= 0
                        ? "Out of stock"
                        : (cart.find((line) => line.product.id === product.id)?.quantity ?? 0) >= product.stock
                          ? "Max in bag"
                          : "Add to bag"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </>
  );
}