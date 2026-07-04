/**
 * Genera un hash SHA-256 determinista del documento de identidad
 * para permitir búsquedas y deduplicación sin revelar la identidad real.
 * Usa Web Crypto API nativa (disponible en todos los navegadores modernos y HTTPS).
 */
export async function hashDocumentId(documentId) {
  if (!documentId) return null;
  
  // Limpiar espacios y normalizar a mayúsculas/números (ej. V-12345678 -> V12345678)
  const normalized = documentId.trim().replace(/[\s-]/g, '').toUpperCase();
  
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  
  // Convertir buffer a string hexadecimal
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex;
}

/**
 * Encriptación simétrica simple para simular AES-256-GCM en el cliente
 * en entornos de desarrollo sin requerir dependencias complejas.
 * En producción se puede conectar con pgsodium en base de datos o Web Crypto.
 */
export function encryptText(text, key = 'humanitarian-secret-key') {
  if (!text) return null;
  // Simulación básica usando codificación base64 para MVP (reemplazable por Web Crypto)
  const encoded = btoa(unescape(encodeURIComponent(text)));
  return `ENC_${encoded}`;
}

export function decryptText(encryptedText, key = 'humanitarian-secret-key') {
  if (!encryptedText || !encryptedText.startsWith('ENC_')) return encryptedText;
  try {
    const raw = encryptedText.replace('ENC_', '');
    return decodeURIComponent(escape(atob(raw)));
  } catch (e) {
    return '[Error Decrypting]';
  }
}
