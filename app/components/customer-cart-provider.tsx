"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type CartProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  price: number;
  stock: number;
  categories: { name: string } | null;
};

type CartLine = {
  product: CartProduct;
  quantity: number;
};

type CustomerCartContextValue = {
  cart: CartLine[];
  itemCount: number;
  subtotal: number;
  isCartOpen: boolean;
  addToCart: (product: CartProduct) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  openCart: () => void;
};

const CustomerCartContext = createContext<CustomerCartContextValue | null>(null);

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

export function useCustomerCart() {
  const context = useContext(CustomerCartContext);
  if (!context) {
    throw new Error("useCustomerCart must be used within CustomerCartProvider.");
  }
  return context;
}

export default function CustomerCartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const itemCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = cart.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0
  );

  function addToCart(product: CartProduct) {
    setCart((current) => {
      const existingLine = current.find((line) => line.product.id === product.id);
      if (product.stock <= 0 || (existingLine?.quantity ?? 0) >= product.stock) {
        return current;
      }
      if (!existingLine) return [...current, { product, quantity: 1 }];

      return current.map((line) =>
        line.product.id === product.id
          ? { ...line, product, quantity: line.quantity + 1 }
          : line
      );
    });
  }

  function updateQuantity(productId: number, quantity: number) {
    setCart((current) => {
      const line = current.find((item) => item.product.id === productId);
      if (quantity < 1 || !line || line.product.stock <= 0) {
        return current.filter((item) => item.product.id !== productId);
      }

      return current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(quantity, item.product.stock) }
          : item
      );
    });
  }

  const value: CustomerCartContextValue = {
    cart,
    itemCount,
    subtotal,
    isCartOpen,
    addToCart,
    updateQuantity,
    openCart: () => setIsCartOpen(true),
  };

  return (
    <CustomerCartContext.Provider value={value}>
      {children}
      {isCartOpen && (
        <div className="customer-cart-overlay" onClick={() => setIsCartOpen(false)}>
          <aside
            className="customer-cart"
            id="customer-cart"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-cart-title"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsCartOpen(false);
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
                onClick={() => setIsCartOpen(false)}
                autoFocus
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="customer-cart__empty">
                <p>Your bag is taking a breather.</p>
                <button type="button" onClick={() => setIsCartOpen(false)}>
                  Continue browsing <span aria-hidden="true">→</span>
                </button>
              </div>
            ) : (
              <>
                <ul className="customer-cart__items">
                  {cart.map(({ product, quantity }) => (
                    <li className="customer-cart__item" key={product.id}>
                      <div className="customer-cart__product">
                        {product.image_url && (
                          <Image
                            src={product.image_url}
                            alt=""
                            width={64}
                            height={64}
                            unoptimized
                          />
                        )}
                        <div>
                          <p className="customer-cart__category">
                            {product.categories?.name ?? "Uncategorized"}
                          </p>
                          <h3>{product.name}</h3>
                          <p className="customer-cart__price">
                            {formatPrice(product.price * quantity)}
                          </p>
                        </div>
                      </div>
                      <div className="customer-cart__controls">
                        <div
                          className="customer-cart__stepper"
                          aria-label={`Quantity: ${quantity}`}
                        >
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
                            disabled={quantity >= product.stock}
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
    </CustomerCartContext.Provider>
  );
}
