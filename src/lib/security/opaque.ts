import * as opaque from "@serenity-kit/opaque";

// OPAQUE binds this identity to the record. It must match the server at login.
const OPAQUE_SERVER_ID = "lockbox";

/**
 * Go's JSON decoder expects standard Base64 for byte slices.
 * @param value An unpadded Base64URL message from the OPAQUE client.
 * @returns The same bytes in standard Base64 with the required padding.
 */
function base64UrlToBase64(value: string): string {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  return base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
}

/**
 * Converts an API message to the encoding the OPAQUE client expects.
 * @param value A standard Base64 message from the Go server.
 * @returns The same bytes in unpadded Base64URL.
 */
function base64ToBase64Url(value: string): string {
  return value.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/**
 * Starts registration once the OPAQUE WebAssembly module is ready.
 * @param password The user's password. Keep it on the client.
 * @returns Send registerRequest with the session. Keep clientRegistrationState
 * only in memory until this registration attempt finishes or is cancelled.
 */
export async function startOpaqueRegistration(password: string) {
  await opaque.ready;

  const { clientRegistrationState, registrationRequest } =
    opaque.client.startRegistration({ password });

  return {
    clientRegistrationState,
    registerRequest: base64UrlToBase64(registrationRequest),
  };
}

type FinishOpaqueRegistrationInput = {
  password: string;
  clientRegistrationState: string;
  registrationResponse: string;
};

/**
 * Creates the registration record from the server reply and matching client state.
 * @param input Values from the same registration attempt.
 * @param input.password The password passed to startOpaqueRegistration.
 * @param input.clientRegistrationState The temporary state returned by that call.
 * @param input.registrationResponse The Base64 registration or migration response.
 * @returns Only the Base64 registrationRecord for the API. The exportKey is
 * client-only and must never be included in the registration payload.
 */
export async function finishOpaqueRegistration(
  input: FinishOpaqueRegistrationInput,
) {
  await opaque.ready;

  const { registrationRecord } = opaque.client.finishRegistration({
    password: input.password,
    clientRegistrationState: input.clientRegistrationState,
    registrationResponse: base64ToBase64Url(input.registrationResponse),
    identifiers: { server: OPAQUE_SERVER_ID },
  });

  return { registrationRecord: base64UrlToBase64(registrationRecord) };
}

export async function startOpaqueLogin(password: string) {
  await opaque.ready;
  const { clientLoginState, startLoginRequest } = opaque.client.startLogin({
    password,
  });

  return {
    clientLoginState,
    unlockStartRequest: base64UrlToBase64(startLoginRequest),
  };
}

export async function finishOpaqueLogin(input: {
  password: string;
  clientLoginState: string;
  loginResponse: string;
}) {
  await opaque.ready;
  const result = opaque.client.finishLogin({
    password: input.password,
    clientLoginState: input.clientLoginState,
    loginResponse: base64ToBase64Url(input.loginResponse),
    identifiers: { server: OPAQUE_SERVER_ID },
  });

  // A failed login has no proof to send. OPAQUE keys stay on the client.
  return result ? base64UrlToBase64(result.finishLoginRequest) : undefined;
}
