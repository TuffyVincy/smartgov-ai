export function validateProfileUpdate(body) {
  const errors = [];
  if (body.fullName !== undefined && String(body.fullName).trim().length < 3) {
    errors.push({ field: 'fullName', message: 'Full name must be at least 3 characters.' });
  }
  if (body.phone !== undefined && !/^\d{10}$/.test(String(body.phone).trim())) {
    errors.push({ field: 'phone', message: 'Phone must be a 10-digit number.' });
  }
  if (
    body.profile?.annualIncome !== undefined &&
    body.profile.annualIncome !== null &&
    body.profile.annualIncome !== '' &&
    Number(body.profile.annualIncome) < 0
  ) {
    errors.push({ field: 'profile.annualIncome', message: 'Annual income cannot be negative.' });
  }
  return errors;
}

export function validatePasswordChange(body) {
  const errors = [];
  if (!body.currentPassword) {
    errors.push({ field: 'currentPassword', message: 'Current password is required.' });
  }
  if (!body.newPassword || String(body.newPassword).length < 8 || !/\d/.test(body.newPassword)) {
    errors.push({
      field: 'newPassword',
      message: 'New password must be at least 8 characters and include a number.',
    });
  }
  return errors;
}
