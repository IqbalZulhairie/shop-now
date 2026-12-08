"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import supabase from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirm-password") || "");

    if (password !== confirmPassword) {
      setErrorMessage("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });

    if (signOutError) {
      setErrorMessage(`Your password was updated, but we couldn't end the recovery session. ${signOutError.message}`);
      setIsSubmitting(false);
      return;
    }

    router.replace("/login");
  }

  return (
    <main className="login-page">
      <section className="login-panel login-panel--intro">
        <div>
          <p className="eyebrow">A fresh start</p>
          <h1>Make your next sign-in a breeze.</h1>
          <p className="login-intro__copy">
            Choose a new password to get back to your Shop Now account.
          </p>
        </div>
        <div className="login-mark" aria-hidden="true">
          <span>SN</span>
          <strong>SHOP NOW / 2026</strong>
        </div>
      </section>

      <section className="login-panel login-panel--form" aria-labelledby="reset-password-heading">
        <div>
          <div className="login-form-heading">
            <p className="eyebrow">New password</p>
            <h2 id="reset-password-heading">Set a new password.</h2>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="new-password">
              <span>New password</span>
              <input
                id="new-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>

            <label htmlFor="confirm-password">
              <span>Confirm new password</span>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>

            {errorMessage && <p className="login-error" role="alert">{errorMessage}</p>}

            <button className="login-submit" type="submit" disabled={isSubmitting}>
              <span>{isSubmitting ? "Updating password..." : "Update password"}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </form>

          <p className="login-footer">
            Need another link? <Link href="/forgot-password">Request a new reset</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
