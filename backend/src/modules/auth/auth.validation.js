const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

export function validateRegister(body) {
  const errors = [];
  if (!body.fullName || String(body.fullName).trim().length < 3) {
    errors.push({ field: 'fullName', message: 'Full name must be at least 3 characters.' });
  }
  if (!body.email || !EMAIL_REGEX.test(String(body.email).trim())) {
    errors.push({ field: 'email', message: 'Valid email address is required.' });
  }
  if (!body.phone || !PHONE_REGEX.test(String(body.phone).trim())) {
    errors.push({ field: 'phone', message: 'Valid 10-digit mobile number is required.' });
  }
  if (!body.password || String(body.password).length < 8 || !/\d/.test(body.password)) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters and include a number.',
    });
  }
  return errors;
}

export function validateLogin(body) {
  const errors = [];
  if (!body.email || !EMAIL_REGEX.test(String(body.email).trim())) {
    errors.push({ field: 'email', message: 'Valid email address is required.' });
  }
  if (!body.password || String(body.password).length < 1) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }
  return errors;
}

export function validateForgotPassword(body) {
  const errors = [];
  if (!body.email || !EMAIL_REGEX.test(String(body.email).trim())) {
    errors.push({ field: 'email', message: 'Valid email address is required.' });
  }
  return errors;
}
