"use client";

import Link from "next/link";
import { useState } from "react";
import supabase from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    setIsEmailSent(true);
    setIsSubmitting(false);
  }

  return (
    <main className="login-page">
      <section className="login-panel login-panel--intro">
        <div>
          <p className="eyebrow">A fresh start</p>
          <h1>Let’s get you back in.</h1>
          <p className="login-intro__copy">
            A quick reset is all it takes to get back to the things you love.
          </p>
        </div>
        <div className="login-mark" aria-hidden="true">
          <span>SN</span>
          <strong>SHOP NOW / 2026</strong>
        </div>
      </section>

      <section className="login-panel login-panel--form" aria-labelledby="forgot-password-heading">
        <div>
          <div className="login-form-heading">
            <p className="eyebrow">Password reset</p>
            <h2 id="forgot-password-heading">Forgot your password?</h2>
          </div>

          {isEmailSent ? (
            <div className="login-success" role="status">
              <span className="login-success__number">CHECK YOUR INBOX</span>
              <h3>Look out for a reset link.</h3>
              <p>
                If an account is associated with that email, we’ll send a secure link to reset its password.
              </p>
              <Link className="login-success__link" href="/login">
                Return to sign in ↗
              </Link>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleSubmit}>
              <label htmlFor="forgot-password-email">
                <span>Email address</span>
                <input
                  id="forgot-password-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </label>

              {errorMessage && <p className="login-error" role="alert">{errorMessage}</p>}

              <button className="login-submit" type="submit" disabled={isSubmitting}>
                <span>{isSubmitting ? "Sending link..." : "Send reset link"}</span>
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}

          <p className="login-footer">
            Remembered it? <Link href="/login">Back to sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
