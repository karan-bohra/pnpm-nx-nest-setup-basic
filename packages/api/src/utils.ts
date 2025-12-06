import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { CommonConfigService } from './app/config/common-config.service';

const commonConfigService = new CommonConfigService(process.env);

const ENCRYPTION_KEY = commonConfigService.secretEncryptionKey;
const ALGO = 'aes-256-gcm';
const IV_LENGTH = 12;

export function encryptAES256(text: string) {
  try {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGO, ENCRYPTION_KEY, iv);
    const encrypted = Buffer.concat([
      cipher.update(text, 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();

    return [
      iv.toString('base64'),
      encrypted.toString('base64'),
      authTag.toString('base64'),
    ].join(':');
  } catch (error) {
    console.error('Error during encryption:', error);
    throw new Error('Failed to encrypt the text');
  }
}

export function decryptAES256(text: string) {
  try {
    const [ivB64, encB64, tagB64] = text.split(':');
    const iv = Buffer.from(ivB64, 'base64');
    const encrypted = Buffer.from(encB64, 'base64');
    const authTag = Buffer.from(tagB64, 'base64');

    const decipher = createDecipheriv(ALGO, ENCRYPTION_KEY, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch (error) {
    console.error('Error during decryption:', error);
    throw new Error('Failed to decrypt the text');
  }
}
