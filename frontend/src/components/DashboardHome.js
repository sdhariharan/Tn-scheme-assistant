function DashboardHome({ profile, results }) {
  const getProfileCompletion = (currentProfile) => {
    if (!currentProfile) return 0;

    const requiredFields = [
      "full_name",
      "age",
      "gender",
      "state",
      "community",
      "marital_status",
      "education_level",
      "occupation",
      "income",
      "monthly_salary",
      "is_bpl",
      "is_differently_abled",
      "is_destitute",
      "has_house",
      "has_house_site",
    ];

    if (currentProfile.gender === "Female") {
      requiredFields.push("is_widow", "is_working_woman");
    }

    let completed = 0;

    requiredFields.forEach((field) => {
      const value = currentProfile[field];

      const isCompleted =
        typeof value === "boolean"
          ? true
          : value !== null && value !== undefined && value !== "";

      if (isCompleted) {
        completed += 1;
      }
    });

    return Math.round((completed / requiredFields.length) * 100);
  };

  const completionPercent = getProfileCompletion(profile);

  return (
    <div>
      <div className="hero-panel">
        <div>
          <div className="hero-small">Citizen Dashboard</div>
          <h2 className="section-heading">Welcome to Scheme Discovery</h2>
          <p className="muted-text">
            Maintain your eligibility profile once, then view matching schemes
            instantly with transparent reasons and benefits.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card saffron-card">
          <div className="stat-label">Profile Completion</div>
          <div className="stat-value">{completionPercent}%</div>
        </div>

        <div className="stat-card green-card">
          <div className="stat-label">Eligible Schemes</div>
          <div className="stat-value">
            {results?.total_eligible_schemes || 0}
          </div>
        </div>

        <div className="stat-card blue-card">
          <div className="stat-label">Current State</div>
          <div className="stat-value small">{profile?.state || "Not set"}</div>
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title">Profile Summary</h3>

        {!profile ? (
          <p className="muted-text">
            No profile saved yet. Open Edit Profile and complete your details.
          </p>
        ) : (
          <div className="summary-grid">
            <div>
              <strong>Name:</strong> {profile.full_name || "-"}
            </div>
            <div>
              <strong>Age:</strong> {profile.age ?? "-"}
            </div>
            <div>
              <strong>Gender:</strong> {profile.gender || "-"}
            </div>
            <div>
              <strong>Community:</strong> {profile.community || "-"}
            </div>
            <div>
              <strong>Income:</strong> {profile.income ?? "-"}
            </div>
            <div>
              <strong>Education:</strong> {profile.education_level || "-"}
            </div>
            <div>
              <strong>Occupation:</strong> {profile.occupation || "-"}
            </div>
            <div>
              <strong>Marital Status:</strong> {profile.marital_status || "-"}
            </div>
            <div>
              <strong>Monthly Salary:</strong> {profile.monthly_salary ?? "-"}
            </div>
            <div>
              <strong>BPL Family:</strong> {profile.is_bpl ? "Yes" : "No"}
            </div>
            <div>
              <strong>Differently Abled:</strong>{" "}
              {profile.is_differently_abled ? "Yes" : "No"}
            </div>
            <div>
              <strong>Destitute:</strong> {profile.is_destitute ? "Yes" : "No"}
            </div>
            <div>
              <strong>Owns House:</strong> {profile.has_house ? "Yes" : "No"}
            </div>
            <div>
              <strong>Owns House Site:</strong>{" "}
              {profile.has_house_site ? "Yes" : "No"}
            </div>

            {profile.gender === "Female" && (
              <>
                <div>
                  <strong>Widow:</strong> {profile.is_widow ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Working Woman:</strong>{" "}
                  {profile.is_working_woman ? "Yes" : "No"}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardHome;