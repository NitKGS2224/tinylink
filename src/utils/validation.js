// Validate URL format
function validateUrl(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch (error) {
    return false;
  }
}

// Validate code format [A-Za-z0-9]{6,8}
function validateCode(code) {
  const codeRegex = /^[A-Za-z0-9]{6,8}$/;
  return codeRegex.test(code);
}

module.exports = {
  validateUrl,
  validateCode
};