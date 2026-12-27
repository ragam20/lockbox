import { useRef, useState } from "react";
import { publicApi } from "@/lib/api-client";
import { generateRegistrationSalts } from "@/lib/crypto/keys";
import { getErrorMessage } from "@/lib/errors/messages";
import { ApiError, type ApiResponse } from "@/types/response";

type StartRegistrationInput = {
  session: string;
  registerRequest: string;
};

type StartRegistrationResponse = {
  registrationResponse: string;
};

type FinishRegistrationInput = {
  session: string;
  name: string;
  registrationRecord: string;
  masterKeySalt: string;
  vaultKeySalt: string;
};

type FinishRegistrationResponse = {
  id: string;
  email: string;
  name: string;
};

/** Only the blinded request and the verified email session go to the server. */
export const startRegistration = async (data: StartRegistrationInput) => {
  const resp = await publicApi.post<ApiResponse<StartRegistrationResponse>>(
    "/auth/register/start",
    data,
  );
  return resp.data.data;
};

/** The server uses the same session to recover the email and reserved user ID. */
export const finishRegistration = async (data: FinishRegistrationInput) => {
  const resp = await publicApi.post<ApiResponse<FinishRegistrationResponse>>(
    "/auth/register/finish",
    data,
  );
  return resp.data.data;
};

type RegistrationForm = {
  name: string;
  password: string;
};

type RegistrationState =
  | { status: "idle" | "pending" | "success" | "expired" }
  | { status: "error"; message: string };

/**
 * Keep the password and OPAQUE client state local to one submission so they
 * never enter the mutation cache. Each retry starts a fresh exchange.
 */
export const useRegister = (session: string) => {
  const [state, setState] = useState<RegistrationState>({ status: "idle" });
  const inFlight = useRef(false);

  const submit = async ({ name, password }: RegistrationForm) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setState({ status: "pending" });

    try {
      const { startOpaqueRegistration, finishOpaqueRegistration } =
        await import("@/lib/security/opaque");
      const { clientRegistrationState, registerRequest } =
        await startOpaqueRegistration(password);
      const { registrationResponse } = await startRegistration({
        session,
        registerRequest,
      });
      const { registrationRecord } = await finishOpaqueRegistration({
        password,
        clientRegistrationState,
        registrationResponse,
      });

      await finishRegistration({
        session,
        name,
        registrationRecord,
        ...generateRegistrationSalts(),
      });
      setState({ status: "success" });
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.code === "AUTH_SESSION_EXPIRED" ||
          err.code === "AUTH_SESSION_REQUIRED")
      ) {
        setState({ status: "expired" });
        return;
      }

      setState({
        status: "error",
        message:
          err instanceof ApiError
            ? getErrorMessage(err.code)
            : "Pendaftaran gagal. Silakan coba lagi.",
      });
    } finally {
      inFlight.current = false;
    }
  };

  return { ...state, submit };
};
