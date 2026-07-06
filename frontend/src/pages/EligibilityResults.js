import { useEffect, useState } from "react";

export default function EligibilityResults() {
  const [userId, setUserId] = useState("126c1362-efb1-427b-bd2c-f1dfaa738a92");
  const [data, setData] = useState(null);

  const fetchMatches = async () => {
    const res = await fetch("http://localhost:5000/api/match", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_id: userId }),
    });

    const result = await res.json();
    setData(result);
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Scheme Eligibility</h2>

      <input
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        style={{ padding: "10px", width: "400px" }}
      />

      <button onClick={fetchMatches} style={{ marginLeft: "10px" }}>
        Check
      </button>

      {data && (
        <>
          <h3>User: {data.user.full_name}</h3>
          <h4>Eligible Schemes: {data.total_eligible_schemes}</h4>

          {data.eligible_schemes.map((scheme) => (
            <div
              key={scheme.id}
              style={{
                border: "1px solid #ccc",
                padding: "15px",
                marginTop: "10px",
              }}
            >
              <h3>{scheme.scheme_name}</h3>
              <p>{scheme.description}</p>

              <b>Reasons:</b>
              <ul>
                {scheme.matched_reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>

              <b>Benefits:</b>
              <ul>
                {scheme.benefits.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
    </div>
  );
}