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
}: {
  selectedCategory?: string;
} = {}) {
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, slug, description")
    .order("name");

  return (
    <aside className="category-sidebar" aria-labelledby="category-sidebar-title">
      <p className="eyebrow">Browse</p>
      <h2 id="category-sidebar-title">Categories</h2>

      {error ? (
        <p className="category-sidebar__message">Categories are unavailable right now.</p>
      ) : (
        <nav aria-label="Product categories">
          <ul>
            <li>
              <Link href="/" aria-current={selectedCategory ? undefined : "page"}>
                <span>00</span>
                <strong>All products</strong>
                <i aria-hidden="true">↗</i>
              </Link>
            </li>
            {(categories as Category[]).map((category, index) => (
              <li key={category.id}>
                <Link
                  href={`/?category=${category.slug}`}
                  aria-current={selectedCategory === category.slug ? "page" : undefined}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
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