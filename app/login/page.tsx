"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import supabase from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      setErrorMessage(error?.message || "Unable to sign in. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const metadataRole = data.user.app_metadata?.role;
    let role = metadataRole;

    if (!role) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profileError) {
        setErrorMessage(`Could not determine your account role. ${profileError.message}`);
        setIsSubmitting(false);
        return;
      }
      role = profile?.role;
    }

    if (role === "customer") {
      router.replace("/customer");
    } else if (role === "admin") {
      router.replace("/admin");
    } else {
      setErrorMessage("This account has no recognized shop role. Please contact support.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel login-panel--intro">
        <div>
          <p className="eyebrow">Your everyday edit</p>
          <h1>Good things are waiting.</h1>
          <p className="login-intro__copy">
            Sign in to keep your saved pieces close and pick up where you left off.
          </p>
        </div>
        <div className="login-mark" aria-hidden="true">
          <span>SN</span>
          <strong>SHOP NOW / 2026</strong>
        </div>
      </section>

      <section className="login-panel login-panel--form" aria-labelledby="login-heading">
        <div>
          <div className="login-form-heading">
            <p className="eyebrow">Welcome back</p>
            <h2 id="login-heading">Sign in to your account</h2>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">
              <span>Email address</span>
              <input id="email" name="email" type="email" autoComplete="email" required />
            </label>

            <label htmlFor="password">
              <span>Password</span>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>

            <div className="login-options">
              <label className="login-checkbox" htmlFor="remember">
                <input id="remember" name="remember" type="checkbox" />
                <span>Keep me signed in</span>
              </label>
              <Link href="/forgot-password">Forgot password?</Link>
            </div>

            {errorMessage && <p className="login-error" role="alert">{errorMessage}</p>}

            <button className="login-submit" type="submit" disabled={isSubmitting}>
              <span>{isSubmitting ? "Signing in..." : "Continue"}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </form>

          <p className="login-footer">
            New here? <Link href="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}