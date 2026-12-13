"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type SessionBooking = {
  id: number;
  mentorName: string;
  startsAt: string;
  endsAt: string;
  amountInr: number;
  status: string;
  paymentStatus: string;
  paymentNotice: string;
};

function formatSessionTime(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default function SessionsPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<SessionBooking[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/bookings", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) {
          throw new Error(result.detail ?? "Could not load your sessions.");
        }
        if (active) setSessions(result as SessionBooking[]);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your sessions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="signup-page">
      <header className="site-header dashboard-header">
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
        <Link className="dashboard-link" href="/dashboard">Dashboard</Link>
      </header>

      <main className="mentoring-layout">
        <section className="mentoring-heading">
          <p className="eyebrow">YOUR BOOKINGS</p>
          <h1>My sessions</h1>
          <p>Keep track of your mentor booking requests.</p>
        </section>
        {loading && <p className="mentoring-state">Loading your sessions…</p>}
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        {!loading && !error && sessions.length === 0 && (
          <section className="mentor-card empty-sessions">
            <h2>No sessions yet</h2>
            <p>Explore sample mentors to create a dummy booking request.</p>
            <Link className="submit-button mentor-view-button" href="/mentors">Explore mentors</Link>
          </section>
        )}
        {!loading && !error && sessions.length > 0 && (
          <section className="session-list">
            {sessions.map((session) => (
              <article className="mentor-card session-card" key={session.id}>
                <div className="session-card-heading">
                  <div>
                    <p className="eyebrow">SESSION REQUEST #{session.id}</p>
                    <h2>{session.mentorName}</h2>
                  </div>
                  <span className="role-pill">{session.status.replaceAll("_", " ")}</span>
                </div>
                <p><strong>Requested time:</strong> {formatSessionTime(session.startsAt)}</p>
                <p><strong>Rate:</strong> ₹{session.amountInr.toLocaleString("en-IN")} / hour</p>
                <p><strong>Payment:</strong> {session.paymentStatus.replaceAll("_", " ")}</p>
                <div className="demo-notice">{session.paymentNotice}</div>
                <p className="mentor-description">
                  Teams meeting links and reminders are not active until their integrations are configured.
                </p>
              </article>
            ))}
          </section>
        )}
      </main>
      <footer className="page-footer">Switch Mantra. Find your next move.</footer>
    </div>
  );
}
