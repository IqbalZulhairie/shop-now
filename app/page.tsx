import CategorySidebar from "@/app/components/category-sidebar";
import supabase from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Product = {
  id: number;
  name: string;
  description: string | null;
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
  const products = (data as Product[] | null) ?? [];

  return (
    <div className="home-shell">
      <CategorySidebar selectedCategory={selectedCategory} />
      <main className="home-page">
      <section style={{ maxWidth: "1400px", margin: "0 auto", padding: "3rem 7rem" }}>
        {error ? (
          <p role="alert">Products are unavailable right now.</p>
        ) : products.length === 0 ? (
          <p>No products are available right now.</p>
        ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
          {products.map((product) => (
            <article
              key={product.id}
              style={{
                background: "#fff",
                border: "1px solid #dfe7df",
                padding: "1.5rem",
                boxShadow: "0 16px 30px rgba(24, 63, 58, 0.04)",
              }}
            >
              <div
                style={{
                  display: "grid",
                  placeItems: "center",
                  minHeight: "180px",
                  marginBottom: "1rem",
                  background: "linear-gradient(135deg, #eef2ff, #fdf3dd)",
                  color: "#183f3a",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  fontSize: "0.72rem",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <img src = "https://images.ctfassets.net/hnk2vsx53n6l/9pINopvGVuZcB1x6W1gBU/6585c65c054bdedba67ba83fd9110fae/73139316e29030a6645aa6a4a75a4b49dcd15893.png?w=1200&h=1200&fm=avif&f=center&fit=fill&q=80" />
                <span
                  style={{
                    position: "absolute",
                    left: "1rem",
                    bottom: "0.8rem",
                    background: "rgba(24, 63, 58, 0.8)",
                    color: "#f5f3ed",
                    padding: "0.35rem 0.6rem",
                    fontSize: "0.62rem",
                    letterSpacing: "0.12em",
                  }}
                >
                  {product.categories?.name ?? "Uncategorized"}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
                <div>
                  <h3 style={{ margin: "0 0 0.6rem", fontSize: "1.25rem", fontWeight: 500, color: "#183f3a" }}>{product.name}</h3>
                  {product.description && <p style={{ margin: "0 0 0.6rem", color: "#40514a" }}>{product.description}</p>}
                  <p style={{ margin: 0, color: "#40514a" }}>
                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.price)}
                  </p>
                </div>
                <button
                  type="button"
                  style={{
                    border: "none",
                    background: "#183f3a",
                    color: "#f5f3ed",
                    padding: "0.75rem 1rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Add
                </button>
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
