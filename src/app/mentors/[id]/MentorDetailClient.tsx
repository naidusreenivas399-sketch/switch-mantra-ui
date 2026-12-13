"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Mentor = {
  publicId: string;
  displayName: string;
  headline: string;
  description: string;
  expertise: string;
  yearsExperience: number;
  hourlyRateInr: number;
};

type MentorSlot = { startsAt: string; endsAt: string };
type Booking = {
  id: number;
  status: string;
  paymentStatus: string;
  paymentNotice: string;
};

type AuthStatus = "checking" | "signed-in" | "signed-out" | "error";

function formatSlot(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

function formatSlotTime(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default function MentorDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [slots, setSlots] = useState<MentorSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const slotsByDay = slots.reduce<Record<string, MentorSlot[]>>((groups, slot) => {
    const day = formatSlot(slot.startsAt);
    groups[day] ??= [];
    groups[day].push(slot);
    return groups;
  }, {});

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => {
        if (active) {
          setAuthStatus(response.status === 401 ? "signed-out" : response.ok ? "signed-in" : "error");
        }
      })
      .catch(() => {
        if (active) setAuthStatus("error");
      });

    Promise.all([
      fetch(`/api/mentors/${id}`, { cache: "no-store" }),
      fetch(`/api/mentors/${id}/slots`, { cache: "no-store" }),
    ])
      .then(async ([mentorResponse, slotsResponse]) => {
        const mentorResult = await mentorResponse.json();
        const slotResult = await slotsResponse.json();
        if (!mentorResponse.ok || !slotsResponse.ok) {
          throw new Error(mentorResult.detail ?? slotResult.detail ?? "Could not load mentor details.");
        }
        if (active) {
          setMentor(mentorResult as Mentor);
          setSlots(slotResult as MentorSlot[]);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load mentor details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleBooking() {
    if (!selectedSlot) {
      setError("Choose an available time first.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const csrfResponse = await fetch("/api/csrf", { cache: "no-store" });
      const csrfResult = (await csrfResponse.json()) as { token?: string; detail?: string };
      if (!csrfResponse.ok || !csrfResult.token) {
        if (csrfResponse.status === 401) {
          router.push(`/login?next=${encodeURIComponent(`/mentors/${id}`)}`);
          return;
        }
        throw new Error(csrfResult.detail ?? "Could not prepare a secure booking request.");
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-XSRF-TOKEN": csrfResult.token,
        },
        body: JSON.stringify({
          publicId: id,
          startsAt: selectedSlot,
        }),
      });
      const result = (await response.json()) as Booking & { detail?: string };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/mentors/${id}`)}`);
        return;
      }
      if (!response.ok) {
        throw new Error(result.detail ?? "Could not create the booking.");
      }
      setBooking(result);
      setAuthStatus("signed-in");
      const refreshedSlots = await fetch(`/api/mentors/${id}/slots`, { cache: "no-store" });
      if (refreshedSlots.ok) setSlots((await refreshedSlots.json()) as MentorSlot[]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create the booking.");
    } finally {
      setSubmitting(false);
    }
  }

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
        <Link className="dashboard-link" href="/mentors">All mentors</Link>
      </header>

      <main className="mentoring-layout">
        {loading && <p className="mentoring-state">Loading mentor details…</p>}
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        {mentor && (
          <div className="mentor-detail-grid">
            <section className="mentor-card mentor-detail-card">
              <div className="mentor-avatar mentor-avatar-large" aria-hidden="true">
                {mentor.displayName.slice(0, 1)}
              </div>
              <p className="eyebrow">SAMPLE MENTOR PROFILE</p>
              <h1>{mentor.displayName}</h1>
              <p className="mentor-headline">{mentor.headline}</p>
              <p className="mentor-description">{mentor.description}</p>
              <h2>Areas of expertise</h2>
              <p className="mentor-expertise">{mentor.expertise}</p>
              <p className="mentor-experience">{mentor.yearsExperience} years of experience</p>
              <p className="mentor-rate">₹{mentor.hourlyRateInr.toLocaleString("en-IN")} <span>/ hour</span></p>
              <div className="demo-notice">
                Dummy payment mode: this creates a pending request for UI testing only. No payment is
                taken and your session is not confirmed.
              </div>
            </section>

            <section className="mentor-card booking-card">
              <p className="eyebrow">BOOK A CONVERSATION</p>
              <h2>Choose a time</h2>
              <p className="mentor-description">Times are shown in India Standard Time. Sessions are one hour.</p>
              <div aria-label="Available time slots" className="slot-days">
                {Object.entries(slotsByDay).map(([day, daySlots]) => (
                  <section className="slot-day" key={day}>
                    <h3>{day}</h3>
                    <div className="slot-options">
                      {daySlots.map((slot) => (
                        <button
                          aria-pressed={selectedSlot === slot.startsAt}
                          className={`slot-option${selectedSlot === slot.startsAt ? " selected" : ""}`}
                          disabled={submitting || Boolean(booking)}
                          key={slot.startsAt}
                          onClick={() => setSelectedSlot(slot.startsAt)}
                          type="button"
                        >
                          {formatSlotTime(slot.startsAt)}
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
              {slots.length === 0 && <p className="mentoring-state">No sample slots are available.</p>}
              <button
                className="submit-button mentor-view-button"
                disabled={!selectedSlot || submitting || Boolean(booking)}
                onClick={handleBooking}
                type="button"
              >
                {submitting ? "Creating request…" : booking ? "Request created" : "Create dummy booking"}
              </button>
              {booking && (
                <div className="booking-result" role="status">
                  <strong>Request #{booking.id} created — {booking.status.replaceAll("_", " ")}</strong>
                  <span>Payment status: {booking.paymentStatus.replaceAll("_", " ")}</span>
                  <p>{booking.paymentNotice}</p>
                  <Link href="/sessions">View my sessions</Link>
                </div>
              )}
              {authStatus === "signed-out" && (
                <p className="login-register">
                  Need an account?{" "}
                  <Link href={`/login?next=${encodeURIComponent(`/mentors/${id}`)}`}>Log in</Link> or{" "}
                  <Link href="/">sign up</Link>.
                </p>
              )}
              {authStatus === "error" && (
                <p className="login-register" role="status">
                  Could not verify your sign-in status. Refresh the page to try again.
                </p>
              )}
            </section>
          </div>
        )}
      </main>
      <footer className="page-footer">Switch Mantra. Find your next move.</footer>
    </div>
  );
}
