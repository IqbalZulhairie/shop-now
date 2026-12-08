import CategorySidebar from "@/app/components/category-sidebar";
import CustomerStorefront from "@/app/components/customer-storefront";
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
  categories: { name: string } | null;
};

export default async function CustomerPage({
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
      <CategorySidebar selectedCategory={selectedCategory} basePath="/customer" />
      <main className="home-page">
        <CustomerStorefront
          products={productsWithImages}
          catalogError={Boolean(error || imageError)}
        />
      </main>
    </div>
  );
}
