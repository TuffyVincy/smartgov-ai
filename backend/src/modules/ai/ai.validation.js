export function validateChatRequest(body) {
  const errors = [];
  if (!body.message || String(body.message).trim().length < 2) {
    errors.push({
      field: 'message',
      message: 'Message must be at least 2 characters.',
    });
  }
  if (body.message && String(body.message).length > 800) {
    errors.push({
      field: 'message',
      message: 'Message cannot exceed 800 characters.',
    });
  }
  return errors;
}
