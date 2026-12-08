"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import supabase from "@/lib/supabase";
import { redirect } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxesStacked, faTags, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";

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
type AdminState = "loading" | "ready" | "signed-out" | "forbidden" | "access-error" | "error";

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
  const [adminState, setAdminState] = useState<AdminState>("loading");
  const [activeTab, setActiveTab] = useState<"products" | "categories">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productEditor, setProductEditor] = useState<ProductEditor>(null);
  const [imageEditor, setImageEditor] = useState<Product | null>(null);
  const [categoryEditor, setCategoryEditor] = useState<CategoryEditor>(null);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingImage, setIsSavingImage] = useState(false);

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
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profileError) {
          setErrorMessage(`Could not verify admin access. ${profileError.message}`);
          setAdminState("access-error");
          return;
        }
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

  async function finishMutation(successMessage: string) {
    try {
      await refreshCatalog();
      setNotice(successMessage);
    } catch (error) {
      setErrorMessage(
        `The change was saved, but the catalog could not refresh. ${error instanceof Error ? error.message : "Reload the page to see the latest data."}`
      );
    }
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

    const runProductSave = async () => productEditor === "new"
      ? await supabase.from("products").insert({ ...values, status: "active" }).select("id").maybeSingle()
      : await supabase.from("products").update(values).eq("id", productEditor?.id).select("id").maybeSingle();

    const result = await runProductSave();

    if (result.error || !result.data) {
      setErrorMessage(result.error?.message ?? "Product was not found or could not be changed.");
      setIsSaving(false);
      return;
    }

    setProductEditor(null);
    await finishMutation(productEditor === "new" ? "Product added." : "Product updated.");
    setIsSaving(false);
  }

  async function saveProductImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!imageEditor) return;

    setIsSavingImage(true);
    setNotice("");
    setErrorMessage("");

    const imageFile = new FormData(event.currentTarget).get("image");
    if (!(imageFile instanceof File) || imageFile.size === 0) {
      setErrorMessage("Choose an image to upload.");
      setIsSavingImage(false);
      return;
    }
    if (imageFile.size > 5 * 1024 * 1024) {
      setErrorMessage("Please choose an image smaller than 5 MB.");
      setIsSavingImage(false);
      return;
    }

    try {
      const imageUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("Could not read the selected image."));
        reader.readAsDataURL(imageFile);
      });
      const { error } = await supabase
        .from("product_images")
        .insert({ product_id: imageEditor.id, image_url: imageUrl });

      if (error) {
        setErrorMessage(error.message);
        setIsSavingImage(false);
        return;
      }

      setImageEditor(null);
      await finishMutation("Product image added.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The image could not be saved.");
    }

    setIsSavingImage(false);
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
      ? await supabase.from("categories").insert(values).select("id").maybeSingle()
      : await supabase.from("categories").update(values).eq("id", categoryEditor?.id).select("id").maybeSingle();

    if (result.error || !result.data) {
      setErrorMessage(result.error?.message ?? "Category was not found or could not be changed.");
      setIsSaving(false);
      return;
    }

    setCategoryEditor(null);
    await finishMutation(categoryEditor === "new" ? "Category added." : "Category updated.");
    setIsSaving(false);
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setNotice("");
    setErrorMessage("");
    const { data, error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id)
      .select("id")
      .maybeSingle();
    if (error || !data) {
      setErrorMessage(error?.message ?? "Product was not found or could not be deleted.");
      return;
    }
    await finishMutation("Product deleted.");
  }

  async function deleteCategory(category: Category) {
    const linkedProducts = products.filter((product) => product.category_id === category.id).length;
    if (linkedProducts > 0) {
      setErrorMessage("Move or remove this category's products before deleting it.");
      setNotice("");
      return;
    }
    if (!window.confirm(`Delete ${category.name}? This cannot be undone.`)) return;
    setNotice("");
    setErrorMessage("");
    const { data, error } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id)
      .select("id")
      .maybeSingle();
    if (error || !data) {
      setErrorMessage(error?.message ?? "Category was not found or could not be deleted.");
      return;
    }
    await finishMutation("Category deleted.");
  }

  if (adminState === "loading") {
    return <main className="admin-page"><p className="admin-loading">Checking admin access...</p></main>;
  }

  if (adminState === "signed-out") {
    redirect("/login");
  }

  if (adminState === "forbidden") {
    return (
      <main className="admin-page">
        <section className="admin-access">
          <p className="eyebrow">Seller workspace</p>
          <h1>Admin access required.</h1>
          <p>Your account doesn’t have permission to manage this catalog.</p>
          <Link className="admin-store-link" href="/">Return to storefront <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  if (adminState === "access-error") {
    return (
      <main className="admin-page">
        <section className="admin-access">
          <p className="eyebrow">Seller workspace</p>
          <h1>Could not verify access.</h1>
          <p role="alert">{errorMessage}</p>
          <Link className="admin-store-link" href="/login">Return to login <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-workspace">
        <header className="admin-heading">
          <div>
            <p className="eyebrow">Seller workspace</p>
            <h1 className="poetsen-one-regular">Catalog management</h1>
            <p className="admin-heading__copy">Keep your products and categories organized in one place.</p>
          </div>
          <span className="admin-heading__mark" aria-hidden="true">SN</span>
        </header>
        <section className="admin-summary" aria-label="Catalog overview">
          <article className="admin-summary__card">
            <span className="admin-summary__icon" aria-hidden="true"><FontAwesomeIcon icon={faBoxesStacked} /></span>
            <div><span>Products</span><strong>{products.length}</strong></div>
          </article>
          <article className="admin-summary__card">
            <span className="admin-summary__icon" aria-hidden="true"><FontAwesomeIcon icon={faTags} /></span>
            <div><span>Categories</span><strong>{categories.length}</strong></div>
          </article>
          <article className="admin-summary__card">
            <span className="admin-summary__icon" aria-hidden="true"><FontAwesomeIcon icon={faExclamationTriangle} /></span>
            <div><span>Out of stock</span><strong>{products.filter((product) => product.stock === 0).length}</strong></div>
          </article>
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

            {imageEditor && (
              <form className="admin-editor" onSubmit={saveProductImage}>
                <div className="admin-editor__heading">
                  <div><p className="eyebrow">Product image</p><h2>Add an image to {imageEditor.name}</h2></div>
                  <button className="admin-icon-button" type="button" aria-label="Close image form" onClick={() => setImageEditor(null)}>×</button>
                </div>
                <div className="admin-form-grid">
                  <label className="admin-form-grid__wide"><span>Choose image</span><input name="image" type="file" accept="image/*" required /></label>
                </div>
                <div className="admin-editor__actions">
                  <button className="admin-button admin-button--quiet" type="button" onClick={() => setImageEditor(null)}>Cancel</button>
                  <button className="admin-button admin-button--primary" type="submit" disabled={isSavingImage}>{isSavingImage ? "Adding..." : "Add image"}</button>
                </div>
              </form>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th scope="col">No.</th><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Status</th><th scope="col"><span className="admin-visually-hidden">Actions</span></th></tr></thead>
                <tbody>
                  {products.map((product, index) => (
                    <tr key={product.id}>
                      <td className="admin-table__index">{String(index + 1).padStart(2, "0")}</td>
                      <td><strong>{product.name}</strong><small>/{product.slug}</small></td>
                      <td>{getCategoryName(product) ?? "Uncategorized"}</td>
                      <td>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.price)}</td>
                      <td>{product.stock}</td>
                      <td><span className={`admin-status ${product.status === "active" ? "admin-status--active" : ""}`}>{product.status}</span></td>
                      <td><div className="admin-row-actions"><button className="admin-action-button admin-action-button--edit" type="button" onClick={() => { setNotice(""); setErrorMessage(""); setImageEditor(null); setProductEditor(product); }}>Edit</button><button className="admin-action-button admin-action-button--image" type="button" onClick={() => { setNotice(""); setErrorMessage(""); setProductEditor(null); setImageEditor(product); }}>Add image</button><button type="button" className="admin-action-button admin-action-button--delete" onClick={() => void deleteProduct(product)}>Delete</button></div></td>
                    </tr>
                  ))}
                  {products.length === 0 && <tr><td className="admin-empty" colSpan={7}>No products yet. Add a product to start your catalog.</td></tr>}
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
              {categories.map((category, index) => (
                <article className="admin-category-row" key={category.id}>
                  <div className="admin-category-row__index">{String(index + 1).padStart(2, "0")}</div>
                  <div className="admin-category-row__details"><h2>{category.name}</h2><p>/{category.slug}</p>{category.description && <small>{category.description}</small>}</div>
                  <div className="admin-category-row__count">{products.filter((product) => product.category_id === category.id).length} products</div>
                  <div className="admin-row-actions"><button className="admin-action-button admin-action-button--edit" type="button" onClick={() => { setNotice(""); setErrorMessage(""); setCategoryEditor(category); }}>Edit</button><button type="button" className="admin-action-button admin-action-button--delete" onClick={() => void deleteCategory(category)}>Delete</button></div>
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