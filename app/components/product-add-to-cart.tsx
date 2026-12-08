"use client";

import { useCustomerCart, type CartProduct } from "@/app/components/customer-cart-provider";

export default function ProductAddToCart({
  product,
  stock,
}: {
  product: CartProduct;
  stock: number;
}) {
  const { addToCart, openCart, cart } = useCustomerCart();
  const quantityInCart = cart.find((line) => line.product.id === product.id)?.quantity ?? 0;
  const isAvailable = stock > 0 && quantityInCart < stock;

  function handleAddToCart() {
    if (!isAvailable) return;
    addToCart(product);
    openCart();
  }

  return (
    <button
      className="product-detail__add"
      type="button"
      onClick={handleAddToCart}
      disabled={!isAvailable}
    >
      {stock <= 0 ? "Out of stock" : isAvailable ? "Add to bag" : "Max in bag"}
      {isAvailable && <span aria-hidden="true">↗</span>}
    </button>
  );
}
