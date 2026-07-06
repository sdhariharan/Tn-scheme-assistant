const norm = (val) => (val ?? "").toString().trim().toLowerCase();

const toNumberOrNull = (val) => {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
};

const parseList = (value) => {
  return (value ?? "")
    .toString()
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const toBooleanOrNull = (value) => {
  if (value === true || value === false) return value;

  const lowered = norm(value);

  if (["true", "yes", "1"].includes(lowered)) return true;
  if (["false", "no", "0"].includes(lowered)) return false;

  return null;
};

const aliasGroups = {
  female: ["female", "woman", "women", "girl"],
  male: ["male", "man", "men", "boy"],

  bc: ["bc", "backward class"],
  mbc: ["mbc", "most backward class"],
  dnc: ["dnc", "denotified communities"],
  "mbc/dnc": ["mbc/dnc", "mbc dnc"],

  sc: ["sc", "scheduled caste"],
  st: ["st", "scheduled tribe"],
  general: ["general", "oc", "open category"],

  student: ["student", "school student", "college student"],
  entrepreneur: ["entrepreneur", "self employed", "self-employed", "business"],
  employee: ["employee", "worker", "salaried"],

  "higher education": ["higher education", "college", "undergraduate", "ug"],
  graduate: ["graduate", "degree"],
  postgraduate: ["postgraduate", "pg", "master", "masters"],
  phd: ["phd", "doctorate"],

  tamilnadu: ["tamil nadu", "tn", "tamilnadu"],
};

function normalizeComparableValue(value) {
  const cleaned = norm(value);

  for (const [canonical, aliases] of Object.entries(aliasGroups)) {
    if (aliases.includes(cleaned)) {
      return canonical;
    }
  }

  return cleaned;
}

function textEquals(actualValue, expectedValue) {
  return normalizeComparableValue(actualValue) === normalizeComparableValue(expectedValue);
}

function textIn(actualValue, expectedValue) {
  const actual = normalizeComparableValue(actualValue);
  const expectedList = parseList(expectedValue).map(normalizeComparableValue);
  return expectedList.includes(actual);
}

function compareValues(actualValue, operator, expectedValue) {
  switch (operator) {
    case "equals":
      return textEquals(actualValue, expectedValue);

    case "not_equals":
      return !textEquals(actualValue, expectedValue);

    case "gte": {
      const actual = toNumberOrNull(actualValue);
      const expected = toNumberOrNull(expectedValue);
      return actual !== null && expected !== null && actual >= expected;
    }

    case "lte": {
      const actual = toNumberOrNull(actualValue);
      const expected = toNumberOrNull(expectedValue);
      return actual !== null && expected !== null && actual <= expected;
    }

    case "gt": {
      const actual = toNumberOrNull(actualValue);
      const expected = toNumberOrNull(expectedValue);
      return actual !== null && expected !== null && actual > expected;
    }

    case "lt": {
      const actual = toNumberOrNull(actualValue);
      const expected = toNumberOrNull(expectedValue);
      return actual !== null && expected !== null && actual < expected;
    }

    case "in":
      return textIn(actualValue, expectedValue);

    case "not_in":
      return !textIn(actualValue, expectedValue);

    case "boolean_true":
      return toBooleanOrNull(actualValue) === true;

    case "boolean_false":
      return toBooleanOrNull(actualValue) === false;

    default:
      return false;
  }
}

function uniqueStrings(arr) {
  return [...new Set((arr || []).filter(Boolean))];
}

export function evaluateRule(user, rule) {
  const actualValue = user?.[rule.field_name];
  const passed = compareValues(actualValue, rule.operator, rule.expected_value);

  return {
    passed,
    matched_reason: passed
      ? rule.rule_label || `${rule.field_name} matched`
      : null,
    failed_reason: !passed
      ? rule.rule_label || `${rule.field_name} failed`
      : null,
    field_name: rule.field_name,
    operator: rule.operator,
    expected_value: rule.expected_value,
    actual_value: actualValue,
    is_required: rule.is_required !== false,
  };
}

export function evaluateSchemeRules(user, scheme, rules = []) {
  const requiredRules = rules.filter((rule) => rule.is_required !== false);
  const optionalRules = rules.filter((rule) => rule.is_required === false);

  const debug_rules = [];
  const matched_reasons = [];
  const failed_reasons = [];
  const optional_missed_reasons = [];

  let requiredPassedCount = 0;
  let optionalPassedCount = 0;

  for (const rule of requiredRules) {
    const result = evaluateRule(user, rule);
    debug_rules.push(result);

    if (result.passed) {
      requiredPassedCount += 1;
      matched_reasons.push(result.matched_reason);
    } else {
      failed_reasons.push(result.failed_reason);
    }
  }

  for (const rule of optionalRules) {
    const result = evaluateRule(user, rule);
    debug_rules.push(result);

    if (result.passed) {
      optionalPassedCount += 1;
      matched_reasons.push(result.matched_reason);
    } else {
      optional_missed_reasons.push(result.failed_reason);
    }
  }

  const uniqueMatchedReasons = uniqueStrings(matched_reasons);
  const uniqueFailedReasons = uniqueStrings(failed_reasons);
  const uniqueOptionalMissedReasons = uniqueStrings(optional_missed_reasons);

  const eligible =
    requiredRules.length > 0
      ? uniqueFailedReasons.length === 0
      : false;

  let score = 0;

  if (rules.length > 0) {
    const requiredWeight = requiredRules.length > 0 ? 80 : 0;
    const optionalWeight = optionalRules.length > 0 ? 20 : 0;

    const requiredScore =
      requiredRules.length > 0
        ? Math.round((requiredPassedCount / requiredRules.length) * requiredWeight)
        : 0;

    const optionalScore =
      optionalRules.length > 0
        ? Math.round((optionalPassedCount / optionalRules.length) * optionalWeight)
        : 0;

    score = Math.min(100, requiredScore + optionalScore);
  }

  if (requiredRules.length === 0) {
    uniqueFailedReasons.unshift(
      "Scheme has no required eligibility rules configured, so it cannot be auto-verified."
    );
  }

  return {
    eligible,
    score,
    matched_reasons: uniqueMatchedReasons,
    failed_reasons: uniqueFailedReasons,
    optional_missed_reasons: uniqueOptionalMissedReasons,
    total_rules: rules.length,
    total_required_rules: requiredRules.length,
    total_optional_rules: optionalRules.length,
    matched_count: requiredPassedCount + optionalPassedCount,
    debug_rules,
    has_enough_rules: requiredRules.length > 0,
  };
}