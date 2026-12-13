"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type LoginResponse = {
  detail?: string;
  message?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });

      const result = (await response.json()) as LoginResponse;
      if (!response.ok) {
        throw new Error(result.detail ?? result.message ?? "We couldn't sign you in.");
      }

      setFeedback({ kind: "success", message: "You’re signed in successfully." });
      form.reset();
      const requestedPath = new URLSearchParams(window.location.search).get("next");
      let destination = "/dashboard";
      if (requestedPath) {
        try {
          const target = new URL(requestedPath, window.location.origin);
          if (target.origin === window.location.origin) {
            destination = `${target.pathname}${target.search}${target.hash}`;
          }
        } catch {
          destination = "/dashboard";
        }
      }
      router.replace(destination);
    } catch (error) {
      setFeedback({
        kind: "error",
        message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="signup-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Switch Mantra home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path d="M20 2.5a17.5 17.5 0 1 0 0 35 17.5 17.5 0 0 0 0-35Z" fill="currentColor" />
              <path d="m17.5 8 11 12-11 12V8Z" fill="white" />
              <path d="m17.5 20-8-8v16l8-8Z" fill="#BFCCFF" />
              <circle cx="17" cy="8" r="2" fill="white" />
            </svg>
          </span>
          <span className="brand-name">switch<span> mantra</span></span>
        </Link>
        <p className="header-note">
          New to Switch Mantra? <Link href="/">Create an account</Link>
        </p>
      </header>

      <main className="login-layout">
        <section className="form-card login-card" aria-labelledby="login-title">
          <div className="form-heading">
            <p className="eyebrow">WELCOME BACK</p>
            <h1 id="login-title">Log in to your profile</h1>
            <p>Pick up where you left off.</p>
          </div>

          <form action="/api/auth/login" className="signup-form" method="post" onSubmit={handleSubmit}>
            <label className="field">
              <span>Email address <span className="required">*</span></span>
              <input
                autoComplete="email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />
            </label>

            <label className="field">
              <span>Password <span className="required">*</span></span>
              <input
                autoComplete="current-password"
                name="password"
                placeholder="Enter your password"
                required
                type="password"
              />
            </label>

            {feedback && (
              <p className={`feedback feedback-${feedback.kind}`} role="status" aria-live="polite">
                {feedback.message}
              </p>
            )}

            <button className="submit-button" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Signing in…" : "Log in"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="login-register">
            Don’t have an account? <Link href="/">Sign up</Link>
          </p>
        </section>
      </main>
      <footer className="page-footer">Switch Mantra. Find your next move.</footer>
    </div>
  );
}
