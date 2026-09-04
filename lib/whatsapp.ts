/** Utilitários de WhatsApp compartilhados entre o convite e o painel admin. */

/** Máscara simples de WhatsApp brasileiro: (62) 99999-9999. */
export function maskWhatsApp(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Link `wa.me` para o número informado. Se a pessoa já digitou o +55 (12 ou
 * 13 dígitos começando com 55), não duplica o código do país.
 */
export function whatsappLink(whatsapp: string): string {
  const digits = whatsapp.replace(/\D/g, "");
  const hasCountry = digits.startsWith("55") && digits.length >= 12;
  const full = hasCountry ? digits : "55" + digits;
  return "https://wa.me/" + full;
}
