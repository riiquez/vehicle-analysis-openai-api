/**
 * Remove formatação do CPF (remove pontos e traços)
 */
export function cleanCPF(cpf: string): string {
  return cpf.replace(/[^\d]/g, "");
}

/**
 * Formata CPF no padrão XXX.XXX.XXX-XX
 */
export function formatCPF(cpf: string): string {
  const cleaned = cleanCPF(cpf);
  
  if (cleaned.length <= 3) {
    return cleaned;
  } else if (cleaned.length <= 6) {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
  } else if (cleaned.length <= 9) {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
  } else {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9, 11)}`;
  }
}

/**
 * Valida se o CPF tem formato válido (11 dígitos)
 */
export function isValidCPF(cpf: string): boolean {
  const cleaned = cleanCPF(cpf);
  return cleaned.length === 11 && /^\d{11}$/.test(cleaned);
}
