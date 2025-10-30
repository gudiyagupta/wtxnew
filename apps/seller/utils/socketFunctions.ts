import * as crypto from 'crypto';
import Cookies from 'js-cookie';

const algorithm = 'aes-256-cbc';
interface DecryptionResult {
  success: boolean;
  data: any;
}
interface EncryptionResult {
  success: boolean;
  encryptedData: string;
  iv: string;
}
function bytesToHex(bytes: Buffer): string {
  return bytes.toString('hex');
}
export function generateIV(): string {
  const ivBytes = crypto.randomBytes(16);
  const ivString = bytesToHex(ivBytes);
  return ivString;
}
export function ivHexToBuffer(ivHex: string): Buffer {
  return Buffer.from(ivHex, 'hex');
}
// Encryption Function for data encryption
export function encryptAES256CBC(data: any): EncryptionResult {
  const payAccountId: any = Cookies.get('payxAccountId');
  const iv: any = Cookies.get('iv');
  try {
    // Convert data to JSON string
    const jsonString = JSON.stringify(data);

    // Generate key from payAccountId using SHA-256 (matches Dart implementation)
    const keyBytes = crypto.createHash('sha256').update(payAccountId).digest();
    const ivbuffer: any = ivHexToBuffer(iv);

    // Create cipher with CBC mode
    const cipher = crypto.createCipheriv(algorithm, keyBytes, ivbuffer);

    // Encrypt the data (PKCS7 padding is automatic in Node.js)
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
export const decryptAES256CBC = async (body: string,iv:any) => {
  const payAccountId: any = Cookies.get('payxAccountId');
  // const iv: any = Cookies.get('iv');
  try {
    if (!payAccountId) {
      return null;
    }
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
  payXAccountId?:any,
  receipientId?: any,
  receipientName?: string,
  receipientType?:  string,
  paymentType?:  string,
  senderBy?:string,
  senderId?:any,
  sendamount?:any,
  recipientAmount?:any,
  platformFee?:any,
  recipientEmail?:string
) => {
  return {
    // ✅ Receiver details
    payXAccountId:payXAccountId,
    recipientEmail: recipientEmail?recipientEmail:"vani@yopmail.com",

    recipientId:
     receipientId,

    recipientName:
    receipientName,

    recipientType: receipientType,

    // ✅ Payment context
    paymentType:paymentType,
    senderBy: senderBy,
    senderId: senderId,

    // ✅ Amounts
    sendAmount:sendamount,

    recipientAmount:recipientAmount ,

    platformFee: platformFee || 0,
  };
};