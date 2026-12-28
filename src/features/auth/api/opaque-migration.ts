import { privateApi } from "@/lib/api-client";
import {
  base64ToArrayBuffer,
  createHKDFBaseKey,
  deriveAuthKey,
  generateAuthVerifier,
} from "@/lib/crypto/keys";
import type { ApiResponse } from "@/types/response";

type MigrationStartResponse = {
  migrationId: string;
  registrationResponse: string;
};

// Enroll the existing password without generating new vault or master key salts.
export async function prepareOpaqueMigration(
  password: string,
  masterKey: Uint8Array,
  authVerifierSalt: string,
  signal: AbortSignal,
) {
  const { startOpaqueRegistration, finishOpaqueRegistration } =
    await import("@/lib/security/opaque");
  const authKey = await deriveAuthKey(
    await createHKDFBaseKey(masterKey),
    base64ToArrayBuffer(authVerifierSalt),
  );
  const authVerifier = await generateAuthVerifier(authKey);
  const { clientRegistrationState, registerRequest } =
    await startOpaqueRegistration(password);
  const { data } = await privateApi.post<ApiResponse<MigrationStartResponse>>(
    "/auth/migration/start",
    { authVerifier, registerRequest },
    { signal },
  );
  const { migrationId, registrationResponse } = data.data;
  const { registrationRecord } = await finishOpaqueRegistration({
    password,
    clientRegistrationState,
    registrationResponse,
  });

  return { migrationId, registrationRecord };
}
