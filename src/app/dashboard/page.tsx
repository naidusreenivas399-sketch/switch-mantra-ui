"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type UserProfile = {
  id: number;
  email: string;
  fullName: string;
  phoneNumber: string | null;
  workStatus: string | null;
  marketingUpdates: boolean;
  headline: string | null;
  location: string | null;
  bio: string | null;
  skills: string | null;
  yearsExperience: number | null;
  profileImageUrl: string | null;
  accountRole: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};

function getErrorMessage(error: ApiError, fallback: string) {
  return error.detail ?? error.message ?? fallback;
}

function profileImageSource(profileImageUrl: string | null) {
  const filename = profileImageUrl?.split("/").pop();
  return filename ? `/api/profile-images/${encodeURIComponent(filename)}` : null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const avatarSource = profileImageSource(profile?.profileImageUrl ?? null);

  const loadProfile = useCallback(async () => {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    const result = (await response.json()) as UserProfile & ApiError;
    if (!response.ok) {
      throw new Error(getErrorMessage(result, "Could not load your profile."));
    }
    setProfile(result);
  }, [router]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(loadProfile)
      .catch((error: unknown) => {
        if (active) {
          setFeedback({
            kind: "error",
            message: error instanceof Error ? error.message : "Could not load your profile.",
          });
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loadProfile]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const phone = String(formData.get("phoneNumber") ?? "").replace(/\D/g, "");
    if (phone.length !== 10) {
      setFeedback({ kind: "error", message: "Enter a valid 10-digit mobile number." });
      return;
    }

    setFeedback(null);
    setIsSaving(true);
    try {
      const response = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          phoneNumber: `+91${phone}`,
          workStatus: formData.get("workStatus"),
          marketingUpdates: formData.get("marketingUpdates") === "on",
          headline: formData.get("headline") || null,
          location: formData.get("location") || null,
          bio: formData.get("bio") || null,
          skills: formData.get("skills") || null,
          yearsExperience: formData.get("yearsExperience")
            ? Number(formData.get("yearsExperience"))
            : null,
        }),
      });
      const result = (await response.json()) as UserProfile & ApiError;
      if (!response.ok) {
        throw new Error(getErrorMessage(result, "Could not save your profile."));
      }
      setProfile(result);
      setFeedback({ kind: "success", message: "Your profile has been saved." });
    } catch (error) {
      setFeedback({
        kind: "error",
        message: error instanceof Error ? error.message : "Could not save your profile.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setFeedback({ kind: "error", message: "Choose a JPEG, PNG, or WebP image up to 5 MB." });
      input.value = "";
      return;
    }

    setFeedback(null);
    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/auth/me/avatar", { method: "POST", body });
      const result = (await response.json()) as UserProfile & ApiError;
      if (!response.ok) {
        throw new Error(getErrorMessage(result, "Could not upload your photo."));
      }
      setProfile(result);
      setFeedback({ kind: "success", message: "Your profile photo has been updated." });
    } catch (error) {
      setFeedback({
        kind: "error",
        message: error instanceof Error ? error.message : "Could not upload your photo.",
      });
    } finally {
      setIsUploading(false);
      input.value = "";
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setFeedback({ kind: "error", message: "Could not log out. Please try again." });
        return;
      }
      router.replace("/login");
    } catch {
      setFeedback({ kind: "error", message: "Could not log out. Please try again." });
    }
  }

  if (isLoading) {
    return <main className="dashboard-loading">Loading your dashboard…</main>;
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
        <div className="dashboard-header-actions">
          <Link className="dashboard-link" href="/mentors">Talk to a mentor</Link>
          <Link className="dashboard-link" href="/sessions">My sessions</Link>
          <button className="text-button" onClick={handleLogout} type="button">Log out</button>
        </div>
      </header>

      <main className="dashboard-layout">
        <section className="dashboard-welcome">
          <div>
            <p className="eyebrow">YOUR SWITCH MANTRA</p>
            <h1>Welcome, {profile?.fullName ?? "there"}</h1>
            <p>Keep your profile up to date to make your next move count.</p>
          </div>
          <div className="profile-progress">
            <span>Profile</span>
            <strong>{profile?.headline && profile?.bio && profile?.skills ? "Complete" : "In progress"}</strong>
          </div>
        </section>

        {feedback && (
          <p className={`feedback feedback-${feedback.kind}`} role="status" aria-live="polite">
            {feedback.message}
          </p>
        )}

        <div className="dashboard-grid">
          <section className="dashboard-card photo-card" aria-labelledby="photo-title">
            <h2 id="photo-title">Profile photo</h2>
            <p>A clear photo helps mentors recognize you.</p>
            <div className="avatar-preview">
              {avatarSource ? (
                <Image
                  src={avatarSource}
                  alt="Your profile"
                  width={116}
                  height={116}
                  unoptimized
                />
              ) : (
                <span aria-hidden="true">{profile?.fullName.slice(0, 1).toUpperCase() ?? "U"}</span>
              )}
            </div>
            <label className="upload-button">
              {isUploading ? "Uploading…" : "Upload a photo"}
              <input
                accept="image/jpeg,image/png,image/webp"
                disabled={isUploading}
                onChange={handleAvatarChange}
                type="file"
              />
            </label>
            <small>JPEG, PNG or WebP · up to 5 MB</small>
          </section>

          <section className="dashboard-card profile-card" aria-labelledby="profile-title">
            <div className="card-heading">
              <div>
                <h2 id="profile-title">Profile details</h2>
                <p>These details help mentors understand your goals.</p>
              </div>
              <span className="role-pill">{profile?.accountRole === "MENTOR" ? "Mentor" : "Member"}</span>
            </div>

            {profile ? (
              <form className="profile-form" onSubmit={handleSave}>
                <div className="profile-form-grid">
                  <label className="field">
                    <span>Full name</span>
                    <input defaultValue={profile.fullName} maxLength={150} name="fullName" required />
                  </label>
                  <label className="field">
                    <span>Email address</span>
                    <input readOnly value={profile.email} />
                  </label>
                  <label className="field">
                    <span>Mobile number</span>
                    <div className="phone-input">
                      <span aria-hidden="true">+91</span>
                      <input
                        defaultValue={profile.phoneNumber?.replace(/^\+91/, "") ?? ""}
                        inputMode="numeric"
                        maxLength={10}
                        name="phoneNumber"
                        pattern="[0-9]{10}"
                        required
                      />
                    </div>
                  </label>
                  <label className="field">
                    <span>Work status</span>
                    <select defaultValue={profile.workStatus ?? "EXPERIENCED"} name="workStatus">
                      <option value="EXPERIENCED">Experienced</option>
                      <option value="FRESHER">Fresher</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Headline</span>
                    <input defaultValue={profile.headline ?? ""} maxLength={150} name="headline" placeholder="e.g. Product designer" />
                  </label>
                  <label className="field">
                    <span>Location</span>
                    <input defaultValue={profile.location ?? ""} maxLength={120} name="location" placeholder="City, country" />
                  </label>
                  <label className="field">
                    <span>Years of experience</span>
                    <input
                      defaultValue={profile.yearsExperience ?? ""}
                      max={70}
                      min={0}
                      name="yearsExperience"
                      type="number"
                    />
                  </label>
                  <label className="field">
                    <span>Skills</span>
                    <input defaultValue={profile.skills ?? ""} maxLength={1000} name="skills" placeholder="Separate skills with commas" />
                  </label>
                  <label className="field profile-bio">
                    <span>About you</span>
                    <textarea defaultValue={profile.bio ?? ""} maxLength={2000} name="bio" placeholder="Tell mentors what you’re working toward." rows={4} />
                  </label>
                </div>

                <label className="updates-consent">
                  <input defaultChecked={profile.marketingUpdates} name="marketingUpdates" type="checkbox" />
                  <span>Send me useful updates and promotions by SMS, email, and WhatsApp.</span>
                </label>

                <button className="submit-button profile-save" disabled={isSaving} type="submit">
                  {isSaving ? "Saving…" : "Save profile"}
                </button>
              </form>
            ) : (
              <p className="feedback feedback-error">We couldn’t load your profile. Refresh the page to try again.</p>
            )}
          </section>
        </div>
      </main>
      <footer className="page-footer">Switch Mantra. Find your next move.</footer>
    </div>
  );
}
