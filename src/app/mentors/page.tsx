"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Mentor = {
  publicId: string;
  displayName: string;
  headline: string;
  description: string;
  expertise: string;
  yearsExperience: number;
  hourlyRateInr: number;
  demo: boolean;
};

export default function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredMentors = mentors.filter((mentor) =>
    [
      mentor.displayName,
      mentor.headline,
      mentor.description,
      mentor.expertise,
    ].some((value) => value.toLocaleLowerCase().includes(normalizedSearch)),
  );

  useEffect(() => {
    let active = true;
    fetch("/api/mentors", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as Mentor[] | { detail?: string };
        if (!response.ok) {
          throw new Error("detail" in result ? result.detail : "Could not load mentors.");
        }
        if (active) setMentors(result as Mentor[]);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load mentors.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
          <p className="eyebrow">CAREER GUIDANCE</p>
          <h1>Talk to a mentor</h1>
          <p>Explore mentors and find a time to discuss your next move.</p>
          <label className="mentor-search">
            <span>Search mentors</span>
            <input
              aria-label="Search mentors by name, role, or expertise"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Try product, engineering, UX…"
              type="search"
              value={search}
            />
          </label>
          <div className="demo-notice">
            These are sample mentor profiles. Bookings currently show a dummy payment status only;
            no payment is taken and no session is confirmed.
          </div>
        </section>

        {loading && <p className="mentoring-state">Loading mentors…</p>}
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        {!loading && !error && (
          <section className="mentor-grid" aria-label="Available mentors">
            {filteredMentors.map((mentor) => (
              <article className="mentor-card" key={mentor.publicId}>
                <div className="mentor-avatar" aria-hidden="true">
                  {mentor.displayName.slice(0, 1)}
                </div>
                <p className="eyebrow">SAMPLE MENTOR</p>
                <h2>{mentor.displayName}</h2>
                <p className="mentor-headline">{mentor.headline}</p>
                <p className="mentor-description">{mentor.description}</p>
                <p className="mentor-expertise">{mentor.expertise}</p>
                <div className="mentor-card-footer">
                  <span>{mentor.yearsExperience} years experience</span>
                  <strong>₹{mentor.hourlyRateInr.toLocaleString("en-IN")} / hour</strong>
                </div>
                <Link className="submit-button mentor-view-button" href={`/mentors/${mentor.publicId}`}>
                  View profile &amp; slots
                </Link>
              </article>
            ))}
            {mentors.length === 0 && <p className="mentoring-state">No mentors are available yet.</p>}
            {mentors.length > 0 && filteredMentors.length === 0 && (
              <p className="mentoring-state">No mentors match “{search}”. Try another name or skill.</p>
            )}
          </section>
        )}
      </main>
      <footer className="page-footer">Switch Mantra. Find your next move.</footer>
    </div>
  );
}
