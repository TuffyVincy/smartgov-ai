export function validateRecommendationInput(body) {
  const errors = [];
  if (
    body.age !== undefined &&
    body.age !== null &&
    body.age !== '' &&
    (Number.isNaN(Number(body.age)) || Number(body.age) < 0 || Number(body.age) > 120)
  ) {
    errors.push({ field: 'age', message: 'Age must be between 0 and 120.' });
  }
  if (
    body.annualIncome !== undefined &&
    body.annualIncome !== null &&
    body.annualIncome !== '' &&
    (Number.isNaN(Number(body.annualIncome)) || Number(body.annualIncome) < 0)
  ) {
    errors.push({
      field: 'annualIncome',
      message: 'Annual income cannot be negative.',
    });
  }
  return errors;
}
