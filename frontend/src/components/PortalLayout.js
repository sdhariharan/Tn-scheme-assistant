import { useEffect, useState } from "react";
import supabase from "../supabaseClient";
import DashboardHome from "./DashboardHome";
import ProfileSettings from "./ProfileSettings";
import SchemesPage from "./SchemesPage";

function PortalLayout({ session }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState(null);

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("auth_user_id", session.user.id)
      .maybeSingle();

    if (!error) {
      setProfile(data || null);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [session.user.id]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="portal-page">
      <div className="flag-strip">
        <div className="flag-saffron" />
        <div className="flag-white" />
        <div className="flag-green" />
      </div>

      <header className="topbar">
        <div>
          <div className="portal-badge">Government Scheme Discovery</div>
          <h1 className="portal-title">Tamil Nadu Citizen Portal</h1>
        </div>

        <div className="topbar-right">
          <div className="ashoka-wheel">☸</div>
          <div className="user-pill">{session.user.email}</div>
          <button className="outline-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="portal-body">
        <aside className="sidebar">
          <button
            className={`side-btn ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>

          <button
            className={`side-btn ${activeTab === "profile" ? "active" : ""}`}
            onClick={() => setActiveTab("profile")}
          >
            Edit Profile
          </button>

          <button
            className={`side-btn ${activeTab === "schemes" ? "active" : ""}`}
            onClick={() => setActiveTab("schemes")}
          >
            Schemes
          </button>
        </aside>

        <main className="content-area">
          {activeTab === "dashboard" && (
            <DashboardHome profile={profile} results={results} />
          )}

          {activeTab === "profile" && (
            <ProfileSettings
              session={session}
              profile={profile}
              setProfile={setProfile}
              setResults={setResults}
              goToSchemes={() => setActiveTab("schemes")}
            />
          )}

          {activeTab === "schemes" && (
            <SchemesPage results={results} profile={profile} />
          )}
        </main>
      </div>
    </div>
  );
}

export default PortalLayout;