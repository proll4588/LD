/**
 * Генерирует читаемый инвайт-код для активации аккаунта
 * Формат: ABC-123 (3 буквы - 3 цифры)
 * Исключены похожие символы: I, O, 0, 1
 */
export function generateActivationCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Без I и O
  const numbers = '23456789'; // Без 0 и 1
  
  let code = '';
  
  // 3 буквы
  for (let i = 0; i < 3; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  
  code += '-';
  
  // 3 цифры
  for (let i = 0; i < 3; i++) {
    code += numbers.charAt(Math.floor(Math.random() * numbers.length));
  }
  
  return code;
}

/**
 * Вычисляет дату истечения токена (по умолчанию 30 дней)
 */
export function getActivationTokenExpiryDate(days: number = 30): Date {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + days);
  return expiryDate;
}

/**
 * Проверяет, истек ли токен
 */
export function isActivationTokenExpired(expiresAt: Date): boolean {
  return new Date() > expiresAt;
}

