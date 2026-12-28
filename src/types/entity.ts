import type { ISOStringFormat } from "date-fns";

export type BaseEntity = {
  id: number | string;
};

export type Entity<T> = T & BaseEntity;

export type User = Entity<{
  name: string;
  email: string;
  imgURL?: string | null;
  masterKeySalt: string;
  authMethod: "legacy" | "opaque";
  authVerifierSalt: string;

  createdAt?: ISOStringFormat | string;
  updatedAt?: ISOStringFormat | string;
}>;

export type Vault = Entity<{
  timeout: number;
  timeoutType: string;
  vaultKeySalt: string;

  createdAt?: ISOStringFormat | string;
  updatedAt?: ISOStringFormat | string;
}>;

export type ArgonConfig = Entity<{
  iteration: number;
  memory: number;
  parallelism: number;

  createdAt?: ISOStringFormat | string;
  updatedAt?: ISOStringFormat | string;
}>;

export type VaultItem = {
  id: string;
  iconURL?: string;
  title: string;
  itemType: "password" | "note" | "apiKey";
  favoriteAt?: string | null;
  ivCiphertext: string;
  ciphertext: string;
  ivProtectionKey: string;
  protectionKey: string;

  createdAt?: ISOStringFormat | string;
  updatedAt?: ISOStringFormat | string;
};

export const VAULT_ITEM_TYPE = ["note", "password", "apiKey"] as const;
