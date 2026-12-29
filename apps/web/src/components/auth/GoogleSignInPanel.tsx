"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { homeAfterPortalLogin, type AuthPortal } from "@/lib/auth-portal";
import { playerHomePath } from "@/lib/player-onboarding";

const demoEnabled = process.env.NEXT_PUBLIC_DEMO_AUTH === "true";

type AuthResponse = {
  accessToken: string;
  user: {
    id: string;
    phone?: string | null;
    email?: string | null;
    name?: string | null;
    roles: string[];
    vendorId?: string | null;
  };
};

export function GoogleSignInPanel({
  portal,
  title,
  subtitle,
  showHeadings = true,
}: {
  portal: AuthPortal;
  title?: string;
  subtitle?: string;
  showHeadings?: boolean;
}) {
  const router = useRouter();
  const { loginWithToken } = useAuth();
  const [error, setError] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  function finishLogin(res: AuthResponse) {
    if (!res.accessToken || !res.user?.id) {
      throw new Error("Invalid response from server — missing session token");
    }
    loginWithToken(res.accessToken, res.user);
    const path = portal === "player" ? playerHomePath(res.user) : homeAfterPortalLogin(portal);
    setStatus("Success! Opening your dashboard…");
    router.replace(path);
    router.refresh();
  }

  async function exchangeGoogleToken(idToken: string) {
    setError("");
    setStatus("Verifying with 18Bites…");
    setLoading(true);
    try {
      const res = await api<AuthResponse>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ idToken, portal }),
      });
      finishLogin(res);
    } catch (e) {
      setStatus(null);
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function signInDemo() {
    setError("");
    setStatus("Starting demo session…");
    setLoading(true);
    try {
      const res = await api<AuthResponse>("/auth/demo", {
        method: "POST",
        body: JSON.stringify({ portal }),
      });
      finishLogin(res);
    } catch (e) {
      setStatus(null);
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative space-y-5">
      {loading && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-brand-midnight/80 backdrop-blur-sm"
          aria-live="polite"
        >
          <p className="px-4 text-center text-sm font-medium text-brand-mint">
            {status || "Signing you in…"}
          </p>
        </div>
      )}

      {showHeadings && title && (
        <>
          <h1 className="text-center text-2xl font-bold tracking-tight text-brand-main">{title}</h1>
          {subtitle && <p className="text-center text-sm text-brand-muted">{subtitle}</p>}
        </>
      )}

      {!clientId ? (
        <p className="rounded-xl border border-brand-coral/40 bg-brand-coral/10 px-3 py-2 text-center text-sm text-brand-coral">
          Set <code className="text-xs">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in{" "}
          <code className="text-xs">.env</code> (see docs/GOOGLE_AUTH.md).
          {demoEnabled && " You can use Try demo below."}
        </p>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div className={loading ? "pointer-events-none opacity-50" : ""}>
            <GoogleLogin
              onSuccess={(cred) => {
                if (!cred.credential) {
                  setError("Google did not return a sign-in token. Try again or use demo mode.");
                  return;
                }
                void exchangeGoogleToken(cred.credential);
              }}
              onError={() => {
                setError(
                  "Google sign-in failed. Add http://localhost:3000 (and 3001 if needed) under Authorized JavaScript origins in Google Cloud Console."
                );
              }}
              theme="filled_black"
              size="large"
              shape="pill"
              text="continue_with"
              useOneTap={false}
            />
          </div>
        </div>
      )}

      {demoEnabled && portal !== "admin" && (
        <button
          type="button"
          className="btn-bites-outline w-full py-3 text-sm"
          disabled={loading}
          onClick={() => void signInDemo()}
        >
          Try demo {portal} (no Google)
        </button>
      )}

      {portal === "admin" && (
        <p className="text-center text-xs text-brand-muted">
          Admin sign-in is only for the owner email in the database (see seed /{" "}
          <code className="text-brand-mint">ADMIN_EMAIL</code>).
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-brand-error/30 bg-brand-error/10 px-3 py-2 text-center text-sm text-brand-error">
          {error}
        </p>
      )}
    </div>
  );
}