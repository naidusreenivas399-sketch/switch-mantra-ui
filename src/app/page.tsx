"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type SignupResponse = {
  detail?: string;
  message?: string;
};

export default function Home() {
  const [workStatus, setWorkStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error" | "info";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const phone = String(formData.get("phoneNumber") ?? "").replace(/\D/g, "");
    if (phone.length !== 10) {
      setFeedback({ kind: "error", message: "Enter a valid 10-digit mobile number." });
      return;
    }

    if (!workStatus) {
      setFeedback({ kind: "error", message: "Choose your current work status." });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          email: formData.get("email"),
          password: formData.get("password"),
          phoneNumber: `+91${phone}`,
          workStatus,
          marketingUpdates: formData.get("marketingUpdates") === "on",
        }),
      });

      const result = (await response.json()) as SignupResponse;
      if (!response.ok) {
        throw new Error(result.detail ?? result.message ?? "We couldn't create your account.");
      }

      setFeedback({
        kind: "success",
        message: "Your account is ready. You can now sign in with your email and password.",
      });
      form.reset();
      setWorkStatus("");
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
          Already registered? <Link href="/login">Log in</Link>
        </p>
      </header>

      <main className="signup-layout">
        <section className="form-card" aria-labelledby="signup-title">
          <div className="form-heading">
            <p className="eyebrow">MAKE YOUR NEXT MOVE MATTER</p>
            <h1 id="signup-title">Create your profile</h1>
            <p>Join Switch Mantra and discover what’s next.</p>
          </div>

          <div className="signup-content">
            <div className="google-section">
              <p>Sign up with</p>
              <button
                className="google-button"
                onClick={() => setFeedback({
                  kind: "info",
                  message: "Google signup isn’t configured on the backend yet. Use your email to create an account for now.",
                })}
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M21.6 12.23c0-.72-.06-1.42-.18-2.09H12v3.95h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.25c1.9-1.75 2.97-4.33 2.97-7.42Z" />
                  <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.35l-3.25-2.54c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.58-4.12H3.06v2.62A10 10 0 0 0 12 22Z" />
                  <path fill="#FBBC05" d="M6.42 13.95a6 6 0 0 1 0-3.9V7.43H3.06a10 10 0 0 0 0 9.14l3.36-2.62Z" />
                  <path fill="#EA4335" d="M12 5.93c1.47 0 2.79.5 3.83 1.52l2.88-2.88A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.94 5.43l3.36 2.62C7.2 7.69 9.4 5.93 12 5.93Z" />
                </svg>
                Continue with Google
              </button>
              <small>Quick and secure sign up</small>
            </div>

            <div className="or-divider"><span>or sign up with email</span></div>

            <form action="/api/auth/signup" className="signup-form" method="post" onSubmit={handleSubmit}>
              <label className="field">
                <span>Full name <span className="required">*</span></span>
                <input
                  autoComplete="name"
                  name="fullName"
                  placeholder="What should we call you?"
                  required
                  maxLength={150}
                />
              </label>

              <label className="field">
                <span>Email address <span className="required">*</span></span>
                <input
                  autoComplete="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
                <small>We’ll send account updates to this email.</small>
              </label>

              <label className="field">
                <span>Password <span className="required">*</span></span>
                <input
                  autoComplete="new-password"
                  name="password"
                  type="password"
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                />
                <small>Use at least 8 characters to keep your account secure.</small>
              </label>

              <label className="field">
                <span>Mobile number <span className="required">*</span></span>
                <div className="phone-input">
                  <span aria-hidden="true">+91</span>
                  <input
                    autoComplete="tel-national"
                    inputMode="numeric"
                    maxLength={10}
                    name="phoneNumber"
                    pattern="[0-9]{10}"
                    placeholder="10-digit mobile number"
                    required
                    type="tel"
                  />
                </div>
                <small>We’ll use this number for relevant career updates.</small>
              </label>

              <fieldset className="work-status">
                <legend>Work status <span className="required">*</span></legend>
                <div className="status-options">
                  <label className={`status-option${workStatus === "EXPERIENCED" ? " selected" : ""}`}>
                    <input
                      checked={workStatus === "EXPERIENCED"}
                      name="workStatus"
                      onChange={() => setWorkStatus("EXPERIENCED")}
                      type="radio"
                      value="EXPERIENCED"
                    />
                    <span className="status-copy">
                      <strong>I’m experienced</strong>
                      <small>I have professional work experience</small>
                    </span>
                    <span className="status-icon" aria-hidden="true">▣</span>
                  </label>
                  <label className={`status-option${workStatus === "FRESHER" ? " selected" : ""}`}>
                    <input
                      checked={workStatus === "FRESHER"}
                      name="workStatus"
                      onChange={() => setWorkStatus("FRESHER")}
                      type="radio"
                      value="FRESHER"
                    />
                    <span className="status-copy">
                      <strong>I’m a fresher</strong>
                      <small>I’m a student or starting my career</small>
                    </span>
                    <span className="status-icon" aria-hidden="true">✧</span>
                  </label>
                </div>
              </fieldset>

              <label className="updates-consent">
                <input name="marketingUpdates" type="checkbox" />
                <span>Send me useful updates and promotions by SMS, email, and WhatsApp.</span>
              </label>

              <p className="terms">
                By creating an account, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.
              </p>

              {feedback && (
                <p className={`feedback feedback-${feedback.kind}`} role="status" aria-live="polite">
                  {feedback.message}
                </p>
              )}

              <button className="submit-button" disabled={isSubmitting} type="submit">
                {isSubmitting ? "Creating your account…" : "Create account"}
                {!isSubmitting && <span aria-hidden="true">→</span>}
              </button>
            </form>

          </div>
        </section>
      </main>
      <footer className="page-footer">Switch Mantra. Find your next move.</footer>
    </div>
  );
}
