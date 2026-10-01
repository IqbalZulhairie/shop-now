import CategorySidebar from "@/app/components/category-sidebar";
import Image from "next/image";
import supabase from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Product = {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number;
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
        ? "id, name, description, price, categories!inner(name, slug)"
        : "id, name, description, price, categories(name, slug)"
    )
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (selectedCategory) {
    productQuery = productQuery.eq("categories.slug", selectedCategory);
  }

  const { data, error } = await productQuery;
  const products = (data as Omit<Product, "image_url">[] | null) ?? [];
  let images: { product_id: number; image_url: string }[] = [];

  if (!error && products.length > 0) {
    const { data: imageData } = await supabase
      .from("product_images")
      .select("product_id, image_url")
      .in("product_id", products.map((product) => product.id));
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
        {error ? (
          <p role="alert">Products are unavailable right now.</p>
        ) : products.length === 0 ? (
          <p>No products are available right now.</p>
        ) : (
        <div className="product-grid">
          {productsWithImages.map((product) => (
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
                  {product.description && <p className="product-card__description">{product.description}</p>}
                </div>
                <div className="product-card__footer">
                  <p className="product-card__price">
                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.price)}
                  </p>
                  <button className="product-card__add" type="button">Add</button>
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
