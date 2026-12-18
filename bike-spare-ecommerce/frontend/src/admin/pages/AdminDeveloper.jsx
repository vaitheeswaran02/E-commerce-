import { Mail, Phone, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function AdminDeveloper() {
  const [failed, setFailed] = useState(false);
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    api.get("/admin/developer", { signal: controller.signal })
      .then(({ data }) => setProfile(data))
      .catch(() => {
        if (!controller.signal.aborted) setProfile(false);
      });
    return () => controller.abort();
  }, []);
  if (profile === null) return <p role="status">Loading developer profile…</p>;
  if (!profile) return <p role="alert">Could not load the developer profile.</p>;
  return (
    <>
      <h1>Developer</h1>
      <article className="admin-panel developer-card">
        <div className="developer-identity">
          <div className="developer-avatar">
            {profile.photo && !failed ? (
              <img
                src={profile.photo}
                alt={profile.name}
                onError={() => setFailed(true)}
              />
            ) : (
              <UserRound size={30} aria-label="Profile placeholder" />
            )}
          </div>
          <div>
            <h2>{profile.name || "Developer profile"}</h2>
            <p>BikeSpares · Developer</p>
          </div>
        </div>
        <div className="developer-contact">
          <Phone size={17} aria-hidden="true" />
          <div>
            <small>Phone</small>
            {profile.phone ? (
              <a href={"tel:" + profile.phone.replace(/[^0-9+]/g, "")}>
                {profile.phone}
              </a>
            ) : (
              "Not provided"
            )}
          </div>
        </div>
        <div className="developer-contact">
          <Mail size={17} aria-hidden="true" />
          <div>
            <small>Email</small>
            {profile.email ? (
              <a href={"mailto:" + profile.email}>{profile.email}</a>
            ) : (
              "Not provided"
            )}
          </div>
        </div>
      </article>
    </>
  );
}

