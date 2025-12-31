import crypto from 'crypto';

export const generateA1 = (
  username: string,
  realm: string,
  password: string
) => {
  const data = `${username}:${realm}:${password}`;
  return crypto.createHash('md5').update(data).digest('hex');
};

export const generatePassword = (length = 8) => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +
    'abcdefghijklmnopqrstuvwxyz' +
    '0123456789' +
    '!@#$%^&*()-_=+[]{};,.<>?';

  let password = '';
  const charsLength = chars.length;

  // Crypto-secure random bytes
  const bytes = crypto.randomBytes(length);

  for (let i = 0; i < length; i++) {
    // Convert byte to index
    const index = bytes[i] % charsLength;
    password += chars[index];
  }

  return password;
};
