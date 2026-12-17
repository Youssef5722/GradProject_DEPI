
export function validateRequired(value) {
  return value?.trim() ? '' : 'This field is required.';
}

export function validateEmail(value) {
  if (!value?.trim()) return '';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(value)
    ? ''
    : 'Please enter a valid email address.';
}

export function validateUrl(value) {
  if (!value?.trim()) return '';

  try {
    const url = new URL(value);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return 'URL must start with http:// or https://.';
    }

    return '';
  } catch {
    return 'Please enter a valid URL.';
  }
}
