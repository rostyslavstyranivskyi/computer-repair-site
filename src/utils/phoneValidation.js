// Приймає: 0XXXXXXXXX (10 цифр) або 380XXXXXXXXX (12 цифр)
export function validateUkrPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return /^(380\d{9}|0\d{9})$/.test(digits);
}
