import { useEffect, useRef, useState } from "react";
import { privateApi } from "@/lib/api-client";
import { authQueryKeys, useLogout } from "@/lib/auth";
import { hashArgon2id } from "@/lib/crypto/argon-config";
import { base64ToUint8Array } from "@/lib/crypto/keys";
import { getErrorMessage } from "@/lib/errors/messages";
import { queryClient } from "@/lib/react-query";
import { useAppStore } from "@/lib/store";
import type { ArgonConfig, User } from "@/types/entity";
import { ApiError, type ApiResponse } from "@/types/response";
import { prepareOpaqueMigration } from "./opaque-migration";

type LoginChallenge = {
  unlockId: string;
  loginResponse: string;
};

// Keep passwords, keys and one-use OPAQUE state out of the mutation cache.
export function useUnlock() {
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState("");
  const active = useRef<AbortController | null>(null);
  const { logout } = useLogout();
  const setCrypto = useAppStore((state) => state.appCrypto.setCrypto);

  useEffect(() => () => active.current?.abort(), []);

  const submit = async (password: string, user: User, config: ArgonConfig) => {
    if (active.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    active.current = controller;
    setPending(true);
    setError("");
    let sentMigrationFinish = false;

    try {
      if (user.authMethod !== "legacy" && user.authMethod !== "opaque") {
        setError("Metode autentikasi tidak dikenali.");
        return;
      }
      const { startOpaqueLogin, finishOpaqueLogin } =
        await import("@/lib/security/opaque");
      const { hash: masterKey } = await hashArgon2id(
        password,
        base64ToUint8Array(user.masterKeySalt),
        {
          time: config.iteration,
          mem: config.memory,
          parallelism: config.parallelism,
        },
      );
      signal.throwIfAborted();

      const migration =
        user.authMethod === "legacy"
          ? await prepareOpaqueMigration(
              password,
              masterKey,
              user.authVerifierSalt,
              signal,
            )
          : undefined;

      // Both flows prove the password once, against the existing or pending record.
      const { clientLoginState, unlockStartRequest } =
        await startOpaqueLogin(password);
      const challenge = await privateApi.post<ApiResponse<LoginChallenge>>(
        migration ? "/auth/migration/challenge" : "/auth/unlock/start",
        { ...migration, unlockStartRequest },
        { signal },
      );
      const { unlockId, loginResponse } = challenge.data.data;
      const finishLoginRequest = await finishOpaqueLogin({
        password,
        clientLoginState,
        loginResponse,
      });
      if (!finishLoginRequest) {
        setError(getErrorMessage("AUTH_INVALID_CREDENTIAL"));
        return;
      }

      sentMigrationFinish = !!migration;
      const { data } = await privateApi.post<ApiResponse<boolean>>(
        migration ? "/auth/migration/finish" : "/auth/unlock/finish",
        { unlockId, finishLoginRequest },
        { signal },
      );
      if (data.success !== true || data.data !== true) {
        throw new Error("Unlock was not confirmed");
      }

      signal.throwIfAborted();
      if (migration) {
        await queryClient.cancelQueries({ queryKey: authQueryKeys.user });
        signal.throwIfAborted();
        queryClient.setQueryData<User>(authQueryKeys.user, {
          ...user,
          authMethod: "opaque",
          authVerifierSalt: "",
        });
      }
      setCrypto({ masterKey, authVerifier: null });
      return "unlocked";
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "";
      if (!signal.aborted && code === "AUTH_REAUTH_REQUIRED") {
        // useLogout clears local state even if the old session cannot be revoked.
        await logout().catch(() => undefined);
        if (!signal.aborted) return "reauth";
        return;
      }
      if (code === "AUTH_MIGRATION_CONFLICT" || sentMigrationFinish) {
        // The server can commit even if navigation cancels the finish response.
        await queryClient.resetQueries({ queryKey: authQueryKeys.user });
      }
      if (signal.aborted) return;
      setError(
        code === "AUTH_SESSION_EXPIRED"
          ? "Sesi buka brankas kedaluwarsa. Silakan coba lagi."
          : getErrorMessage(code, "Gagal membuka brankas. Silakan coba lagi."),
      );
    } finally {
      active.current = null;
      if (!signal.aborted) setPending(false);
    }
  };

  return { submit, isPending, error };
}
