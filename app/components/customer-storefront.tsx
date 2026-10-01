"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import supabase from "@/lib/supabase";

type Product = {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  categories: { name: string } | null;
};

type CartLine = {
  product: Product;
  quantity: number;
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
  const [isCustomerSessionVerified, setIsCustomerSessionVerified] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const itemCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = cart.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0
  );

  useEffect(() => {
    let isActive = true;

    async function verifyCustomerSession() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      let role = data.user.app_metadata?.role || data.user.user_metadata?.role;
      if (!role) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        role = profile?.role;
      }

      if (role !== "customer") {
        router.replace("/login");
        return;
      }

      if (isActive) setIsCustomerSessionVerified(true);
    }

    void verifyCustomerSession();
    return () => {
      isActive = false;
    };
  }, [router]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("customer-cart-update", {
        detail: { count: itemCount, total: subtotal },
      })
    );

    const handleCartToggle = () => setCartOpen(true);
    window.addEventListener("customer-cart-toggle", handleCartToggle);

    return () => {
      window.removeEventListener("customer-cart-toggle", handleCartToggle);
    };
  }, [itemCount, subtotal]);

  function addToCart(product: Product) {
    setCart((current) => {
      const existingLine = current.find((line) => line.product.id === product.id);

      if (!existingLine) return [...current, { product, quantity: 1 }];

      return current.map((line) =>
        line.product.id === product.id
          ? { ...line, quantity: line.quantity + 1 }
          : line
      );
    });
  }

  function updateQuantity(productId: number, quantity: number) {
    setCart((current) =>
      quantity < 1
        ? current.filter((line) => line.product.id !== productId)
        : current.map((line) =>
            line.product.id === productId ? { ...line, quantity } : line
          )
    );
  }

  if (!isCustomerSessionVerified) {
    return <p className="customer-catalog-message" role="status">Checking customer session...</p>;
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
                <div className="product-card__body">
                  <div className="product-card__copy">
                    <h3>{product.name}</h3>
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
                    >
                      Add to bag
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {cartOpen && (
        <div className="customer-cart-overlay" onClick={() => setCartOpen(false)}>
          <aside
            className="customer-cart"
            id="customer-cart"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-cart-title"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Escape") setCartOpen(false);
            }}
            tabIndex={-1}
          >
            <div className="customer-cart__header">
              <div>
                <p className="eyebrow">Your selection</p>
                <h2 id="customer-cart-title">Shopping bag</h2>
              </div>
              <button
                className="customer-cart__close"
                type="button"
                aria-label="Close shopping bag"
                onClick={() => setCartOpen(false)}
                autoFocus
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="customer-cart__empty">
                <p>Your bag is taking a breather.</p>
                <button type="button" onClick={() => setCartOpen(false)}>
                  Continue browsing <span aria-hidden="true">→</span>
                </button>
              </div>
            ) : (
              <>
                <ul className="customer-cart__items">
                  {cart.map(({ product, quantity }) => (
                    <li className="customer-cart__item" key={product.id}>
                      <div>
                        <p className="customer-cart__category">
                          {product.categories?.name ?? "Uncategorized"}
                        </p>
                        <h3>{product.name}</h3>
                        <p className="customer-cart__price">
                          {formatPrice(product.price * quantity)}
                        </p>
                      </div>
                      <div className="customer-cart__controls">
                        <div className="customer-cart__stepper" aria-label={`Quantity: ${quantity}`}>
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name} quantity`}
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name} quantity`}
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="customer-cart__remove"
                          type="button"
                          onClick={() => updateQuantity(product.id, 0)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="customer-cart__summary">
                  <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                  <p>Shipping and taxes are calculated at checkout.</p>
                  <button className="customer-cart__checkout" type="button" disabled>
                    Checkout <span aria-hidden="true">→</span>
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}