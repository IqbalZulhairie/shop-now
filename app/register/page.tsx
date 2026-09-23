import Link from "next/link";

export default function RegisterPage() {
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
      </section>
    </main>
  );
}
