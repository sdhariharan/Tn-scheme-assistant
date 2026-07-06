function Results({ data }) {
  return (
    <div>
      <h2>Eligible Schemes: {data.total_eligible_schemes}</h2>

      {data.eligible_schemes.map((s) => (
        <div key={s.id} className="card">
          <h3>{s.scheme_name}</h3>
          <p>{s.description}</p>

          <b>Reasons:</b>
          <ul>
            {s.matched_reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          <b>Benefits:</b>
          <ul>
            {s.benefits.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default Results;