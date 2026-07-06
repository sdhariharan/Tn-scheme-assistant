import { useEffect, useMemo, useState } from "react";
import supabase from "../supabaseClient";

const SPECIAL_CONDITIONS = [
  {
    key: "is_bpl",
    title: "BPL Family",
    description:
      "BPL means Below Poverty Line. Select Yes if the family belongs to a low-income / BPL category.",
    gender: "all",
  },
  {
    key: "is_differently_abled",
    title: "Differently Abled",
    description:
      "Select Yes if the applicant is a person with disability.",
    gender: "all",
  },
  {
    key: "is_destitute",
    title: "Destitute",
    description:
      "Select Yes if the applicant has no stable financial support and is in extreme poverty.",
    gender: "all",
  },
  {
    key: "has_house",
    title: "Owns House",
    description: "Select Yes if the applicant already owns a house.",
    gender: "all",
  },
  {
    key: "has_house_site",
    title: "Owns House Site",
    description:
      "Select Yes if the applicant already owns a house site / land for house construction.",
    gender: "all",
  },
  {
    key: "is_widow",
    title: "Widow",
    description: "Select Yes if the applicant is a widow.",
    gender: "Female",
  },
  {
    key: "is_working_woman",
    title: "Working Woman",
    description:
      "Select Yes if the applicant is a woman currently working / earning income.",
    gender: "Female",
  },
];

function ProfileSettings({
  session,
  profile,
  setProfile,
  setResults,
  goToSchemes,
}) {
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
    marital_status: "",
    is_bpl: false,
    is_differently_abled: false,
    is_widow: false,
    is_destitute: false,
    is_working_woman: false,
    has_house: false,
    has_house_site: false,
  });

  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!profile) return;

    setForm({
      full_name: profile.full_name || "",
      age: profile.age ?? "",
      gender: profile.gender || "",
      state: profile.state || "Tamil Nadu",
      community: profile.community || "",
      income: profile.income ?? "",
      monthly_salary: profile.monthly_salary ?? "",
      education_level: profile.education_level || "",
      occupation: profile.occupation || "",
      marital_status: profile.marital_status || "",
      is_bpl: profile.is_bpl || false,
      is_differently_abled: profile.is_differently_abled || false,
      is_widow: profile.is_widow || false,
      is_destitute: profile.is_destitute || false,
      is_working_woman: profile.is_working_woman || false,
      has_house: profile.has_house || false,
      has_house_site: profile.has_house_site || false,
    });
  }, [profile]);

  useEffect(() => {
    if (form.gender === "Male") {
      setForm((prev) => ({
        ...prev,
        is_widow: false,
        is_working_woman: false,
      }));
    }
  }, [form.gender]);

  const visibleSpecialConditions = useMemo(() => {
    return SPECIAL_CONDITIONS.filter(
      (item) => item.gender === "all" || item.gender === form.gender
    );
  }, [form.gender]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormMessage({ type: "", text: "" });
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConditionChange = (key, value) => {
    setFormMessage({ type: "", text: "" });
    setForm((prev) => ({
      ...prev,
      [key]: value === "true",
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormMessage({ type: "", text: "" });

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
        monthly_salary:
          form.monthly_salary === "" ? null : Number(form.monthly_salary),
        education_level: form.education_level,
        occupation: form.occupation,
        marital_status: form.marital_status,
        is_bpl: form.is_bpl,
        is_differently_abled: form.is_differently_abled,
        is_widow: form.gender === "Female" ? form.is_widow : false,
        is_destitute: form.is_destitute,
        is_working_woman:
          form.gender === "Female" ? form.is_working_woman : false,
        has_house: form.has_house,
        has_house_site: form.has_house_site,
      };

      const { data, error } = await supabase
        .from("user_profiles")
        .upsert(payload, { onConflict: "auth_user_id" })
        .select()
        .single();

      if (error) {
        setFormMessage({ type: "error", text: error.message });
        setSaving(false);
        return;
      }

      setProfile(data);

      const response = await fetch("http://localhost:5000/api/match", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ user_id: data.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        setFormMessage({
          type: "error",
          text: result.details || result.error || "Eligibility check failed",
        });
        setSaving(false);
        return;
      }

      setResults(result);
      goToSchemes();
    } catch (err) {
      setFormMessage({ type: "error", text: "Unexpected error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="panel">
        <h2 className="section-heading">Edit Eligibility Profile</h2>
        <p className="muted-text">
          Complete your details once. The system will use these values to
          compare against scheme requirements.
        </p>
      </div>

      <form className="profile-panel" onSubmit={handleSave}>
        <section className="profile-section">
          <h3 className="profile-section-title">Personal Details</h3>

          <div className="form-grid">
            <div className="field-block">
              <label>Full Name</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="field-block">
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

            <div className="field-block">
              <label>Gender</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="field-block">
              <label>State</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Enter state"
                required
              />
            </div>

            <div className="field-block">
              <label>Community</label>
              <select
                name="community"
                value={form.community}
                onChange={handleChange}
              >
                <option value="">Select community</option>
                <option value="BC">BC</option>
                <option value="MBC">MBC</option>
                <option value="DNC">DNC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="field-block">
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
        </section>

        <section className="profile-section">
          <h3 className="profile-section-title">Education and Work</h3>

          <div className="form-grid">
            <div className="field-block">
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

            <div className="field-block">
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
                <option value="Farmer">Farmer</option>
                <option value="Artist">Artist</option>
                <option value="Trader">Trader</option>
              </select>
            </div>

            <div className="field-block">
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

            <div className="field-block">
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
          </div>
        </section>

        <section className="profile-section">
          <div className="special-header-row">
            <div>
              <h3 className="profile-section-title">Special Conditions</h3>
              <p className="special-section-note">
                Based on selected gender, only relevant conditions are shown.
              </p>
            </div>
          </div>

          {!form.gender ? (
            <div className="special-empty-state">
              Select gender first to view related special conditions.
            </div>
          ) : (
            <div className="special-condition-grid">
              {visibleSpecialConditions.map((condition) => (
                <div className="special-condition-card" key={condition.key}>
                  <div className="special-condition-top">
                    <div>
                      <h4>{condition.title}</h4>
                      <p>{condition.description}</p>
                    </div>

                    <select
                      className="special-condition-select"
                      value={String(form[condition.key])}
                      onChange={(e) =>
                        handleConditionChange(condition.key, e.target.value)
                      }
                    >
                      <option value="false">No</option>
                      <option value="true">Yes</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {formMessage.text ? (
          <div
            className={`form-message ${
              formMessage.type === "error"
                ? "form-message-error"
                : "form-message-success"
            }`}
          >
            {formMessage.text}
          </div>
        ) : null}

        <button type="submit" className="primary-btn" disabled={saving}>
          {saving ? "Saving..." : "Save Profile and Check Eligibility"}
        </button>
      </form>
    </div>
  );
}

export default ProfileSettings;