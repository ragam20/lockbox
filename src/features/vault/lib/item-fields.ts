import { useEffect, useState } from "react";
import { useGetVaultQuery } from "@/lib/auth";
import { useAppStore } from "@/lib/store";
import type { VaultItem } from "@/types/entity";
import {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  createHKDFBaseKey,
  decryptData,
  deriveVaultKey,
  encryptData,
  randomDataEncryptionKey,
  unwrapDataEncryptionKey,
  wrapDataEncryptionKey,
} from "@/lib/crypto/keys";

export type ItemFields = {
  password?: string;
  key?: string;
  url?: string;
  description?: string;
};
export type ItemType = VaultItem["itemType"];
export const typeLabels = {
  password: "Password",
  note: "Catatan",
  apiKey: "API key",
};

async function vaultKey(masterKey: Uint8Array, salt: string) {
  return deriveVaultKey(
    await createHKDFBaseKey(masterKey),
    base64ToArrayBuffer(salt),
  );
}

export async function encryptFields(
  fields: ItemFields,
  masterKey: Uint8Array,
  salt: string,
) {
  const key = await randomDataEncryptionKey();
  const wrapped = await wrapDataEncryptionKey(
    key,
    await vaultKey(masterKey, salt),
  );
  const encrypted = await encryptData(key, JSON.stringify(fields));
  return {
    ivCipherText: arrayBufferToBase64(encrypted.iv),
    ciphertext: arrayBufferToBase64(encrypted.ciphertext),
    ivProtectionKey: arrayBufferToBase64(wrapped.iv),
    protectionKey: arrayBufferToBase64(wrapped.wrappedKey),
  };
}

async function readFields(
  item: VaultItem,
  masterKey: Uint8Array,
  salt: string,
): Promise<ItemFields> {
  const key = await unwrapDataEncryptionKey(
    await vaultKey(masterKey, salt),
    base64ToArrayBuffer(item.ivProtectionKey),
    base64ToArrayBuffer(item.protectionKey),
  );
  const bytes = await decryptData(
    key,
    base64ToArrayBuffer(item.ivCiphertext),
    base64ToArrayBuffer(item.ciphertext),
  );
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function useItemFields(item?: VaultItem) {
  const masterKey = useAppStore((s) => s.appCrypto.masterKey);
  const config = useGetVaultQuery();
  const salt = config.data?.vaultKeySalt;
  const [result, setResult] = useState<{
    item: VaultItem;
    fields?: ItemFields;
  }>();
  useEffect(() => {
    if (!item || !masterKey || !salt) return;
    let active = true;
    readFields(item, masterKey, salt).then(
      (fields) => {
        if (active) setResult({ item, fields });
      },
      () => {
        if (active) setResult({ item });
      },
    );
    return () => {
      active = false;
    };
  }, [item, masterKey, salt]);
  const current = masterKey && result?.item === item ? result : undefined;
  return {
    fields: current?.fields,
    failed: config.isError || Boolean(current && !current.fields),
    masterKey,
    salt,
  };
}
