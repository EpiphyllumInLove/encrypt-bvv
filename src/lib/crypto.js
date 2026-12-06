/**
 * encrypt-bvv · 密文模块
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 *
 * 以 Worker 环境变量 ENCRYPTION_SECRET 为种子，使用 AES-256-GCM
 * 为每个 BV 号派生独立密钥：密钥 = HMAC-SHA256(secret, "妖精BVV:v1:" + bvid)。
 * 因此同一条密钥只对一个 BV 号有效，换一个 BV 号即无法解开。
 */

import { base64UrlDecode, base64UrlEncode } from './http.js';

const PREFIX = 'BVV1';
const IV_BYTES = 12;
/**
 * ⚠️ 密钥派生盐值，属于「密文格式」的一部分，**永远不要修改**。
 * 一旦改动，所有已加密的旧密文都将无法解密。
 * 品牌改名不影响这里，它只是格式常量，不是展示文案。
 */
const INFO = '妖精BVV:v1:';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export class CipherError extends Error {
  constructor(message, code = 'CIPHER_ERROR') {
    super(message);
    this.name = 'CipherError';
    this.code = code;
  }
}

function requireSecret(secret) {
  const value = String(secret ?? '');
  if (value.length < 16) {
    throw new CipherError('ENCRYPTION_SECRET 未配置或长度不足（至少 16 个字符）。', 'NO_SECRET');
  }
  return value;
}

async function deriveKey(secret, bvid) {
  if (!globalThis.crypto?.subtle) {
    throw new CipherError('当前运行环境不支持 WebCrypto。', 'NO_CRYPTO');
  }
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(requireSecret(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const digest = await crypto.subtle.sign('HMAC', baseKey, encoder.encode(INFO + bvid));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

/** 生成密文：BVV1.<base64url(iv||ciphertext)> */
export async function encrypt(plaintext, bvid, secret) {
  const key = await deriveKey(secret, bvid);
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(bvid) },
      key,
      encoder.encode(String(plaintext ?? '')),
    ),
  );
  const combined = new Uint8Array(iv.length + sealed.length);
  combined.set(iv, 0);
  combined.set(sealed, iv.length);
  return `${PREFIX}.${base64UrlEncode(combined)}`;
}

/** 解密密文；失败时抛出 CipherError。 */
export async function decrypt(ciphertext, bvid, secret) {
  const text = String(ciphertext ?? '');
  if (!text.startsWith(PREFIX + '.')) {
    throw new CipherError('密文格式不正确。', 'BAD_FORMAT');
  }
  const key = await deriveKey(secret, bvid);
  let bytes;
  try {
    bytes = base64UrlDecode(text.slice(PREFIX.length + 1));
  } catch {
    throw new CipherError('密文不是合法的 Base64URL 数据。', 'BAD_FORMAT');
  }
  if (bytes.length <= IV_BYTES) {
    throw new CipherError('密文长度不足。', 'BAD_FORMAT');
  }
  const iv = bytes.subarray(0, IV_BYTES);
  const sealed = bytes.subarray(IV_BYTES);
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(bvid) },
      key,
      sealed,
    );
    return decoder.decode(plain);
  } catch {
    throw new CipherError('密文解密失败：密钥不匹配或数据被篡改。', 'DECRYPT_FAILED');
  }
}

/** 生成指定长度的随机密钥字符串。 */
export function randomSecret(bytes = 32) {
  return base64UrlEncode(crypto.getRandomValues(new Uint8Array(bytes)));
}
