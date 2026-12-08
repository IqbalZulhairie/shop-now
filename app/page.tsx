import CategorySidebar from "@/app/components/category-sidebar";
import Link from "next/link";
import Image from "next/image";
import supabase from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  price: number;
  stock: number;
  categories: { name: string; slug: string } | null;
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: selectedCategory } = await searchParams;
  let productQuery = supabase
    .from("products")
    .select(
      selectedCategory
        ? "id, name, slug, description, price, stock, categories!inner(name, slug)"
        : "id, name, slug, description, price, stock, categories(name, slug)"
    )
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (selectedCategory) {
    productQuery = productQuery.eq("categories.slug", selectedCategory);
  }

  const { data, error } = await productQuery;
  const products = (data as Omit<Product, "image_url">[] | null) ?? [];
  let images: { product_id: number; image_url: string }[] = [];
  let imageError: string | null = null;

  if (!error && products.length > 0) {
    const { data: imageData, error: imagesQueryError } = await supabase
      .from("product_images")
      .select("product_id, image_url")
      .in("product_id", products.map((product) => product.id));
    imageError = imagesQueryError?.message ?? null;
    images = (imageData as typeof images | null) ?? [];
  }

  const productsWithImages = products.map((product) => ({
    ...product,
    image_url: images.find((image) => image.product_id === product.id)?.image_url ?? null,
  }));

  return (
    <div className="home-shell">
      <CategorySidebar selectedCategory={selectedCategory} />
      <main className="home-page">
      <section className="product-section">
        {error || imageError ? (
          <p role="alert">Products are unavailable right now.</p>
        ) : products.length === 0 ? (
          <p>No products are available right now.</p>
        ) : (
        <div className="product-grid">
          {productsWithImages.map((product) => (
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
                  {product.description && <p className="product-card__description">{product.description}</p>}
                </div>
                <div className="product-card__footer">
                  <p className="product-card__price">
                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.price)}
                  </p>
                  <Link className="product-card__add product-card__add--link" href={`/product/${encodeURIComponent(product.slug)}`}>
                    View details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
      </section>
      </main>
    </div>
  );
}
