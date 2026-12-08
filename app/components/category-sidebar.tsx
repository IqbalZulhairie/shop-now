import Link from "next/link";
import supabase from "@/lib/supabase";

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
};

export default async function CategorySidebar({
  selectedCategory,
  basePath = "/",
}: {
  selectedCategory?: string;
  basePath?: string;
} = {}) {
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, slug, description")
    .order("name");

  return (
    <aside className="category-sidebar" aria-labelledby="category-sidebar-title">
      <div className="category-sidebar__heading">
        <h2 id="category-sidebar-title">Categories</h2>
      </div>

      {error ? (
        <p className="category-sidebar__message">Categories are unavailable right now.</p>
      ) : (
        <nav aria-label="Product categories">
          <ul>
            <li>
              <Link href={basePath} aria-current={selectedCategory ? undefined : "page"}>
                <span aria-hidden="true">00</span>
                <strong>All products</strong>
                <i aria-hidden="true">↗</i>
              </Link>
            </li>
            {(categories as Category[]).map((category, index) => (
              <li key={category.id}>
                <Link
                  href={`${basePath}?category=${encodeURIComponent(category.slug)}`}
                  aria-current={selectedCategory === category.slug ? "page" : undefined}
                >
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <strong>{category.name}</strong>
                  {category.description && <small>{category.description}</small>}
                  <i aria-hidden="true">↗</i>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}