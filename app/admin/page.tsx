"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import supabase from "@/lib/supabase";

type Product = {
  id: number;
  category_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  status: string;
  categories: { name: string } | { name: string }[] | null;
};

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
};

type ProductEditor = Product | "new" | null;
type CategoryEditor = Category | "new" | null;
type AdminState = "loading" | "ready" | "signed-out" | "forbidden" | "error";

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getCategoryName(product: Product) {
  return Array.isArray(product.categories)
    ? product.categories[0]?.name ?? null
    : product.categories?.name ?? null;
}

export default function AdminPage() {
  const router = useRouter();
  const [adminState, setAdminState] = useState<AdminState>("loading");
  const [activeTab, setActiveTab] = useState<"products" | "categories">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productEditor, setProductEditor] = useState<ProductEditor>(null);
  const [categoryEditor, setCategoryEditor] = useState<CategoryEditor>(null);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    setErrorMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setErrorMessage(error.message);
      setIsSigningOut(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  async function loadCatalog() {
    const [productResult, categoryResult] = await Promise.all([
      supabase
        .from("products")
        .select("id, category_id, name, slug, description, price, stock, status, categories(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("categories")
        .select("id, name, slug, description")
        .order("name"),
    ]);

    if (productResult.error) throw new Error(productResult.error.message);
    if (categoryResult.error) throw new Error(categoryResult.error.message);

    setProducts((productResult.data as Product[] | null) ?? []);
    setCategories((categoryResult.data as Category[] | null) ?? []);
  }

  useEffect(() => {
    async function verifyAdmin() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        setAdminState("signed-out");
        return;
      }

      let role = data.user.app_metadata?.role;
      if (role !== "admin") {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        role = profile?.role;
      }

      if (role !== "admin") {
        setAdminState("forbidden");
        return;
      }

      try {
        await loadCatalog();
        setAdminState("ready");
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Could not load the catalog.");
        setAdminState("error");
      }
    }

    void verifyAdmin();
  }, []);

  async function refreshCatalog() {
    await loadCatalog();
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setNotice("");
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const categoryValue = String(formData.get("category_id") ?? "");
    const values = {
      name,
      slug: slugify(name),
      description: String(formData.get("description") ?? "").trim() || null,
      price: Number(formData.get("price")),
      stock: Number(formData.get("stock")),
      category_id: categoryValue ? Number(categoryValue) : null,
    };

    const result = productEditor === "new"
      ? await supabase.from("products").insert({ ...values, status: "active" })
      : await supabase.from("products").update(values).eq("id", productEditor?.id);

    if (result.error) {
      setErrorMessage(result.error.message);
      setIsSaving(false);
      return;
    }

    try {
      await refreshCatalog();
      setProductEditor(null);
      setNotice(productEditor === "new" ? "Product added." : "Product updated.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The catalog could not be refreshed.");
    }
    setIsSaving(false);
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setNotice("");
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const values = {
      name,
      slug: slugify(name),
      description: String(formData.get("description") ?? "").trim() || null,
    };

    const result = categoryEditor === "new"
      ? await supabase.from("categories").insert(values)
      : await supabase.from("categories").update(values).eq("id", categoryEditor?.id);

    if (result.error) {
      setErrorMessage(result.error.message);
      setIsSaving(false);
      return;
    }

    try {
      await refreshCatalog();
      setCategoryEditor(null);
      setNotice(categoryEditor === "new" ? "Category added." : "Category updated.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The catalog could not be refreshed.");
    }
    setIsSaving(false);
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setNotice("");
    setErrorMessage("");
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    await refreshCatalog();
    setNotice("Product deleted.");
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete ${category.name}? This cannot be undone.`)) return;
    setNotice("");
    setErrorMessage("");
    const { error } = await supabase.from("categories").delete().eq("id", category.id);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    await refreshCatalog();
    setNotice("Category deleted.");
  }

  if (adminState === "loading") {
    return <main className="admin-page"><p className="admin-loading">Checking admin access...</p></main>;
  }

  if (adminState === "signed-out" || adminState === "forbidden") {
    return (
      <main className="admin-page">
        <section className="admin-access" aria-labelledby="admin-access-title">
          <p className="eyebrow">Shop Now / Admin</p>
          <h1 id="admin-access-title">Admin access required.</h1>
          <p>{adminState === "signed-out" ? "Sign in with an administrator account to manage the catalog." : "This account does not have permission to manage the catalog."}</p>
          <Link className="admin-button admin-button--primary" href="/login">Go to sign in <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-workspace">
        <header className="admin-heading">
          <div>
            <p className="eyebrow">Shop Now / Admin</p>
            <h1>Catalog management</h1>
          </div>
          <div className="admin-heading__actions">
            <Link className="admin-store-link" href="/">View storefront <span aria-hidden="true">↗</span></Link>
            <button className="admin-button admin-button--quiet" type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}>
              {isSigningOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </header>

        <section className="admin-summary" aria-label="Catalog overview">
          <div><span>PRODUCTS</span><strong>{products.length}</strong></div>
          <div><span>CATEGORIES</span><strong>{categories.length}</strong></div>
          <div><span>OUT OF STOCK</span><strong>{products.filter((product) => product.stock === 0).length}</strong></div>
        </section>

        <div className="admin-toolbar">
          <div className="admin-tabs" role="tablist" aria-label="Catalog sections">
            <button className={activeTab === "products" ? "is-active" : ""} type="button" role="tab" aria-selected={activeTab === "products"} onClick={() => { setActiveTab("products"); setNotice(""); setErrorMessage(""); }}>
              Products <span>{products.length}</span>
            </button>
            <button className={activeTab === "categories" ? "is-active" : ""} type="button" role="tab" aria-selected={activeTab === "categories"} onClick={() => { setActiveTab("categories"); setNotice(""); setErrorMessage(""); }}>
              Categories <span>{categories.length}</span>
            </button>
          </div>
          <button
            className="admin-button admin-button--primary"
            type="button"
            onClick={() => {
              setNotice("");
              setErrorMessage("");
              if (activeTab === "products") setProductEditor("new");
              else setCategoryEditor("new");
            }}
          >
            <span aria-hidden="true">+</span> Add {activeTab === "products" ? "product" : "category"}
          </button>
        </div>

        {notice && <p className="admin-notice" role="status">{notice}</p>}
        {(errorMessage || adminState === "error") && <p className="admin-error" role="alert">{errorMessage || "The catalog could not be loaded."}</p>}

        {activeTab === "products" ? (
          <section className="admin-section" role="tabpanel" aria-label="Products">
            {productEditor && (
              <form className="admin-editor" onSubmit={saveProduct}>
                <div className="admin-editor__heading">
                  <div><p className="eyebrow">{productEditor === "new" ? "New listing" : "Product details"}</p><h2>{productEditor === "new" ? "Add a product" : "Edit product"}</h2></div>
                  <button className="admin-icon-button" type="button" aria-label="Close product form" onClick={() => setProductEditor(null)}>×</button>
                </div>
                <div className="admin-form-grid">
                  <label><span>Product name</span><input name="name" defaultValue={productEditor === "new" ? "" : productEditor.name} maxLength={120} required /></label>
                  <label><span>Category</span><select name="category_id" defaultValue={productEditor === "new" ? "" : productEditor.category_id ?? ""}><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                  <label><span>Price (USD)</span><input name="price" type="number" min="0" step="0.01" defaultValue={productEditor === "new" ? "" : productEditor.price} required /></label>
                  <label><span>Stock</span><input name="stock" type="number" min="0" step="1" defaultValue={productEditor === "new" ? 0 : productEditor.stock} required /></label>
                  <label className="admin-form-grid__wide"><span>Description</span><textarea name="description" rows={3} defaultValue={productEditor === "new" ? "" : productEditor.description ?? ""} maxLength={1000} /></label>
                </div>
                <div className="admin-editor__actions"><button className="admin-button admin-button--quiet" type="button" onClick={() => setProductEditor(null)}>Cancel</button><button className="admin-button admin-button--primary" type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save product"}</button></div>
              </form>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Status</th><th scope="col"><span className="admin-visually-hidden">Actions</span></th></tr></thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td><strong>{product.name}</strong><small>/{product.slug}</small></td>
                      <td>{getCategoryName(product) ?? "Uncategorized"}</td>
                      <td>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.price)}</td>
                      <td>{product.stock}</td>
                      <td><span className={`admin-status ${product.status === "active" ? "admin-status--active" : ""}`}>{product.status}</span></td>
                      <td><div className="admin-row-actions"><button type="button" onClick={() => { setNotice(""); setErrorMessage(""); setProductEditor(product); }}>Edit</button><button type="button" className="admin-delete" onClick={() => void deleteProduct(product)}>Delete</button></div></td>
                    </tr>
                  ))}
                  {products.length === 0 && <tr><td className="admin-empty" colSpan={6}>No products yet. Add a product to start your catalog.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="admin-section" role="tabpanel" aria-label="Categories">
            {categoryEditor && (
              <form className="admin-editor" onSubmit={saveCategory}>
                <div className="admin-editor__heading">
                  <div><p className="eyebrow">{categoryEditor === "new" ? "New collection" : "Category details"}</p><h2>{categoryEditor === "new" ? "Add a category" : "Edit category"}</h2></div>
                  <button className="admin-icon-button" type="button" aria-label="Close category form" onClick={() => setCategoryEditor(null)}>×</button>
                </div>
                <div className="admin-form-grid">
                  <label><span>Category name</span><input name="name" defaultValue={categoryEditor === "new" ? "" : categoryEditor.name} maxLength={80} required /></label>
                  <label className="admin-form-grid__wide"><span>Description</span><textarea name="description" rows={3} defaultValue={categoryEditor === "new" ? "" : categoryEditor.description ?? ""} maxLength={300} /></label>
                </div>
                <div className="admin-editor__actions"><button className="admin-button admin-button--quiet" type="button" onClick={() => setCategoryEditor(null)}>Cancel</button><button className="admin-button admin-button--primary" type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save category"}</button></div>
              </form>
            )}

            <div className="admin-category-list">
              {categories.map((category) => (
                <article className="admin-category-row" key={category.id}>
                  <div className="admin-category-row__index">{String(category.id).padStart(2, "0")}</div>
                  <div className="admin-category-row__details"><h2>{category.name}</h2><p>/{category.slug}</p>{category.description && <small>{category.description}</small>}</div>
                  <div className="admin-category-row__count">{products.filter((product) => product.category_id === category.id).length} products</div>
                  <div className="admin-row-actions"><button type="button" onClick={() => { setNotice(""); setErrorMessage(""); setCategoryEditor(category); }}>Edit</button><button type="button" className="admin-delete" onClick={() => void deleteCategory(category)}>Delete</button></div>
                </article>
              ))}
              {categories.length === 0 && <p className="admin-empty">No categories yet. Add a category to organize products.</p>}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}