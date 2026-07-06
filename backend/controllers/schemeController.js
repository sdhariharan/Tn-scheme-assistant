import supabase from "../config/supabaseClient.js";
import { evaluateSchemeRules } from "../utils/matchingEngine.js";

function validateUserProfile(user) {
  const errors = [];

  if (user.age !== null && user.age !== undefined && Number(user.age) < 0) {
    errors.push("Age cannot be negative");
  }

  if (user.income !== null && user.income !== undefined && Number(user.income) < 0) {
    errors.push("Income cannot be negative");
  }

  if (
    user.monthly_salary !== null &&
    user.monthly_salary !== undefined &&
    Number(user.monthly_salary) < 0
  ) {
    errors.push("Monthly salary cannot be negative");
  }

  return errors;
}

function dedupeRules(rules = []) {
  const seen = new Set();
  const cleaned = [];

  for (const rule of rules) {
    const key = [
      rule.field_name,
      rule.operator,
      rule.expected_value,
      rule.rule_label,
      rule.is_required !== false,
    ].join("||");

    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(rule);
    }
  }

  return cleaned;
}

export const getAllSchemes = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("schemes")
      .select("*")
      .order("scheme_name", { ascending: true });

    if (error) {
      return res.status(500).json({
        error: "Failed to fetch schemes",
        details: error.message,
      });
    }

    return res.status(200).json({
      total_schemes: data.length,
      schemes: data,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Server error while fetching schemes",
      details: err.message,
    });
  }
};

export const matchSchemes = async (req, res) => {
  try {
    const rawUserId = req.body.user_id;

    if (!rawUserId) {
      return res.status(400).json({
        error: "user_id is required",
      });
    }

    const user_id = rawUserId.toString().trim();

    const { data: user, error: userError } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", user_id)
      .maybeSingle();

    if (userError) {
      return res.status(500).json({
        error: "Error while fetching user",
        details: userError.message,
      });
    }

    if (!user) {
      return res.status(404).json({
        error: "User not found",
        details: "No user found for this ID",
      });
    }

    const validationErrors = validateUserProfile(user);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: "Invalid user profile data",
        details: validationErrors.join(", "),
      });
    }

    const [
      { data: schemes, error: schemesError },
      { data: rules, error: rulesError },
      { data: benefitsData, error: benefitsError },
    ] = await Promise.all([
      supabase.from("schemes").select("*").order("scheme_name", { ascending: true }),
      supabase.from("scheme_rules").select("*"),
      supabase.from("scheme_benefits").select("scheme_id, benefit"),
    ]);

    if (schemesError) {
      return res.status(500).json({
        error: "Failed to fetch schemes",
        details: schemesError.message,
      });
    }

    if (rulesError) {
      return res.status(500).json({
        error: "Failed to fetch scheme rules",
        details: rulesError.message,
      });
    }

    if (benefitsError) {
      return res.status(500).json({
        error: "Failed to fetch scheme benefits",
        details: benefitsError.message,
      });
    }

    const rulesMap = {};
    for (const rule of rules || []) {
      if (!rulesMap[rule.scheme_id]) {
        rulesMap[rule.scheme_id] = [];
      }
      rulesMap[rule.scheme_id].push(rule);
    }

    const benefitsMap = {};
    for (const row of benefitsData || []) {
      if (!benefitsMap[row.scheme_id]) {
        benefitsMap[row.scheme_id] = [];
      }

      if (row.benefit && !benefitsMap[row.scheme_id].includes(row.benefit)) {
        benefitsMap[row.scheme_id].push(row.benefit);
      }
    }

    const allEvaluatedSchemes = (schemes || [])
      .map((scheme) => {
        const schemeRules = dedupeRules(rulesMap[scheme.id] || []);
        const evaluation = evaluateSchemeRules(user, scheme, schemeRules);

        return {
          id: scheme.id,
          scheme_name: scheme.scheme_name,
          alias: scheme.alias,
          department: scheme.department,
          state: scheme.state,
          category: scheme.category,
          scheme_type: scheme.scheme_type,
          description: scheme.description,
          target_beneficiaries: scheme.target_beneficiaries,
          application_mode: scheme.application_mode,
          benefit_type: scheme.benefit_type,
          benefit_frequency: scheme.benefit_frequency,
          eligible: evaluation.eligible,
          score: evaluation.score,
          total_rules: evaluation.total_rules,
          total_required_rules: evaluation.total_required_rules,
          total_optional_rules: evaluation.total_optional_rules,
          matched_count: evaluation.matched_count,
          matched_reasons: evaluation.matched_reasons,
          failed_reasons: evaluation.failed_reasons,
          optional_missed_reasons: evaluation.optional_missed_reasons,
          benefits: benefitsMap[scheme.id] || [],
          debug_rules: evaluation.debug_rules,
          has_enough_rules: evaluation.has_enough_rules,
        };
      })
      .sort((a, b) => a.scheme_name.localeCompare(b.scheme_name));

    const eligibleSchemes = allEvaluatedSchemes
      .filter((scheme) => scheme.eligible)
      .sort((a, b) => b.score - a.score || a.scheme_name.localeCompare(b.scheme_name));

    const notEligibleSchemes = allEvaluatedSchemes
      .filter((scheme) => !scheme.eligible)
      .sort((a, b) => b.score - a.score || a.scheme_name.localeCompare(b.scheme_name));

    const recommendedSchemes = notEligibleSchemes
      .filter((scheme) => scheme.has_enough_rules && scheme.score >= 40)
      .slice(0, 5);

    return res.status(200).json({
      user: {
        id: user.id,
        full_name: user.full_name,
        gender: user.gender,
        age: user.age,
        state: user.state,
        community: user.community,
        income: user.income,
        monthly_salary: user.monthly_salary,
        education_level: user.education_level,
        occupation: user.occupation,
        school_type: user.school_type,
      },
      total_schemes: allEvaluatedSchemes.length,
      total_eligible_schemes: eligibleSchemes.length,
      total_not_eligible_schemes: notEligibleSchemes.length,
      total_recommended_schemes: recommendedSchemes.length,
      eligible_schemes: eligibleSchemes,
      not_eligible_schemes: notEligibleSchemes,
      recommended_schemes: recommendedSchemes,
      all_evaluated_schemes: allEvaluatedSchemes,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Server error while matching schemes",
      details: err.message,
    });
  }
};