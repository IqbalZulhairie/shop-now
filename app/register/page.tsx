"use client";

import Link from "next/link";
import { useState } from "react";
import supabase from "@/lib/supabase";

export default function RegisterPage() {
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    setIsRegistered(true);
    setIsSubmitting(false);
  }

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

      <section className="login-panel login-panel--form" aria-labelledby="register-heading">
        <div className="login-form-heading">
          <p className="eyebrow">New here?</p>
          <h2 id="register-heading">Create your account.</h2>
        </div>

        {isRegistered ? (
          <div className="login-success" role="status">
            <span className="login-success__number">ACCOUNT READY</span>
            <h3>Check your inbox.</h3>
            <p>
              We sent a confirmation link to your email address. Confirm it to finish setting up your account.
            </p>
            <Link className="login-success__link" href="/login">
              Continue to login ↗
            </Link>
          </div>
        ) : (
          <form className="login-form register-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">
            <span>Full name</span>
            <input id="register-name" type="text" name="name" placeholder="Your name" autoComplete="name" required />
          </label>
          <label htmlFor="register-email">
            <span>Email address</span>
            <input id="register-email" type="email" name="email" placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label htmlFor="register-password">
            <span>Password</span>
            <input id="register-password" type="password" name="password" placeholder="Choose a password" autoComplete="new-password" minLength={6} required />
          </label>
          <label className="login-checkbox" htmlFor="register-terms">
            <input id="register-terms" type="checkbox" name="terms" required />
            <span>I agree to the terms and privacy policy.</span>
          </label>
          {errorMessage && <p className="login-error" role="alert">{errorMessage}</p>}
          <button className="login-submit" type="submit" disabled={isSubmitting}>
            <span>{isSubmitting ? "Creating account..." : "Create account"}</span>
            <span aria-hidden="true">→</span>
          </button>
          </form>
        )}

        <p className="login-footer">
          Already have an account? <Link href="/login">Log in here</Link>
        </p>
      </section>
    </main>
  );
}
