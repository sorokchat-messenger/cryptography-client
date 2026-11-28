import type { IEncryption } from "@sorokchat-messenger/cryptography-abstractions";
import { bytesToHex, hexToBytes } from "../utils/index.js";

export type AesOptions = {
  iv: string;
};

const encoder = new TextEncoder();
const aad = encoder.encode("hsmkit.v1.message");

export class AesEncryption implements IEncryption<AesOptions> {
  private static readonly ALGORITHM: string = "AES-GCM";

  public async encrypt(
    plaintext: string,
    key: string,
    options: AesOptions,
  ): Promise<string> {
    const keyBytes = hexToBytes(key);
    const ivBytes = hexToBytes(options.iv);
    const encoder = new TextEncoder();
    const plainBytes = encoder.encode(plaintext);
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: AesEncryption.ALGORITHM },
      false,
      ["encrypt"],
    );
    const encryptedBuffer = await crypto.subtle.encrypt(
      { name: AesEncryption.ALGORITHM, iv: ivBytes, additionalData: aad, tagLength: 128 },
      cryptoKey,
      plainBytes,
    );
    return bytesToHex(encryptedBuffer);
  }

  public async decrypt(
    ciphertext: string,
    key: string,
    options: AesOptions,
  ): Promise<string> {
    const keyBytes = hexToBytes(key);
    const ivBytes = hexToBytes(options.iv);
    const cipherBytes = hexToBytes(ciphertext);
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: AesEncryption.ALGORITHM },
      false,
      ["decrypt"],
    );
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: AesEncryption.ALGORITHM, iv: ivBytes, additionalData: aad, tagLength: 128 },
      cryptoKey,
      cipherBytes,
    );
    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  }
}
