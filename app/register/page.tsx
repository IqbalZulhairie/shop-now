
import Link from "next/link";
import supabase from "@/lib/supabase";

type Category = Record<string, unknown>;

function getCategoryLabel(category: Category) {
  const label = category.name ?? category.title ?? category.slug ?? category.id;
  return label ? String(label) : "Unnamed category";
}

function getCategoryDetails(category: Category) {
  return Object.entries(category)
    .filter(([key]) => !["name", "title", "slug", "id"].includes(key))
    .map(([key, value]) => `${key}: ${String(value)}`)
    .join(" · ");
}

export default async function RegisterPage() {
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*");

  return (
    <main className="login-page register-page">
      <section className="login-panel login-panel--intro">
        <div>
          <p className="eyebrow">A better way to shop</p>
          <h1>Make room for the good stuff.</h1>
          <p className="login-intro__copy">
            Save your favorite finds, follow every delivery, and make checkout feel effortless.
          </p>
        </div>

        <div className="login-mark" aria-hidden="true">
          <span>02</span>
          <strong>SHOP NOW</strong>
        </div>
      </section>

      <section className="login-panel login-panel--form">
        <div className="login-form-heading">
          <p className="eyebrow">New here?</p>
          <h2>Create your account.</h2>
        </div>

        <form className="login-form register-form">
          <label>
            <span>Full name</span>
            <input type="text" name="name" placeholder="Your name" autoComplete="name" required />
          </label>
          <label>
            <span>Email address</span>
            <input type="email" name="email" placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" name="password" placeholder="Choose a password" autoComplete="new-password" required />
          </label>
          <label className="login-checkbox">
            <input type="checkbox" name="terms" required />
            <span>I agree to the terms and privacy policy.</span>
          </label>
          <button className="login-submit" type="submit">
            <span>Create account</span>
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="login-footer">
          Already have an account? <Link href="/login">Log in here</Link>
        </p>

        <section className="category-list" aria-labelledby="category-heading">
          <div className="category-list__heading">
            <p className="eyebrow">From our shelves</p>
            <h2 id="category-heading">Browse categories</h2>
          </div>
          {error ? (
            <p className="category-list__message">Categories could not be loaded right now.</p>
          ) : categories?.length ? (
            <ul>
              {categories.map((category, index) => (
                <li key={String(category.id ?? category.slug ?? index)}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{getCategoryLabel(category)}</strong>
                    {getCategoryDetails(category) && <small>{getCategoryDetails(category)}</small>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="category-list__message">No categories found.</p>
          )}
        </section>
      </section>
    </main>
  );
}
