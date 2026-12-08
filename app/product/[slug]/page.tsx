import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGallery from "@/app/components/product-gallery";
import ProductAddToCart from "@/app/components/product-add-to-cart";
import supabase from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  categories: { name: string; slug: string } | { name: string; slug: string }[] | null;
};

type ProductImage = {
  image_url: string;
};

function getCategory(product: Product) {
  return Array.isArray(product.categories)
    ? product.categories[0] ?? null
    : product.categories;
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, description, price, stock, categories(name, slug)")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (error) throw new Error(`Could not load product: ${error.message}`);
  if (!data) notFound();

  const product = data as Product;
  const { data: imageData, error: imageError } = await supabase
    .from("product_images")
    .select("image_url")
    .eq("product_id", product.id);

  if (imageError) throw new Error(`Could not load product images: ${imageError.message}`);

  const images = ((imageData as ProductImage[] | null) ?? []).map((image) => image.image_url);
  const category = getCategory(product);

  return (
    <main className="product-detail-page">
      <div className="product-detail">
        <div className="product-detail__layout">
          <ProductGallery images={images} productName={product.name} />

          <section className="product-detail__info" aria-labelledby="product-detail-title">
            <p className="eyebrow">The collection</p>
            {category && (
              <Link className="product-detail__category" href={`/?category=${encodeURIComponent(category.slug)}`}>
                {category.name}
              </Link>
            )}
            <h1 id="product-detail-title">{product.name}</h1>
            <p className="product-detail__price">
              {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.price)}
            </p>

            <div className="product-detail__availability">
              <span className={product.stock > 0 ? "is-available" : "is-sold-out"} aria-hidden="true" />
              {product.stock > 0 ? `${product.stock} available` : "Currently out of stock"}
            </div>
            <ProductAddToCart
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                description: product.description,
                image_url: images[0] ?? null,
                price: product.price,
                stock: product.stock,
                categories: category ? { name: category.name } : null,
              }}
              stock={product.stock}
            />

            <div className="product-detail__description">
              <h2>About this piece</h2>
              <p>{product.description || "A thoughtful addition to your everyday collection."}</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
