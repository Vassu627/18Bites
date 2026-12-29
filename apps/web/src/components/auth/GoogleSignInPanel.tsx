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
  const [loading, setLoading] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  async function completeLogin(res: AuthResponse) {
    loginWithToken(res.accessToken, res.user);
    const path = portal === "player" ? playerHomePath(res.user) : homeAfterPortalLogin(portal);
    router.push(path);
  }

  async function signInDemo() {
    setError("");
    setLoading(true);
    try {
      const res = await api<AuthResponse>("/auth/demo", {
        method: "POST",
        body: JSON.stringify({ portal }),
      });
      await completeLogin(res);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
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
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={async (cred) => {
              if (!cred.credential) return;
              setError("");
              setLoading(true);
              try {
                const res = await api<AuthResponse>("/auth/google", {
                  method: "POST",
                  body: JSON.stringify({ idToken: cred.credential, portal }),
                });
                await completeLogin(res);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setLoading(false);
              }
            }}
            onError={() => setError("Google sign-in was cancelled or failed")}
            theme="filled_black"
            size="large"
            shape="pill"
            text="continue_with"
          />
        </div>
      )}

      {demoEnabled && portal !== "admin" && (
        <button
          type="button"
          className="btn-bites-outline w-full py-3 text-sm"
          disabled={loading}
          onClick={signInDemo}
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

      {error && <p className="text-center text-sm text-brand-error">{error}</p>}
    </div>
  );
}