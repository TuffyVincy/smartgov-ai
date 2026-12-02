import { VERIFIED_SCHEMES_KB } from '../ai/knowledgeBase.js';

export const CRITERIA_WEIGHTS = {
  income: 30,
  age: 20,
  studentStatus: 20,
  occupation: 15,
  location: 10,
  demographic: 5,
};

const AGE_RANGE_BOUNDS = {
  'under-18': [0, 17],
  '18-25': [18, 25],
  '26-40': [26, 40],
  '41-59': [41, 59],
  '60+': [60, 120],
};

const INCOME_RANGE_BOUNDS = {
  'under-1.5L': [0, 150000],
  '1.5L-3L': [150001, 300000],
  '3L-6L': [300001, 600000],
  'above-6L': [600001, 99999999],
};

function normalizeCitizenProfile(input = {}) {
  let ageBounds = null;
  if (input.age !== undefined && input.age !== null && input.age !== '') {
    const numAge = Number(input.age);
    if (!Number.isNaN(numAge)) ageBounds = [numAge, numAge];
  } else if (input.ageRange && AGE_RANGE_BOUNDS[input.ageRange]) {
    ageBounds = AGE_RANGE_BOUNDS[input.ageRange];
  }

  let incomeBounds = null;
  if (
    input.annualIncome !== undefined &&
    input.annualIncome !== null &&
    input.annualIncome !== ''
  ) {
    const numInc = Number(input.annualIncome);
    if (!Number.isNaN(numInc)) incomeBounds = [numInc, numInc];
  } else if (input.incomeRange && INCOME_RANGE_BOUNDS[input.incomeRange]) {
    incomeBounds = INCOME_RANGE_BOUNDS[input.incomeRange];
  }

  const occupation = input.occupation
    ? String(input.occupation).trim().toLowerCase()
    : null;

  let isStudent = null;
  if (typeof input.isStudent === 'boolean') {
    isStudent = input.isStudent;
  } else if (input.isStudent === 'yes' || input.isStudent === 'true') {
    isStudent = true;
  } else if (input.isStudent === 'no' || input.isStudent === 'false') {
    isStudent = false;
  } else if (occupation === 'student') {
    isStudent = true;
  }

  const location = input.location
    ? String(input.location).trim().toLowerCase()
    : null;
  const category = input.category
    ? String(input.category).trim().toLowerCase()
    : null;
  const gender = input.gender
    ? String(input.gender).trim().toLowerCase()
    : null;

  return {
    ageBounds,
    incomeBounds,
    occupation,
    isStudent,
    location,
    category,
    gender,
  };
}

/**
 * Evaluates one scheme against normalized citizen inputs using weighted rules.
 */
export function evaluateScheme(scheme, citizen) {
  const { rules } = scheme;
  let applicableWeight = 0;
  let evaluatedWeight = 0;
  let matchedWeight = 0;

  const matchedReasons = [];
  const missingAttributes = [];
  let disqualifiedReason = null;

  // 1. Income Rule (Weight 30)
  if (rules.maxIncome !== undefined && rules.maxIncome !== null) {
    applicableWeight += CRITERIA_WEIGHTS.income;
    if (citizen.incomeBounds) {
      evaluatedWeight += CRITERIA_WEIGHTS.income;
      if (citizen.incomeBounds[0] <= rules.maxIncome) {
        matchedWeight += CRITERIA_WEIGHTS.income;
        matchedReasons.push(
          `Reported income fits within the Rs. ${rules.maxIncome.toLocaleString('en-IN')} ceiling`
        );
      } else {
        disqualifiedReason = `Income exceeds maximum ceiling of Rs. ${rules.maxIncome.toLocaleString('en-IN')}`;
      }
    } else {
      missingAttributes.push('Annual Household Income');
    }
  }

  // 2. Age Rule (Weight 20)
  if (rules.minAge !== undefined || rules.maxAge !== undefined) {
    applicableWeight += CRITERIA_WEIGHTS.age;
    const minAge = rules.minAge ?? 0;
    const maxAge = rules.maxAge ?? 120;
    if (citizen.ageBounds) {
      evaluatedWeight += CRITERIA_WEIGHTS.age;
      const overlaps =
        citizen.ageBounds[1] >= minAge && citizen.ageBounds[0] <= maxAge;
      if (overlaps) {
        matchedWeight += CRITERIA_WEIGHTS.age;
        matchedReasons.push(`Age falls within eligible bracket (${minAge}–${maxAge} years)`);
      } else {
        disqualifiedReason =
          disqualifiedReason || `Outside eligible age range (${minAge}–${maxAge} years)`;
      }
    } else {
      missingAttributes.push('Age / Age Range');
    }
  }

  // 3. Student Status Rule (Weight 20 — applicable when scheme targets students)
  if (rules.requiresStudent) {
    applicableWeight += CRITERIA_WEIGHTS.studentStatus;
    if (citizen.isStudent !== null) {
      evaluatedWeight += CRITERIA_WEIGHTS.studentStatus;
      if (citizen.isStudent === true) {
        matchedWeight += CRITERIA_WEIGHTS.studentStatus;
        matchedReasons.push('Confirmed current student status');
      } else {
        disqualifiedReason =
          disqualifiedReason || 'Scheme is restricted to enrolled students';
      }
    } else {
      missingAttributes.push('Student Enrollment Status');
    }
  }

  // 4. Occupation Rule (Weight 15)
  applicableWeight += CRITERIA_WEIGHTS.occupation;
  if (rules.occupations.includes('all')) {
    if (citizen.occupation) {
      evaluatedWeight += CRITERIA_WEIGHTS.occupation;
      matchedWeight += CRITERIA_WEIGHTS.occupation;
      matchedReasons.push('Open to your occupation category');
    } else {
      missingAttributes.push('Occupation');
    }
  } else if (citizen.occupation) {
    evaluatedWeight += CRITERIA_WEIGHTS.occupation;
    const matchesOcc = rules.occupations.some((occ) =>
      citizen.occupation.includes(occ)
    );
    if (matchesOcc) {
      matchedWeight += CRITERIA_WEIGHTS.occupation;
      matchedReasons.push(`Matches targeted occupation (${citizen.occupation})`);
    } else {
      disqualifiedReason =
        disqualifiedReason ||
        `Restricted to: ${rules.occupations.join(', ')}`;
    }
  } else {
    missingAttributes.push('Occupation');
  }

  // 5. Location Rule (Weight 10)
  applicableWeight += CRITERIA_WEIGHTS.location;
  if (rules.targetLocations.includes('all')) {
    if (citizen.location) {
      evaluatedWeight += CRITERIA_WEIGHTS.location;
      matchedWeight += CRITERIA_WEIGHTS.location;
      matchedReasons.push(`Available in ${citizen.location} areas`);
    } else {
      missingAttributes.push('Location (Urban / Rural)');
    }
  } else if (citizen.location) {
    evaluatedWeight += CRITERIA_WEIGHTS.location;
    const matchesLoc = rules.targetLocations.some((loc) =>
      citizen.location.includes(loc)
    );
    if (matchesLoc) {
      matchedWeight += CRITERIA_WEIGHTS.location;
      matchedReasons.push(`Matches ${citizen.location} regional focus`);
    } else {
      disqualifiedReason =
        disqualifiedReason ||
        `Targeted for ${rules.targetLocations.join('/')} areas`;
    }
  } else {
    missingAttributes.push('Location (Urban / Rural)');
  }

  // 6. Gender / Social Category Rule (Weight 5)
  const genderRestricted = !rules.genders.includes('all');
  const categoryRestricted = !rules.categories.includes('all');
  if (genderRestricted || categoryRestricted) {
    applicableWeight += CRITERIA_WEIGHTS.demographic;
    const hasInput = Boolean(
      (genderRestricted && citizen.gender) ||
        (categoryRestricted && citizen.category)
    );

    if (hasInput) {
      evaluatedWeight += CRITERIA_WEIGHTS.demographic;
      const genderOk =
        !genderRestricted ||
        (citizen.gender && rules.genders.includes(citizen.gender));
      const catOk =
        !categoryRestricted ||
        (citizen.category && rules.categories.includes(citizen.category));

      if (genderOk && catOk) {
        matchedWeight += CRITERIA_WEIGHTS.demographic;
        matchedReasons.push('Matches demographic/category criteria');
      } else {
        disqualifiedReason =
          disqualifiedReason || 'Does not meet scheme gender/category criteria';
      }
    } else {
      if (genderRestricted) missingAttributes.push('Gender');
      if (categoryRestricted) missingAttributes.push('Social Category');
    }
  }

  const matchScore =
    disqualifiedReason || applicableWeight === 0
      ? 0
      : Math.round((matchedWeight / applicableWeight) * 100);

  const confidence =
    applicableWeight === 0
      ? 100
      : Math.round((evaluatedWeight / applicableWeight) * 100);

  const matchLabel = disqualifiedReason
    ? 'Not Eligible'
    : matchScore >= 75 && confidence >= 70
      ? 'Strong Potential Match'
      : matchScore >= 40
        ? 'Potential Match'
        : 'Needs More Info';

  return {
    schemeId: scheme.id,
    title: scheme.title,
    category: scheme.category,
    ministry: scheme.ministry,
    benefit: scheme.benefit,
    summary: scheme.summary,
    url: scheme.url,
    requiredDocuments: scheme.requiredDocuments,
    eligible: !disqualifiedReason,
    disqualifiedReason,
    matchScore,
    confidence,
    matchLabel,
    matchedReasons,
    missingAttributes,
  };
}

/**
 * Recommends and ranks potentially relevant schemes for a citizen profile.
 */
export function recommendSchemes(rawInput = {}) {
  const citizen = normalizeCitizenProfile(rawInput);
  const evaluations = VERIFIED_SCHEMES_KB.map((scheme) =>
    evaluateScheme(scheme, citizen)
  );

  const recommendations = evaluations
    .filter((item) => item.eligible)
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      if (b.confidence !== a.confidence) return b.confidence - a.confidence;
      return b.matchedReasons.length - a.matchedReasons.length;
    });

  const excluded = evaluations.filter((item) => !item.eligible);

  return {
    totalEvaluated: evaluations.length,
    recommendedCount: recommendations.length,
    disclaimer:
      'These recommendations indicate potential eligibility based on your inputs and are not a guarantee of approval. Final sanction depends on official document verification.',
    recommendations,
    excluded,
  };
}
