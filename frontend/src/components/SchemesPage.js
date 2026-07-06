import { useMemo, useState } from "react";

function SchemesPage({ results, profile }) {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  console.log("FULL RESULTS:", results);
  console.log("ALL:", results?.all_evaluated_schemes);
  console.log("ELIGIBLE:", results?.eligible_schemes);
  console.log("NOT ELIGIBLE:", results?.not_eligible_schemes);

  const allSchemes = results?.all_evaluated_schemes ?? [];
  const eligibleSchemes = results?.eligible_schemes ?? [];
  const notEligibleSchemes = results?.not_eligible_schemes ?? [];

  const displayedSchemes = useMemo(() => {
    let list = [];

    if (activeTab === "all") list = allSchemes;
    if (activeTab === "eligible") list = eligibleSchemes;
    if (activeTab === "not_eligible") list = notEligibleSchemes;

    if (!searchTerm.trim()) return list;

    return list.filter((scheme) =>
      `${scheme.scheme_name || ""} ${scheme.alias || ""} ${scheme.description || ""}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
  }, [activeTab, searchTerm, allSchemes, eligibleSchemes, notEligibleSchemes]);

  if (!profile) {
    return (
      <div className="panel">
        <h2 className="section-heading">Scheme Explorer</h2>
        <p className="muted-text">Complete your profile first to explore schemes.</p>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="panel">
        <h2 className="section-heading">Scheme Explorer</h2>
        <p className="muted-text">Save your profile to generate scheme eligibility results.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="panel">
        <h2 className="section-heading">Scheme Explorer</h2>
        <p className="muted-text">
          View all schemes, eligible schemes, and rejected schemes with reasons.
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue-card">
          <div className="stat-label">All Schemes</div>
          <div className="stat-value">{allSchemes.length}</div>
        </div>

        <div className="stat-card green-card">
          <div className="stat-label">Eligible</div>
          <div className="stat-value">{eligibleSchemes.length}</div>
        </div>

        <div className="stat-card saffron-card">
          <div className="stat-label">Not Eligible</div>
          <div className="stat-value">{notEligibleSchemes.length}</div>
        </div>
      </div>

      <div className="scheme-toolbar">
        <div className="scheme-tabs">
          <button
            className={`scheme-tab ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            All Schemes
          </button>

          <button
            className={`scheme-tab ${activeTab === "eligible" ? "active" : ""}`}
            onClick={() => setActiveTab("eligible")}
          >
            Eligible
          </button>

          <button
            className={`scheme-tab ${activeTab === "not_eligible" ? "active" : ""}`}
            onClick={() => setActiveTab("not_eligible")}
          >
            Not Eligible
          </button>
        </div>

        <input
          className="scheme-search"
          type="text"
          placeholder="Search scheme by name, alias, or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="scheme-list">
        {displayedSchemes.length === 0 ? (
          <div className="panel">
            <p className="muted-text">No schemes found for this view.</p>
          </div>
        ) : (
          displayedSchemes.map((scheme) => (
            <div
              key={scheme.id}
              className={`scheme-card ${
                scheme.eligible ? "scheme-card-eligible" : "scheme-card-rejected"
              }`}
            >
              <div className="scheme-header">
                <div>
                  <h3 className="scheme-title">{scheme.scheme_name}</h3>
                  {scheme.alias ? <p className="scheme-alias">{scheme.alias}</p> : null}
                </div>

                <span className={scheme.eligible ? "eligible-badge" : "rejected-badge"}>
                  {scheme.eligible ? "Eligible" : "Not Eligible"}
                </span>
              </div>

              <p className="scheme-description">{scheme.description}</p>

              <div className="scheme-meta">
                <span><strong>Category:</strong> {scheme.category || "-"}</span>
                <span><strong>Type:</strong> {scheme.scheme_type || "-"}</span>
                <span><strong>Mode:</strong> {scheme.application_mode || "-"}</span>
                <span><strong>Score:</strong> {scheme.score ?? 0}%</span>
              </div>

              {scheme.matched_reasons?.length > 0 && (
                <div className="scheme-section">
                  <strong>Matched Reasons</strong>
                  <ul>
                    {scheme.matched_reasons.map((reason, index) => (
                      <li key={index}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}

              {!scheme.eligible && scheme.failed_reasons?.length > 0 && (
                <div className="scheme-section">
                  <strong>Failed Reasons</strong>
                  <ul>
                    {scheme.failed_reasons.map((reason, index) => (
                      <li key={index}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}

              {scheme.benefits?.length > 0 && (
                <div className="scheme-section">
                  <strong>Benefits</strong>
                  <ul>
                    {scheme.benefits.map((benefit, index) => (
                      <li key={index}>{benefit}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default SchemesPage;