/**
 * Statistical analysis for project data.
 *
 * Everything here is computed from real values: no estimated or placeholder
 * figures. The distribution functions (gamma, beta, chi-square, t, F) are
 * implemented locally because the project has no statistics dependency, and each
 * one is checked against published tables in analysisService.test.js.
 *
 * The engine is dataset-driven so the same code analyses a questionnaire filled
 * on the platform and a dataset a student collected elsewhere and imported.
 */

// ---------------------------------------------------------------------------
// Distribution helpers
// ---------------------------------------------------------------------------

const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313,
  -176.61502916214059, 12.507343278686905, -0.13857109526572012,
  9.9843695780195716e-6, 1.5056327351493116e-7
];

const logGamma = (value) => {
  let x = value;
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  x -= 1;
  let a = 0.99999999999980993;
  const t = x + 7.5;
  for (let i = 0; i < LANCZOS.length; i += 1) a += LANCZOS[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
};

const EPSILON = 1e-14;
const TINY = 1e-300;

/** Lower regularised incomplete gamma P(a, x). */
const gammaP = (a, x) => {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 1000; n += 1) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * EPSILON) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - logGamma(a));
  }
  let b = x + 1 - a;
  let c = 1 / TINY;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 1000; i += 1) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < TINY) d = TINY;
    c = b + an / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPSILON) break;
  }
  return 1 - Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
};

/** Regularised incomplete beta I_x(a, b). */
const betaI = (a, b, x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  const continued = (aa, bb, xx) => {
    const qab = aa + bb;
    const qap = aa + 1;
    const qam = aa - 1;
    let c = 1;
    let d = 1 - (qab * xx) / qap;
    if (Math.abs(d) < TINY) d = TINY;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 1000; m += 1) {
      const m2 = 2 * m;
      let numerator = (m * (bb - m) * xx) / ((qam + m2) * (aa + m2));
      d = 1 + numerator * d;
      if (Math.abs(d) < TINY) d = TINY;
      c = 1 + numerator / c;
      if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d;
      h *= d * c;
      numerator = (-(aa + m) * (qab + m) * xx) / ((aa + m2) * (qap + m2));
      d = 1 + numerator * d;
      if (Math.abs(d) < TINY) d = TINY;
      c = 1 + numerator / c;
      if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPSILON) break;
    }
    return h;
  };
  if (x < (a + 1) / (a + b + 2)) return (front * continued(a, b, x)) / a;
  return 1 - (front * continued(b, a, 1 - x)) / b;
};

/** Upper-tail probability of chi-square, i.e. the p-value. */
const chiSquarePValue = (statistic, df) => {
  if (!(statistic > 0) || !(df > 0)) return 1;
  return 1 - gammaP(df / 2, statistic / 2);
};

/** Two-tailed p-value for a t statistic. */
const tPValue = (statistic, df) => {
  if (!(df > 0)) return 1;
  if (!Number.isFinite(statistic)) return 1;
  return betaI(df / 2, 0.5, df / (df + statistic * statistic));
};

/** Upper-tail probability of the F distribution. */
const fPValue = (statistic, df1, df2) => {
  if (!(statistic > 0) || !(df1 > 0) || !(df2 > 0)) return 1;
  return betaI(df2 / 2, df1 / 2, df2 / (df2 + df1 * statistic));
};

// ---------------------------------------------------------------------------
// Studentized range distribution (needed for Tukey post-hoc comparisons)
//
// Tukey reports a p-value from the studentized range Q, not from t, because it
// converts many pairwise comparisons into one family-wise 5% decision. That
// distribution has no closed form, so Q's CDF is integrated numerically:
//
//   P(Q <= q) = ∫ P(range of k normals <= q*s) f_chi(s) ds
//
// and the range probability is itself an integral over the normal curve.
// ---------------------------------------------------------------------------

/** Standard normal CDF, derived from the regularised incomplete gamma. */
const normalCdf = (x) => {
  if (!Number.isFinite(x)) return x > 0 ? 1 : 0;
  const z = x / Math.SQRT2;
  if (z === 0) return 0.5;
  const erf = z > 0 ? gammaP(0.5, z * z) : -gammaP(0.5, z * z);
  return 0.5 * (1 + erf);
};

/** Inverse standard normal CDF (Acklam's rational approximation). */
const normalInv = (p) => {
  if (!(p > 0)) return -Infinity;
  if (!(p < 1)) return Infinity;
  const a = [
    -3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02,
    1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00
  ];
  const b = [
    -5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02,
    6.680131188771972e+01, -1.328068155288572e+01
  ];
  const c = [
    -7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00,
    -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00
  ];
  const d = [
    7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00,
    3.754408661907416e+00
  ];
  const low = 0.02425;
  const high = 1 - low;
  if (p < low) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5])
      / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= high) {
    const q = p - 0.5;
    const r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q
      / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5])
    / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
};

/** Gauss-Legendre nodes and weights on [-1, 1]. */
const gaussLegendre = (n) => {
  const nodes = new Array(n);
  const weights = new Array(n);
  const half = Math.ceil(n / 2);
  for (let i = 0; i < half; i += 1) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5));
    let derivative = 1;
    for (let iteration = 0; iteration < 100; iteration += 1) {
      let previous = 1;
      let current = 0;
      for (let j = 1; j <= n; j += 1) {
        const before = current;
        current = previous;
        previous = (((2 * j) - 1) * z * current - (j - 1) * before) / j;
      }
      derivative = (n * ((z * previous) - current)) / ((z * z) - 1);
      const next = z - (previous / derivative);
      if (Math.abs(next - z) < 1e-15) {
        z = next;
        break;
      }
      z = next;
    }
    const weight = 2 / ((1 - (z * z)) * derivative * derivative);
    nodes[i] = -z;
    nodes[n - 1 - i] = z;
    weights[i] = weight;
    weights[n - 1 - i] = weight;
  }
  return { nodes, weights };
};

const GL = gaussLegendre(40);
// Nodes mapped from [-1, 1] to [0, 1], which is where both integrals live.
const UNIT_NODES = GL.nodes.map((node, index) => ({
  u: (node + 1) / 2,
  weight: GL.weights[index] / 2
}));

/** P(range of k standard normals <= w). */
const normalRangeCdf = (w, k) => {
  if (!(w > 0)) return 0;
  if (k < 2) return 0;
  if (!Number.isFinite(w)) return 1;
  let total = 0;
  for (const { u, weight } of UNIT_NODES) {
    // With u = Φ(x) this integral becomes ∫_0^1 [u - Φ(Φ⁻¹(u) - w)]^{k-1} du.
    const value = u - normalCdf(normalInv(u) - w);
    if (value > 0) total += weight * (value ** (k - 1));
  }
  return Math.min(1, Math.max(0, k * total));
};

/**
 * CDF of the studentized range. The chi distribution is integrated over
 * t ∈ [0, T] with t = T·u², which removes the endpoint behaviour at t = 0.
 * An infinite df means the scale estimate is exact, so Q is just the range.
 */
const studentizedRangeCdf = (q, k, df) => {
  if (!(q > 0) || k < 2 || !(df > 0)) return 0;
  // Beyond 2000 df the scale estimate is effectively exact, and the asymptotic
  // form is both accurate and avoids resolving a gamma spike that is narrower
  // than the quadrature spacing.
  if (!Number.isFinite(df) || df > 2000) return normalRangeCdf(q, k);
  const shape = df / 2;
  const logScale = logGamma(shape);
  // A generous upper limit: the tail beyond it carries negligible mass.
  const limit = shape + (8 * Math.sqrt(shape)) + 30;
  let total = 0;
  for (const { u, weight } of UNIT_NODES) {
    const t = limit * u * u;
    if (!(t > 0)) continue;
    // Gamma(shape, 1) density (including e^-t) with the Jacobian 2·limit·u.
    // Log space keeps large df from overflowing t^(shape-1).
    const density = Math.exp(
      ((shape - 1) * Math.log(t)) - t + Math.log(2 * limit * u) - logScale
    );
    if (!Number.isFinite(density)) continue;
    total += weight * density * normalRangeCdf(q * Math.sqrt((2 * t) / df), k);
  }
  return Math.min(1, Math.max(0, total));
};

/** p-value for a studentized range statistic. */
const tukeyPValue = (q, k, df) => {
  if (!(q > 0) || k < 2 || !(df > 0)) return 1;
  return Math.min(1, Math.max(0, 1 - studentizedRangeCdf(q, k, df)));
};

/** Critical value: the q that leaves `alpha` in the upper tail. */
const studentizedRangeCritical = (alpha, k, df) => {
  let low = 0;
  let high = 40;
  for (let iteration = 0; iteration < 60; iteration += 1) {
    const mid = (low + high) / 2;
    if (studentizedRangeCdf(mid, k, df) < 1 - alpha) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};

// ---------------------------------------------------------------------------
// Numeric helpers
// ---------------------------------------------------------------------------

const round = (value, places = 2) => {
  if (!Number.isFinite(value)) return null;
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

const mean = (values = []) => (values.length
  ? values.reduce((sum, value) => sum + value, 0) / values.length
  : null);

const variance = (values = [], { sample = true } = {}) => {
  if (values.length < 2) return null;
  const average = mean(values);
  const total = values.reduce((sum, value) => sum + ((value - average) ** 2), 0);
  return total / (values.length - (sample ? 1 : 0));
};

const standardDeviation = (values = [], options = {}) => {
  const value = variance(values, options);
  return value == null ? null : Math.sqrt(value);
};

const median = (values = []) => {
  if (!values.length) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

/** Most frequent value; ties resolve to the smallest. */
const mode = (values = []) => {
  if (!values.length) return null;
  const counts = new Map();
  values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
  let best = null;
  let bestCount = -1;
  [...counts.entries()].sort((left, right) => left[0] - right[0]).forEach(([value, count]) => {
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  });
  return best;
};

const LIKERT_LABELS = [
  [/^strongly\s+disagree$/i, 1],
  [/^disagree$/i, 2],
  [/^(?:neutral|undecided|neither|not\s+sure)$/i, 3],
  [/^agree$/i, 4],
  [/^strongly\s+agree$/i, 5]
];

/**
 * Numeric value of one answer. Numeric strings are used as-is, and Likert labels
 * are scored from Strongly Disagree = 1 upward, matching the criterion mean the
 * questionnaire declares.
 */
const numericValue = (value) => {
  if (value == null || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return Number(text);
  for (const [pattern, score] of LIKERT_LABELS) {
    if (pattern.test(text)) return score;
  }
  return null;
};

const isLikertOptions = (options = []) => {
  const joined = (options || []).join(' ').toLowerCase();
  return /disagree/.test(joined) && /agree/.test(joined);
};

const scaleInfoFor = (options = []) => {
  if (!isLikertOptions(options)) return null;
  const points = (options || []).length >= 5 ? 5 : 4;
  return { points, criterion: points === 5 ? 3 : 2.5 };
};

// ---------------------------------------------------------------------------
// Dataset
// ---------------------------------------------------------------------------

const variableKind = (question) => {
  if (!question) return 'text';
  if (question.type === 'text') return 'text';
  if (question.type === 'likert' || isLikertOptions(question.options)) return 'likert';
  return 'categorical';
};

/**
 * Normalises questionnaire answers into one dataset shape, so analysis never
 * needs to know where the rows came from.
 */
const buildDatasetFromSurvey = (survey, responses = []) => {
  const questions = Array.isArray(survey?.questions) ? survey.questions : [];
  const variables = questions.map((question) => {
    const kind = variableKind(question);
    return {
      key: question.id,
      label: question.text,
      section: question.section || 'A',
      objectiveRef: question.objectiveRef || '',
      researchQuestion: question.researchQuestion || '',
      kind,
      options: [...(question.options || [])],
      scale: kind === 'likert' ? scaleInfoFor(question.options) : null
    };
  });

  const rows = (Array.isArray(responses) ? responses : []).map((response) => {
    // A saved response holds its values under `answers` (a Map from Mongoose),
    // but a plain row is also valid input, so both shapes are accepted.
    const answers = response?.answers != null ? response.answers : response;
    const read = (key) => {
      if (!answers) return '';
      if (typeof answers.get === 'function') return answers.get(key);
      return answers[key];
    };
    const row = {};
    variables.forEach((variable) => {
      const raw = read(variable.key);
      row[variable.key] = raw == null ? '' : raw;
    });
    return row;
  });

  return { variables, rows, source: 'questionnaire' };
};

/**
 * Normalises an imported table. Column types are detected from the values, so a
 * student who brings a spreadsheet does not have to describe it first.
 */
const buildDatasetFromTable = ({ columns = [], rows = [] } = {}) => {
  const keys = (columns.length ? columns : Object.keys(rows[0] || {}))
    .map((column) => (typeof column === 'string' ? { key: column, label: column } : column))
    .map((column) => ({ key: String(column.key), label: String(column.label || column.key) }));

  const variables = keys.map((column) => {
    const values = rows.map((row) => row?.[column.key]).filter((value) => value != null && value !== '');
    const numeric = values.filter((value) => numericValue(value) != null);
    const distinct = new Set(values.map((value) => String(value).trim().toLowerCase()));
    const looksLikert = values.some((value) => LIKERT_LABELS.some(([pattern]) => pattern.test(String(value).trim())));
    const kind = looksLikert
      ? 'likert'
      : numeric.length === values.length && distinct.size > 5
        ? 'numeric'
        : distinct.size <= 1 && !values.length
          ? 'text'
          : 'categorical';
    return {
      key: column.key,
      label: column.label,
      section: '',
      objectiveRef: '',
      researchQuestion: '',
      kind,
      options: [...new Set(values.map((value) => String(value)))].slice(0, 50),
      scale: kind === 'likert' ? scaleInfoFor([...new Set(values.map((value) => String(value)))]) : null
    };
  });

  return {
    variables,
    rows: rows.map((row) => {
      const clean = {};
      variables.forEach((variable) => {
        const raw = row?.[variable.key];
        clean[variable.key] = raw == null ? '' : raw;
      });
      return clean;
    }),
    source: 'imported'
  };
};

const numericColumn = (dataset, key) => (dataset?.rows || [])
  .map((row) => numericValue(row?.[key]))
  .filter((value) => value != null);

/** Composite score per respondent: the mean of the items they answered. */
const compositeScores = (dataset, keys, { minimumAnswered = 0.5 } = {}) => {
  const needed = Math.max(1, Math.ceil(keys.length * minimumAnswered));
  return (dataset?.rows || [])
    .map((row) => {
      const values = keys.map((key) => numericValue(row?.[key])).filter((value) => value != null);
      if (values.length < needed) return null;
      return mean(values);
    })
    .filter((value) => value != null);
};

// ---------------------------------------------------------------------------
// Descriptive analysis
// ---------------------------------------------------------------------------

const frequencyTable = (dataset, key) => {
  const variable = (dataset?.variables || []).find((item) => item.key === key);
  if (!variable) return null;

  const values = (dataset?.rows || [])
    .map((row) => row?.[key])
    .filter((value) => value != null && String(value).trim() !== '');

  const counts = new Map();
  values.forEach((value) => {
    const label = String(value).trim();
    counts.set(label, (counts.get(label) || 0) + 1);
  });

  const total = values.length;
  const table = [...counts.entries()]
    .map(([label, count]) => ({
      label,
      count,
      percent: total ? round((count / total) * 100, 1) : 0
    }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));

  return {
    key,
    label: variable.label,
    kind: variable.kind,
    answered: total,
    missing: (dataset?.rows || []).length - total,
    table
  };
};

const describeVariable = (dataset, key) => {
  const variable = (dataset?.variables || []).find((item) => item.key === key);
  if (!variable) return null;
  const frequencies = frequencyTable(dataset, key);
  if (variable.kind === 'text' || variable.kind === 'categorical') {
    return { ...frequencies, mean: null, sd: null, median: null, mode: null };
  }
  const numeric = numericColumn(dataset, key);
  return {
    ...frequencies,
    mean: round(mean(numeric)),
    sd: round(standardDeviation(numeric)),
    median: round(median(numeric)),
    mode: round(mode(numeric)),
    minimum: numeric.length ? Math.min(...numeric) : null,
    maximum: numeric.length ? Math.max(...numeric) : null
  };
};

/**
 * Cronbach's alpha on one set of Likert items, using complete cases only. Values
 * below 0.70 are reported as not meeting the usual reliability threshold.
 */
const cronbachAlpha = (dataset, keys) => {
  const usable = (dataset?.rows || []).filter((row) => keys.every((key) => numericValue(row?.[key]) != null));
  const k = keys.length;
  if (k < 2 || usable.length < 2) return null;

  const itemVariances = keys.map((key) => variance(usable.map((row) => numericValue(row[key]))));
  if (itemVariances.some((value) => value == null)) return null;
  const totals = usable.map((row) => keys.reduce((sum, key) => sum + numericValue(row[key]), 0));
  const totalVariance = variance(totals);
  if (!totalVariance) return null;

  const alpha = (k / (k - 1)) * (1 - (itemVariances.reduce((sum, value) => sum + value, 0) / totalVariance));
  return {
    alpha: round(alpha, 3),
    items: k,
    n: usable.length,
    meetsThreshold: alpha >= 0.7,
    interpretation: alpha >= 0.9
      ? 'excellent'
      : alpha >= 0.8
        ? 'good'
        : alpha >= 0.7
          ? 'acceptable'
          : alpha >= 0.6
            ? 'questionable'
            : 'poor'
  };
};

const SECTION_DECISION = (sectionMean, criterion) => (
  sectionMean == null || criterion == null ? null : sectionMean >= criterion ? 'Agree' : 'Disagree'
);

/** Everything Chapter 4 needs for the descriptive sections, grouped by section. */
const describeSections = (dataset) => {
  const numericVariables = (dataset?.variables || [])
    .filter((variable) => variable.kind === 'likert' || variable.kind === 'numeric');

  const itemFor = (variable) => {
    const numeric = numericColumn(dataset, variable.key);
    const average = mean(numeric);
    return {
      key: variable.key,
      label: variable.label,
      n: numeric.length,
      mean: round(average),
      sd: round(standardDeviation(numeric)),
      decision: SECTION_DECISION(round(average), variable.scale?.criterion)
    };
  };

  // Imported data has no questionnaire sections, so each measured column is
  // reported on its own. Averaging unrelated columns into one composite would
  // produce a meaningless score.
  if (dataset?.source === 'imported') {
    return numericVariables.map((variable) => {
      const item = itemFor(variable);
      return {
        section: '',
        title: variable.label,
        objectiveRef: '',
        researchQuestion: '',
        criterion: variable.scale?.criterion ?? null,
        itemCount: 1,
        n: item.n,
        mean: item.mean,
        sd: item.sd,
        decision: item.decision,
        alpha: null,
        items: [item]
      };
    });
  }

  const bySection = new Map();
  numericVariables.forEach((variable) => {
    const key = variable.section || 'B';
    if (!bySection.has(key)) bySection.set(key, []);
    bySection.get(key).push(variable);
  });

  return [...bySection.entries()]
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([section, variables]) => {
      const keys = variables.map((variable) => variable.key);
      const items = variables.map(itemFor);
      const scores = compositeScores(dataset, keys);
      const criterion = variables[0]?.scale?.criterion ?? null;
      return {
        section,
        title: `Section ${section}`,
        objectiveRef: variables[0]?.objectiveRef || '',
        researchQuestion: variables[0]?.researchQuestion || '',
        criterion,
        itemCount: variables.length,
        n: scores.length,
        mean: round(mean(scores)),
        sd: round(standardDeviation(scores)),
        decision: SECTION_DECISION(round(mean(scores)), criterion),
        alpha: keys.length >= 2 ? cronbachAlpha(dataset, keys) : null,
        items
      };
    });
};

// ---------------------------------------------------------------------------
// Inferential tests
// ---------------------------------------------------------------------------

const testVariables = (dataset, key) => {
  const variable = (dataset?.variables || []).find((item) => item.key === key);
  if (!variable) throw new Error(`Unknown variable: ${key}`);
  return variable;
};

/** Chi-square test of independence on two categorical variables. */
const chiSquareTest = (dataset, rowKey, columnKey) => {
  const rowVariable = testVariables(dataset, rowKey);
  const columnVariable = testVariables(dataset, columnKey);

  const pairs = (dataset?.rows || [])
    .map((row) => [row?.[rowKey], row?.[columnKey]])
    .filter(([left, right]) => left != null && right != null && String(left).trim() !== '' && String(right).trim() !== '');

  if (pairs.length < 2) throw new Error('Not enough complete responses for a chi-square test');

  const rowLevels = [...new Set(pairs.map(([left]) => String(left).trim()))].sort();
  const columnLevels = [...new Set(pairs.map(([, right]) => String(right).trim()))].sort();
  if (rowLevels.length < 2 || columnLevels.length < 2) {
    throw new Error('A chi-square test needs at least two categories in each variable');
  }

  const observed = rowLevels.map((rowLevel) => columnLevels.map((columnLevel) => pairs.filter(
    ([left, right]) => String(left).trim() === rowLevel && String(right).trim() === columnLevel
  ).length));

  const rowTotals = observed.map((cells) => cells.reduce((sum, value) => sum + value, 0));
  const columnTotals = columnLevels.map((_, index) => observed.reduce((sum, cells) => sum + cells[index], 0));
  const n = pairs.length;
  const expected = rowTotals.map((rowTotal) => columnTotals.map((columnTotal) => (rowTotal * columnTotal) / n));

  let statistic = 0;
  expected.forEach((cells, rowIndex) => cells.forEach((cell, columnIndex) => {
    if (cell > 0) statistic += ((observed[rowIndex][columnIndex] - cell) ** 2) / cell;
  }));

  const df = (rowLevels.length - 1) * (columnLevels.length - 1);
  const p = chiSquarePValue(statistic, df);
  const smallestExpected = Math.min(...expected.flat());
  const minDimension = Math.min(rowLevels.length, columnLevels.length) - 1;

  return {
    test: 'chi_square',
    label: 'Chi-square test of independence',
    statistic: round(statistic, 3),
    df,
    p: round(p, 4),
    n,
    significant: p < 0.05,
    decision: p < 0.05
      ? 'Reject the null hypothesis: there is a significant association.'
      : 'Fail to reject the null hypothesis: there is no significant association.',
    effect: minDimension > 0 ? round(Math.sqrt(statistic / (n * minDimension)), 3) : null,
    effectLabel: "Cramer's V",
    observed: { rowLevels, columnLevels, counts: observed },
    expected,
    warnings: smallestExpected < 5
      ? [`Some expected counts are below 5 (smallest ${round(smallestExpected, 1)}); interpret the result with caution.`]
      : []
  };
};

/** Pearson correlation between two numeric variables. */
const pearsonCorrelation = (dataset, xKey, yKey) => {
  testVariables(dataset, xKey);
  testVariables(dataset, yKey);

  const pairs = (dataset?.rows || [])
    .map((row) => [numericValue(row?.[xKey]), numericValue(row?.[yKey])])
    .filter(([x, y]) => x != null && y != null);
  if (pairs.length < 3) throw new Error('A correlation needs at least three complete responses');

  const xs = pairs.map(([x]) => x);
  const ys = pairs.map(([, y]) => y);
  const xMean = mean(xs);
  const yMean = mean(ys);
  const numerator = pairs.reduce((sum, [x, y]) => sum + ((x - xMean) * (y - yMean)), 0);
  const denominator = Math.sqrt(
    xs.reduce((sum, x) => sum + ((x - xMean) ** 2), 0) * ys.reduce((sum, y) => sum + ((y - yMean) ** 2), 0)
  );
  if (!denominator) throw new Error('One of the variables does not vary, so a correlation cannot be computed');

  const r = numerator / denominator;
  const df = pairs.length - 2;
  const t = r === 1 || r === -1 ? Infinity : (r * Math.sqrt(df)) / Math.sqrt(1 - (r * r));
  const p = tPValue(t, df);

  return {
    test: 'pearson',
    label: 'Pearson product-moment correlation',
    statistic: round(r, 3),
    df,
    t: round(t, 3),
    p: round(p, 4),
    n: pairs.length,
    significant: p < 0.05,
    decision: p < 0.05
      ? 'Reject the null hypothesis: there is a significant relationship.'
      : 'Fail to reject the null hypothesis: there is no significant relationship.',
    effect: round(r * r, 3),
    effectLabel: 'R squared',
    strength: Math.abs(r) >= 0.7 ? 'strong' : Math.abs(r) >= 0.4 ? 'moderate' : Math.abs(r) >= 0.2 ? 'weak' : 'very weak',
    direction: r > 0 ? 'positive' : r < 0 ? 'negative' : 'none',
    warnings: []
  };
};

/** Independent-samples t-test: a two-group variable against a numeric one. */
const independentTTest = (dataset, groupKey, valueKey) => {
  testVariables(dataset, groupKey);
  testVariables(dataset, valueKey);

  const pairs = (dataset?.rows || [])
    .map((row) => [row?.[groupKey], numericValue(row?.[valueKey])])
    .filter(([group, value]) => group != null && String(group).trim() !== '' && value != null);

  const levels = [...new Set(pairs.map(([group]) => String(group).trim()))].sort();
  if (levels.length !== 2) {
    throw new Error(`An independent t-test needs exactly two groups; this variable has ${levels.length}`);
  }

  const groups = levels.map((level) => {
    const values = pairs.filter(([group]) => String(group).trim() === level).map(([, value]) => value);
    return {
      name: level,
      n: values.length,
      mean: round(mean(values), 3),
      sd: round(standardDeviation(values), 3)
    };
  });

  if (groups.some((group) => group.n < 2)) {
    throw new Error('Each group needs at least two responses for a t-test');
  }

  const [first, second] = groups;
  const pooledVariance = (
    ((first.n - 1) * (first.sd ** 2)) + ((second.n - 1) * (second.sd ** 2))
  ) / (first.n + second.n - 2);
  const standardError = Math.sqrt(pooledVariance * ((1 / first.n) + (1 / second.n)));
  if (!standardError) throw new Error('Both groups have no variation, so a t-test cannot be computed');

  const t = (first.mean - second.mean) / standardError;
  const df = first.n + second.n - 2;
  const p = tPValue(t, df);

  // Welch's variant, reported alongside so an unequal-variance case is visible.
  const welchStandardError = Math.sqrt((first.sd ** 2) / first.n + (second.sd ** 2) / second.n);
  const welchDf = welchStandardError
    ? ((first.sd ** 2 / first.n) + (second.sd ** 2 / second.n)) ** 2
      / (((first.sd ** 2 / first.n) ** 2) / (first.n - 1) + (((second.sd ** 2) / second.n) ** 2) / (second.n - 1))
    : df;
  const welchT = welchStandardError ? (first.mean - second.mean) / welchStandardError : t;

  const cohensD = Math.sqrt(pooledVariance) ? (first.mean - second.mean) / Math.sqrt(pooledVariance) : null;

  return {
    test: 't_test',
    label: 'Independent-samples t-test',
    statistic: round(t, 3),
    df,
    p: round(p, 4),
    n: first.n + second.n,
    significant: p < 0.05,
    decision: p < 0.05
      ? 'Reject the null hypothesis: the two groups differ significantly.'
      : 'Fail to reject the null hypothesis: the two groups do not differ significantly.',
    groups,
    effect: round(cohensD, 3),
    effectLabel: "Cohen's d",
    welch: { t: round(welchT, 3), df: round(welchDf, 2), p: round(tPValue(welchT, welchDf), 4) },
    warnings: []
  };
};

/** One-way ANOVA: a multi-group variable against a numeric one. */
const oneWayAnova = (dataset, groupKey, valueKey) => {
  testVariables(dataset, groupKey);
  testVariables(dataset, valueKey);

  const pairs = (dataset?.rows || [])
    .map((row) => [row?.[groupKey], numericValue(row?.[valueKey])])
    .filter(([group, value]) => group != null && String(group).trim() !== '' && value != null);

  const levels = [...new Set(pairs.map(([group]) => String(group).trim()))].sort();
  if (levels.length < 2) throw new Error('ANOVA needs at least two groups');

  const groups = levels.map((level) => {
    const values = pairs.filter(([group]) => String(group).trim() === level).map(([, value]) => value);
    return { name: level, n: values.length, mean: round(mean(values), 3), sd: round(standardDeviation(values), 3), values };
  });
  if (groups.some((group) => group.n < 2)) throw new Error('Each group needs at least two responses for ANOVA');

  const allValues = pairs.map(([, value]) => value);
  const grandMean = mean(allValues);
  const ssBetween = groups.reduce((sum, group) => sum + group.n * ((group.mean - grandMean) ** 2), 0);
  const ssWithin = groups.reduce(
    (sum, group) => sum + group.values.reduce((inner, value) => inner + ((value - group.mean) ** 2), 0),
    0
  );
  const dfBetween = groups.length - 1;
  const dfWithin = allValues.length - groups.length;
  if (!(dfWithin > 0)) throw new Error('Not enough responses for ANOVA');

  const msBetween = ssBetween / dfBetween;
  const msWithin = ssWithin / dfWithin;
  const f = msWithin ? msBetween / msWithin : Infinity;
  const p = fPValue(f, dfBetween, dfWithin);
  const ssTotal = ssBetween + ssWithin;

  // ANOVA only says "some pair differs". The Tukey comparison below says which
  // pair, while holding the whole set of comparisons at one 5% error rate --
  // running repeated t-tests instead would inflate the false-positive rate.
  let postHoc = null;
  if (groups.length > 1 && msWithin > 0 && dfWithin >= 2) {
    const comparisons = [];
    for (let first = 0; first < groups.length; first += 1) {
      for (let second = first + 1; second < groups.length; second += 1) {
        const left = groups[first];
        const right = groups[second];
        const difference = left.mean - right.mean;
        const standardError = Math.sqrt((msWithin / 2) * ((1 / left.n) + (1 / right.n)));
        if (!standardError) continue;
        const qStatistic = Math.abs(difference) / standardError;
        const comparisonP = tukeyPValue(qStatistic, groups.length, dfWithin);
        comparisons.push({
          first: left.name,
          second: right.name,
          difference: round(difference, 3),
          standardError: round(standardError, 3),
          q: round(qStatistic, 3),
          p: round(comparisonP, 4),
          significant: comparisonP < 0.05
        });
      }
    }
    const equalSizes = groups.every((group) => group.n === groups[0].n);
    postHoc = {
      method: equalSizes ? 'Tukey HSD' : 'Tukey-Kramer',
      alpha: 0.05,
      criticalValue: round(studentizedRangeCritical(0.05, groups.length, dfWithin), 3),
      comparisons,
      summary: comparisons.filter((item) => item.significant).length
        ? comparisons
          .filter((item) => item.significant)
          .map((item) => `${item.first} differs from ${item.second}`)
          .join('; ')
        : 'No pair of groups differs significantly.'
    };
  }

  return {
    test: 'anova',
    label: 'One-way analysis of variance (ANOVA)',
    statistic: round(f, 3),
    df: `${dfBetween}, ${dfWithin}`,
    dfBetween,
    dfWithin,
    p: round(p, 4),
    n: allValues.length,
    significant: p < 0.05,
    decision: p < 0.05
      ? 'Reject the null hypothesis: at least one group mean differs significantly.'
      : 'Fail to reject the null hypothesis: the group means do not differ significantly.',
    groups: groups.map(({ name, n, mean: groupMean, sd }) => ({ name, n, mean: groupMean, sd })),
    effect: ssTotal ? round(ssBetween / ssTotal, 3) : null,
    effectLabel: 'Eta squared',
    table: {
      between: { ss: round(ssBetween, 3), df: dfBetween, ms: round(msBetween, 3) },
      within: { ss: round(ssWithin, 3), df: dfWithin, ms: round(msWithin, 3) },
      total: { ss: round(ssTotal, 3), df: dfBetween + dfWithin }
    },
    postHoc,
    warnings: []
  };
};

/** Simple linear regression of y on x. */
const simpleRegression = (dataset, xKey, yKey) => {
  testVariables(dataset, xKey);
  testVariables(dataset, yKey);

  const pairs = (dataset?.rows || [])
    .map((row) => [numericValue(row?.[xKey]), numericValue(row?.[yKey])])
    .filter(([x, y]) => x != null && y != null);
  if (pairs.length < 3) throw new Error('A regression needs at least three complete responses');

  const xs = pairs.map(([x]) => x);
  const ys = pairs.map(([, y]) => y);
  const xMean = mean(xs);
  const yMean = mean(ys);
  const sxx = xs.reduce((sum, x) => sum + ((x - xMean) ** 2), 0);
  if (!sxx) throw new Error('The predictor does not vary, so a regression cannot be computed');
  const sxy = pairs.reduce((sum, [x, y]) => sum + ((x - xMean) * (y - yMean)), 0);
  const syy = ys.reduce((sum, y) => sum + ((y - yMean) ** 2), 0);

  const slope = sxy / sxx;
  const intercept = yMean - slope * xMean;
  const ssResidual = syy - slope * sxy;
  const df = pairs.length - 2;
  const rSquared = syy ? (sxy * sxy) / (sxx * syy) : 0;
  const f = df > 0 && ssResidual > 0 ? ((syy - ssResidual) / 1) / (ssResidual / df) : Infinity;
  const p = fPValue(f, 1, df);
  const standardError = df > 0 ? Math.sqrt(ssResidual / df) : null;

  return {
    test: 'regression',
    label: 'Simple linear regression',
    statistic: round(f, 3),
    df: `1, ${df}`,
    dfBetween: 1,
    dfWithin: df,
    p: round(p, 4),
    n: pairs.length,
    significant: p < 0.05,
    decision: p < 0.05
      ? 'Reject the null hypothesis: the predictor significantly explains the outcome.'
      : 'Fail to reject the null hypothesis: the predictor does not significantly explain the outcome.',
    slope: round(slope, 4),
    intercept: round(intercept, 4),
    rSquared: round(rSquared, 3),
    standardError: round(standardError, 3),
    equation: `y = ${round(intercept, 3)} + ${round(slope, 3)}x`,
    effect: round(rSquared, 3),
    effectLabel: 'R squared',
    warnings: []
  };
};

// ---------------------------------------------------------------------------
// Multiple regression
// ---------------------------------------------------------------------------

/**
 * Solves A·x = b by Gauss-Jordan elimination with partial pivoting.
 * Returns null when the matrix is singular, which is the honest answer for
 * predictors that are perfectly collinear.
 */
const solveSystem = (matrix, vector) => {
  const size = matrix.length;
  const work = matrix.map((row, index) => [...row, vector[index]]);

  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(work[row][column]) > Math.abs(work[pivot][column])) pivot = row;
    }
    if (Math.abs(work[pivot][column]) < 1e-12) return null;
    if (pivot !== column) {
      const swap = work[pivot];
      work[pivot] = work[column];
      work[column] = swap;
    }
    const divisor = work[column][column];
    for (let j = column; j <= size; j += 1) work[column][j] /= divisor;
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = work[row][column];
      if (!factor) continue;
      for (let j = column; j <= size; j += 1) work[row][j] -= factor * work[column][j];
    }
  }
  return work.map((row) => row[size]);
};

const invertMatrix = (matrix) => {
  const size = matrix.length;
  const columns = [];
  for (let column = 0; column < size; column += 1) {
    const unit = new Array(size).fill(0);
    unit[column] = 1;
    const solution = solveSystem(matrix, unit);
    if (!solution) return null;
    columns.push(solution);
  }
  return matrix.map((_, row) => columns.map((column) => column[row]));
};

/**
 * Multiple linear regression: one outcome explained by several predictors at
 * once, so each coefficient is the effect of that predictor while the others
 * are held constant.
 */
const multipleRegression = (dataset, valueKey, predictorKeys) => {
  testVariables(dataset, valueKey);
  const keys = [...new Set((predictorKeys || []).filter(Boolean))];
  keys.forEach((key) => testVariables(dataset, key));
  if (!keys.length) throw new Error('Choose at least one predictor for a regression');
  if (keys.includes(valueKey)) throw new Error('The outcome cannot also be used as a predictor');

  const rows = (dataset?.rows || [])
    .map((row) => {
      const value = numericValue(row?.[valueKey]);
      const predictors = keys.map((key) => numericValue(row?.[key]));
      return { value, predictors };
    })
    .filter((row) => row.value != null && row.predictors.every((x) => x != null));

  const n = rows.length;
  const p = keys.length;
  if (n < p + 2) {
    throw new Error(
      `A regression with ${p} predictor${p === 1 ? '' : 's'} needs at least ${p + 2} complete responses; there are ${n}`
    );
  }

  const ys = rows.map((row) => row.value);
  const yMean = mean(ys);
  const xs = keys.map((_, index) => rows.map((row) => row.predictors[index]));
  const xMeans = xs.map((column) => mean(column));
  const xSd = xs.map((column) => standardDeviation(column));

  // Centered cross-products keep the system well conditioned.
  const cross = keys.map((_, i) => keys.map((__, j) => (
    rows.reduce((sum, row) => sum + ((row.predictors[i] - xMeans[i]) * (row.predictors[j] - xMeans[j])), 0)
  )));
  const sxy = keys.map((_, i) => (
    rows.reduce((sum, row) => sum + ((row.predictors[i] - xMeans[i]) * (row.value - yMean)), 0)
  ));
  const syy = rows.reduce((sum, row) => sum + ((row.value - yMean) ** 2), 0);
  if (!(syy > 0)) throw new Error('The outcome does not vary, so a regression cannot be computed');

  const slopes = solveSystem(cross, sxy);
  if (!slopes) {
    throw new Error('The predictors are perfectly collinear, so the coefficients cannot be estimated');
  }
  const inverse = invertMatrix(cross);
  if (!inverse) {
    throw new Error('The predictors are perfectly collinear, so the coefficients cannot be estimated');
  }

  const intercept = yMean - slopes.reduce((sum, slope, index) => sum + (slope * xMeans[index]), 0);
  const ssRegression = slopes.reduce((sum, slope, index) => sum + (slope * sxy[index]), 0);
  const ssResidual = Math.max(0, syy - ssRegression);
  const df = n - p - 1;
  const mse = df > 0 ? ssResidual / df : null;
  const rSquared = ssRegression / syy;
  const adjustedRSquared = df > 0 ? 1 - ((1 - rSquared) * (n - 1)) / df : null;
  const f = mse > 0 ? (ssRegression / p) / mse : Infinity;
  const pValue = fPValue(f, p, df);
  const ySd = standardDeviation(ys);

  const coefficients = keys.map((key, index) => {
    const varianceOfSlope = mse != null ? mse * inverse[index][index] : null;
    const standardError = varianceOfSlope != null && varianceOfSlope > 0 ? Math.sqrt(varianceOfSlope) : null;
    const t = standardError ? slopes[index] / standardError : null;
    const coefficientP = t == null ? null : tPValue(t, df);
    return {
      key,
      label: (dataset.variables.find((variable) => variable.key === key) || {}).label || key,
      coefficient: round(slopes[index], 4),
      standardError: round(standardError, 4),
      t: round(t, 3),
      p: coefficientP == null ? null : round(coefficientP, 4),
      significant: coefficientP != null ? coefficientP < 0.05 : null,
      standardized: xSd[index] && ySd ? round(slopes[index] * (xSd[index] / ySd), 3) : null
    };
  });

  // Variance inflation: how much each predictor is explained by the others.
  const vif = keys.map((key, index) => {
    const others = keys.filter((__, position) => position !== index);
    if (!others.length) return { key, vif: 1 };
    const othersMeans = others.map((other) => mean(rows.map((row) => numericValue(row.predictors[keys.indexOf(other)]))));
    const otherMatrix = others.map((__, a) => others.map((___, b) => (
      rows.reduce((sum, row) => {
        const leftValue = row.predictors[keys.indexOf(others[a])];
        const rightValue = row.predictors[keys.indexOf(others[b])];
        return sum + ((leftValue - othersMeans[a]) * (rightValue - othersMeans[b]));
      }, 0)
    )));
    const targetSxy = others.map((__, a) => (
      rows.reduce((sum, row) => {
        const leftValue = row.predictors[keys.indexOf(others[a])];
        return sum + ((leftValue - othersMeans[a]) * (row.predictors[index] - xMeans[index]));
      }, 0)
    ));
    const targetSxx = rows.reduce((sum, row) => sum + ((row.predictors[index] - xMeans[index]) ** 2), 0);
    const beta = solveSystem(otherMatrix, targetSxy);
    if (!beta || !(targetSxx > 0)) return { key, vif: null };
    const explained = beta.reduce((sum, value, position) => sum + (value * targetSxy[position]), 0);
    const predictorR2 = explained / targetSxx;
    return { key, vif: predictorR2 >= 1 ? Infinity : round(1 / (1 - predictorR2), 2) };
  });

  const warnings = [];
  const highVif = vif.filter((item) => item.vif != null && item.vif > 10);
  if (highVif.length) {
    warnings.push(
      `High multicollinearity for ${highVif.map((item) => item.label || item.key).join(', ')} (VIF above 10); interpret the coefficients with caution.`
    );
  }
  if (n < 15 * p) {
    warnings.push(`Only ${n} responses for ${p} predictors; about ${15 * p} are desirable for stable estimates.`);
  }

  const equation = `y = ${round(intercept, 3)}${coefficients
    .map((item) => ` ${item.coefficient >= 0 ? '+' : '-'} ${Math.abs(item.coefficient)}(${item.label})`)
    .join('')}`;

  return {
    test: 'multiple_regression',
    label: p === 1 ? 'Linear regression' : 'Multiple linear regression',
    statistic: round(f, 3),
    df: `${p}, ${df}`,
    dfBetween: p,
    dfWithin: df,
    p: round(pValue, 4),
    n,
    predictorCount: p,
    significant: pValue < 0.05,
    decision: pValue < 0.05
      ? 'Reject the null hypothesis: the predictors jointly explain the outcome significantly.'
      : 'Fail to reject the null hypothesis: the predictors do not jointly explain the outcome.',
    rSquared: round(rSquared, 3),
    adjustedRSquared: round(adjustedRSquared, 3),
    f: round(f, 3),
    intercept: round(intercept, 4),
    coefficients,
    equation,
    vif,
    effect: round(rSquared, 3),
    effectLabel: 'R squared',
    warnings
  };
};

const TESTS = {
  chi_square: {
    key: 'chi_square',
    label: 'Chi-square test of independence',
    needs: { first: 'categorical', second: 'categorical' },
    hint: 'Use when both variables are categories, for example gender and school type.',
    run: (dataset, config) => chiSquareTest(dataset, config.first, config.second)
  },
  pearson: {
    key: 'pearson',
    label: 'Pearson correlation',
    needs: { first: 'numeric', second: 'numeric' },
    hint: 'Use when testing whether two measured scores move together.',
    run: (dataset, config) => pearsonCorrelation(dataset, config.first, config.second)
  },
  t_test: {
    key: 't_test',
    label: 'Independent-samples t-test',
    needs: { group: 'categorical', value: 'numeric' },
    hint: 'Use when comparing two groups, for example male and female respondents.',
    run: (dataset, config) => independentTTest(dataset, config.group, config.value)
  },
  anova: {
    key: 'anova',
    label: 'One-way ANOVA',
    needs: { group: 'categorical', value: 'numeric' },
    hint: 'Use when comparing three or more groups.',
    run: (dataset, config) => oneWayAnova(dataset, config.group, config.value)
  },
  regression: {
    key: 'regression',
    label: 'Simple linear regression',
    needs: { first: 'numeric', second: 'numeric' },
    hint: 'Use when testing whether one variable predicts another.',
    run: (dataset, config) => simpleRegression(dataset, config.first, config.second)
  },
  multiple_regression: {
    key: 'multiple_regression',
    label: 'Multiple linear regression',
    needs: { value: 'numeric', predictors: 'numeric' },
    hint: 'Use when testing whether several variables jointly explain an outcome.',
    run: (dataset, config) => multipleRegression(dataset, config.value, config.predictors)
  }
};

const isNumericKind = (variable) => variable && (variable.kind === 'likert' || variable.kind === 'numeric');

/**
 * Which tests a hypothesis could be tested with, given the variables available.
 * This is what the analysis page offers instead of asking the student to know
 * the statistics.
 */
const availableTests = (dataset) => Object.values(TESTS).map((test) => {
  const numeric = (dataset?.variables || []).filter(isNumericKind);
  const categorical = (dataset?.variables || []).filter((variable) => variable.kind === 'categorical');
  const compatible = test.key === 'chi_square'
    ? categorical.length >= 2
    : test.key === 'multiple_regression'
      ? numeric.length >= 3
      : test.key === 'pearson' || test.key === 'regression'
        ? numeric.length >= 2
        : categorical.length >= 1 && numeric.length >= 1;
  return { key: test.key, label: test.label, hint: test.hint, compatible };
});

const runHypothesisTest = (dataset, config = {}) => {
  const test = TESTS[config.test];
  if (!test) throw new Error(`Unknown test: ${config.test}`);
  const result = test.run(dataset, config);
  return {
    ...result,
    hypothesis: config.hypothesis || '',
    hypothesisIndex: config.hypothesisIndex ?? null,
    variables: {
      first: config.first || null,
      second: config.second || null,
      group: config.group || null,
      value: config.value || null,
      predictors: Array.isArray(config.predictors) ? config.predictors : []
    }
  };
};

/**
 * The full analysis report: descriptives by section, reliability, demographic
 * tables, and every configured hypothesis test.
 */
const buildAnalysisReport = (dataset, { hypothesisTests = [] } = {}) => {
  const sections = describeSections(dataset);
  const demographics = (dataset?.variables || [])
    .filter((variable) => variable.section === 'A' || (variable.kind === 'categorical' && variable.section === ''))
    .map((variable) => ({ ...describeVariable(dataset, variable.key), section: variable.section }));

  const results = [];
  (hypothesisTests || []).forEach((config) => {
    try {
      results.push(runHypothesisTest(dataset, config));
    } catch (error) {
      results.push({
        test: config.test || 'unknown',
        hypothesis: config.hypothesis || '',
        hypothesisIndex: config.hypothesisIndex ?? null,
        error: error.message,
        significant: null,
        decision: 'Not computable with the current data.'
      });
    }
  });

  const warnings = [];
  if (!(dataset?.rows || []).length) warnings.push('No responses have been collected yet.');
  const weakScales = sections.filter((section) => section.alpha && section.alpha.alpha < 0.7);
  weakScales.forEach((section) => {
    warnings.push(`Section ${section.section} reliability is ${section.alpha.alpha}, below the usual 0.70 threshold.`);
  });

  return {
    source: dataset?.source || 'questionnaire',
    n: (dataset?.rows || []).length,
    variableCount: (dataset?.variables || []).length,
    sections,
    demographics,
    variables: (dataset?.variables || []).map((variable) => describeVariable(dataset, variable.key)),
    hypothesisTests: results,
    availableTests: availableTests(dataset),
    warnings
  };
};

/**
 * A compact, factual block for the Chapter 4 prompt.
 *
 * Only real computed values are emitted. When a value is missing the line says
 * so, so the model cannot fill the gap with an invented figure.
 */
const formatAnalysisForPrompt = (report, { maxChars = 6000 } = {}) => {
  if (!report) return '';
  // A p-value is never exactly zero; reporting "< 0.001" keeps that honest.
  const asP = (value) => {
    if (value == null || !Number.isFinite(Number(value))) return 'p = n/a';
    return Number(value) < 0.001 ? 'p < 0.001' : `p = ${value}`;
  };
  const lines = [];
  lines.push('Computed analysis of the real responses (use these exact values in Chapter 4; do not invent different figures):');
  lines.push(`Total responses: ${report.n}`);

  if (!report.n) {
    lines.push('No responses are available yet. Do not invent any figures.');
    return lines.join('\n');
  }

  (report.demographics || []).forEach((demographic) => {
    if (!demographic?.table?.length) return;
    lines.push('', `Demographic: ${demographic.label}`);
    lines.push(demographic.table
      .map((row) => `${row.label} ${row.count} (${row.percent}%)`)
      .join('; '));
  });

  (report.sections || []).forEach((section) => {
    const heading = section.title || `Section ${section.section}`;
    lines.push('', `${heading}${section.researchQuestion ? ` (answers: ${section.researchQuestion})` : ''}:`);
    lines.push(
      `n=${section.n}, section mean ${section.mean ?? 'not computable'}, `
      + `standard deviation ${section.sd ?? 'not computable'}, `
      + `criterion mean ${section.criterion ?? 'not set'} -> ${section.decision || 'no decision'}`
    );
    if (section.alpha) {
      lines.push(`Cronbach's alpha ${section.alpha.alpha} (${section.alpha.interpretation}), ${section.alpha.meetsThreshold ? 'meets' : 'below'} the 0.70 threshold`);
    }
    section.items.forEach((item) => {
      lines.push(`- ${item.label}: mean ${item.mean ?? 'n/a'}, SD ${item.sd ?? 'n/a'}, ${item.decision || 'n/a'}`);
    });
  });

  if ((report.hypothesisTests || []).length) {
    lines.push('', 'Hypothesis tests (report the statistic, the degrees of freedom, the p-value, and the decision at 0.05):');
    report.hypothesisTests.forEach((result, index) => {
      const label = String(result.hypothesis || `Hypothesis ${index + 1}`).replace(/[\s.]+$/, '');
      if (result.error) {
        lines.push(`- ${label}: not computable (${result.error}). State that it could not be computed and do not invent a result.`);
        return;
      }
      const df = result.df == null ? 'n/a' : result.df;
      lines.push(
        `- ${label}: ${result.label}, statistic ${result.statistic}, df ${df}, ${asP(result.p)}, `
        + `${result.significant ? 'significant' : 'not significant'} at 0.05. ${result.decision}`
      );
      if (result.groups) {
        lines.push(`  groups: ${result.groups.map((group) => `${group.name} n=${group.n} mean=${group.mean} SD=${group.sd}`).join('; ')}`);
      }
      if (result.slope != null) {
        lines.push(`  regression: ${result.equation}, R squared ${result.rSquared}`);
      }
      if (result.coefficients) {
        lines.push(`  model: ${result.equation}, R squared ${result.rSquared}, adjusted R squared ${result.adjustedRSquared}`);
        result.coefficients.forEach((coefficient) => {
          lines.push(
            `  - ${coefficient.label}: B = ${coefficient.coefficient}, `
            + `beta = ${coefficient.standardized}, t = ${coefficient.t}, ${asP(coefficient.p)}`
          );
        });
      }
      if (result.postHoc) {
        lines.push(`  ${result.postHoc.method} post-hoc: ${result.postHoc.summary}`);
        result.postHoc.comparisons.forEach((comparison) => {
          lines.push(
            `  - ${comparison.first} vs ${comparison.second}: difference ${comparison.difference}, `
            + `q = ${comparison.q}, ${asP(comparison.p)}, ${comparison.significant ? 'significant' : 'not significant'}`
          );
        });
      }
      if (result.observed) {
        lines.push(`  observed: ${result.observed.rowLevels.join('/')} x ${result.observed.columnLevels.join('/')}`);
      }
      (result.warnings || []).forEach((warning) => lines.push(`  note: ${warning}`));
    });
  }

  (report.warnings || []).forEach((warning) => lines.push(`Note: ${warning}`));

  const block = lines.join('\n');
  if (block.length <= maxChars) return block;
  // Cut on a line boundary so a statistic is never half-written.
  const cut = block.slice(0, maxChars);
  const lastBreak = cut.lastIndexOf('\n');
  return (lastBreak > maxChars * 0.6 ? cut.slice(0, lastBreak) : cut).trim();
};

module.exports = {
  // distributions (exported for tests)
  logGamma,
  gammaP,
  betaI,
  chiSquarePValue,
  tPValue,
  fPValue,
  normalCdf,
  normalInv,
  studentizedRangeCdf,
  studentizedRangeCritical,
  tukeyPValue,
  // helpers
  mean,
  variance,
  standardDeviation,
  median,
  mode,
  numericValue,
  round,
  isLikertOptions,
  // dataset
  buildDatasetFromSurvey,
  buildDatasetFromTable,
  compositeScores,
  // analysis
  frequencyTable,
  describeVariable,
  cronbachAlpha,
  describeSections,
  chiSquareTest,
  pearsonCorrelation,
  independentTTest,
  oneWayAnova,
  simpleRegression,
  multipleRegression,
  availableTests,
  runHypothesisTest,
  buildAnalysisReport,
  formatAnalysisForPrompt,
  TESTS
};
