import * as crypto from 'crypto';
import Cookies from 'js-cookie';

const algorithm = 'aes-256-cbc';

interface EncryptionResult {
  success: boolean;
  encryptedData: string;
  iv: string;
}

function ivHexToBuffer(ivHex: string): Buffer {
  return Buffer.from(ivHex, 'hex');
}

export function generateIV(): string {
  const ivBytes = crypto.randomBytes(16);
  return ivBytes.toString('hex');
}

export function encryptAES256CBC(data: any): EncryptionResult {
  const payAccountId: any = Cookies.get('payxAccountId');
  const iv: any = Cookies.get('iv');
  try {
    const jsonString = JSON.stringify(data);
    const keyBytes = crypto.createHash('sha256').update(payAccountId).digest();
    const ivbuffer: any = ivHexToBuffer(iv);
    const cipher = crypto.createCipheriv(algorithm, keyBytes, ivbuffer);
    let encrypted = cipher.update(jsonString, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return {
      success: true,
      encryptedData: encrypted,
      iv: iv,
    };
  } catch (e) {
    console.error('Encryption Error:', e);
    return {
      success: false,
      encryptedData: '',
      iv: '',
    };
  }
}

export const decryptAES256CBC = async (body: string, iv: any) => {
  const payAccountId: any = Cookies.get('payxAccountId');
  try {
    if (!payAccountId) return null;
    const bufferKey = crypto.createHash('sha256').update(payAccountId).digest();
    const decipher = crypto.createDecipheriv(
      algorithm,
      bufferKey,
      Buffer.from(iv, 'hex')
    );
    let decrypted = decipher.update(body, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error: any) {
    console.error('Decryption failed:', error.message);
    return null;
  }
};

export const buildPayxExtraBody = (
  payXAccountId?: any,
  receipientId?: any,
  receipientName?: string,
  receipientType?: string,
  paymentType?: string,
  senderBy?: string,
  senderId?: any,
  sendamount?: any,
  recipientAmount?: any,
  platformFee?: any,
  recipientEmail?: string
) => {
  return {
    payXAccountId: payXAccountId,
    recipientEmail: recipientEmail ? recipientEmail : 'vani@yopmail.com',
    recipientId: receipientId,
    recipientName: receipientName,
    recipientType: receipientType,
    paymentType: paymentType,
    senderBy: senderBy,
    senderId: senderId,
    sendAmount: sendamount,
    recipientAmount: recipientAmount,
    platformFee: platformFee || 0,
  };
};
