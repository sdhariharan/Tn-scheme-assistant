import { useEffect, useState } from "react";
import supabase from "../supabaseClient";
import Results from "./Results";

function ProfileForm({ session }) {
  const [form, setForm] = useState({
    full_name: "",
    age: "",
    gender: "",
    state: "Tamil Nadu",
    community: "",
    income: "",
    monthly_salary: "",
    education_level: "",
    occupation: "",
    school_type: "",
    marital_status: "",
    is_bpl: false,
    is_differently_abled: false,
    is_widow: false,
    is_destitute: false,
    is_deserted_woman: false,
    is_working_woman: false,
    has_tailoring_knowledge: false,
    has_house: false,
    has_house_site: false,
    labour_welfare_fund_contributor: false,
  });

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchExistingProfile();
  }, []);

  const fetchExistingProfile = async () => {
    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("auth_user_id", session.user.id)
      .maybeSingle();

    if (error) {
      console.error("Fetch profile error:", error);
      return;
    }

    if (data) {
      setForm({
        full_name: data.full_name || "",
        age: data.age ?? "",
        gender: data.gender || "",
        state: data.state || "Tamil Nadu",
        community: data.community || "",
        income: data.income ?? "",
        monthly_salary: data.monthly_salary ?? "",
        education_level: data.education_level || "",
        occupation: data.occupation || "",
        school_type: data.school_type || "",
        marital_status: data.marital_status || "",
        is_bpl: data.is_bpl || false,
        is_differently_abled: data.is_differently_abled || false,
        is_widow: data.is_widow || false,
        is_destitute: data.is_destitute || false,
        is_deserted_woman: data.is_deserted_woman || false,
        is_working_woman: data.is_working_woman || false,
        has_tailoring_knowledge: data.has_tailoring_knowledge || false,
        has_house: data.has_house || false,
        has_house_site: data.has_house_site || false,
        labour_welfare_fund_contributor:
          data.labour_welfare_fund_contributor || false,
      });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        auth_user_id: session.user.id,
        email: session.user.email,
        full_name: form.full_name.trim(),
        age: form.age === "" ? null : Number(form.age),
        gender: form.gender,
        state: form.state.trim(),
        community: form.community,
        income: form.income === "" ? null : Number(form.income),
        monthly_salary: form.monthly_salary === "" ? null : Number(form.monthly_salary),
        education_level: form.education_level,
        occupation: form.occupation,
        school_type: form.school_type,
        marital_status: form.marital_status,
        is_bpl: form.is_bpl,
        is_differently_abled: form.is_differently_abled,
        is_widow: form.is_widow,
        is_destitute: form.is_destitute,
        is_deserted_woman: form.is_deserted_woman,
        is_working_woman: form.is_working_woman,
        has_tailoring_knowledge: form.has_tailoring_knowledge,
        has_house: form.has_house,
        has_house_site: form.has_house_site,
        labour_welfare_fund_contributor: form.labour_welfare_fund_contributor,
      };

      const { data, error } = await supabase
        .from("user_profiles")
        .upsert(payload, { onConflict: "auth_user_id" })
        .select()
        .single();

      if (error) {
        console.error("Save profile error:", error);
        alert(error.message);
        setLoading(false);
        return;
      }

      const res = await fetch("http://localhost:5000/api/match", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ user_id: data.id }),
      });

      const result = await res.json();

      if (!res.ok) {
        console.error("Match error:", result);
        alert(result.details || result.error || "Eligibility check failed");
        setLoading(false);
        return;
      }

      setResults(result);
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h1>TN Scheme Profile</h1>
          <p className="profile-subtitle">
            Fill your details to check eligible government schemes.
          </p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <form className="profile-form" onSubmit={handleSave}>
        <div className="form-section">
          <h2>Basic Details</h2>
          <div className="form-grid">
            <div className="field">
              <label>Full Name</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="field">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Enter age"
                min="0"
                required
              />
            </div>

            <div className="field">
              <label>Gender</label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="Male"
                    checked={form.gender === "Male"}
                    onChange={handleChange}
                  />
                  Male
                </label>
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="Female"
                    checked={form.gender === "Female"}
                    onChange={handleChange}
                  />
                  Female
                </label>
              </div>
            </div>

            <div className="field">
              <label>State</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Enter state"
                required
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Eligibility Details</h2>
          <div className="form-grid">
            <div className="field">
              <label>Community</label>
              <select
                name="community"
                value={form.community}
                onChange={handleChange}
              >
                <option value="">Select community</option>
                <option value="BC">BC</option>
                <option value="MBC">MBC</option>
                <option value="MBC/DNC">MBC/DNC</option>
                <option value="DNC">DNC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="field">
              <label>Annual Income</label>
              <input
                type="number"
                name="income"
                value={form.income}
                onChange={handleChange}
                placeholder="Enter annual income"
                min="0"
              />
            </div>

            <div className="field">
              <label>Monthly Salary</label>
              <input
                type="number"
                name="monthly_salary"
                value={form.monthly_salary}
                onChange={handleChange}
                placeholder="Enter monthly salary"
                min="0"
              />
            </div>

            <div className="field">
              <label>Education Level</label>
              <select
                name="education_level"
                value={form.education_level}
                onChange={handleChange}
              >
                <option value="">Select education level</option>
                <option value="School">School</option>
                <option value="Higher Education">Higher Education</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>

            <div className="field">
              <label>Occupation</label>
              <select
                name="occupation"
                value={form.occupation}
                onChange={handleChange}
              >
                <option value="">Select occupation</option>
                <option value="Student">Student</option>
                <option value="Unemployed">Unemployed</option>
                <option value="Employee">Employee</option>
                <option value="Entrepreneur">Entrepreneur</option>
                <option value="Self Employed">Self Employed</option>
                <option value="Business">Business</option>
              </select>
            </div>

            <div className="field">
              <label>School Type</label>
              <select
                name="school_type"
                value={form.school_type}
                onChange={handleChange}
              >
                <option value="">Select school type</option>
                <option value="Government">Government</option>
                <option value="Private">Private</option>
              </select>
            </div>

            <div className="field">
              <label>Marital Status</label>
              <select
                name="marital_status"
                value={form.marital_status}
                onChange={handleChange}
              >
                <option value="">Select marital status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Special Conditions</h2>
          <div className="checkbox-grid">
            <label>
              <input
                type="checkbox"
                name="is_bpl"
                checked={form.is_bpl}
                onChange={handleChange}
              />
              {" "}BPL Family
            </label>

            <label>
              <input
                type="checkbox"
                name="is_differently_abled"
                checked={form.is_differently_abled}
                onChange={handleChange}
              />
              {" "}Differently Abled
            </label>

            <label>
              <input
                type="checkbox"
                name="is_widow"
                checked={form.is_widow}
                onChange={handleChange}
              />
              {" "}Widow
            </label>

            <label>
              <input
                type="checkbox"
                name="is_destitute"
                checked={form.is_destitute}
                onChange={handleChange}
              />
              {" "}Destitute
            </label>

            <label>
              <input
                type="checkbox"
                name="is_deserted_woman"
                checked={form.is_deserted_woman}
                onChange={handleChange}
              />
              {" "}Deserted Woman
            </label>

            <label>
              <input
                type="checkbox"
                name="is_working_woman"
                checked={form.is_working_woman}
                onChange={handleChange}
              />
              {" "}Working Woman
            </label>

            <label>
              <input
                type="checkbox"
                name="has_tailoring_knowledge"
                checked={form.has_tailoring_knowledge}
                onChange={handleChange}
              />
              {" "}Tailoring Knowledge
            </label>

            <label>
              <input
                type="checkbox"
                name="has_house"
                checked={form.has_house}
                onChange={handleChange}
              />
              {" "}Already Has House
            </label>

            <label>
              <input
                type="checkbox"
                name="has_house_site"
                checked={form.has_house_site}
                onChange={handleChange}
              />
              {" "}Already Has House Site
            </label>

            <label>
              <input
                type="checkbox"
                name="labour_welfare_fund_contributor"
                checked={form.labour_welfare_fund_contributor}
                onChange={handleChange}
              />
              {" "}Labour Welfare Contributor
            </label>
          </div>
        </div>

        <button type="submit" className="save-btn">
          {loading ? "Saving..." : "Save & Check Eligibility"}
        </button>
      </form>

      {results && <Results data={results} />}
    </div>
  );
}

export default ProfileForm;