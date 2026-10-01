import CategorySidebar from "@/app/components/category-sidebar";
import CustomerStorefront from "@/app/components/customer-storefront";
import supabase from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Product = {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  categories: { name: string } | null;
};

export default async function CustomerPage() {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, description, price, categories(name)")
    .eq("status", "active")
    .order("created_at", { ascending: false });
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
      <CategorySidebar />
      <main className="home-page">
        <CustomerStorefront
          products={productsWithImages}
          catalogError={Boolean(error)}
        />
      </main>
    </div>
  );
}
