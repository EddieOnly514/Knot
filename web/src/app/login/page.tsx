"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowRight, Loader2, Mail, Chrome, Lock } from "lucide-react";

function LoginForm() {
  const {
    signInWithGoogle,
    signInWithEmailPassword,
    resendEmailConfirmation,
    devSignIn,
  } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [emailNotConfirmed, setEmailNotConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setError(new URLSearchParams(window.location.search).get("error"));
  }, []);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const redirectTo = nextUrl
      ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`
      : undefined;
    const { error } = await signInWithGoogle(redirectTo);
    if (error) {
      toast.error("Failed to sign in with Google");
      setIsLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setEmailNotConfirmed(false);
    setFormError(null);
    const { error } = await signInWithEmailPassword(email, password);
    if (error) {
      const msg = (error as { message?: string }).message ?? "Failed to sign in";
      const isUnconfirmed =
        /email not confirmed|confirm your email/i.test(msg);
      if (isUnconfirmed) {
        setEmailNotConfirmed(true);
        setFormError("Please verify your email before signing in.");
      } else {
        setFormError(msg);
      }
      setIsLoading(false);
      return;
    }

    // Middleware will redirect new users (no first_name) to /onboarding
    router.push(nextUrl ?? "/home");
    setIsLoading(false);
  };

  const handleResendVerification = async () => {
    if (!email) return;
    setResendLoading(true);
    const { error } = await resendEmailConfirmation(email);
    if (error) {
      toast.error(error.message ?? "Failed to resend email");
    } else {
      toast.success("Verification email sent. Check your inbox.");
      setEmailNotConfirmed(false);
    }
    setResendLoading(false);
  };

  const fillAccount = (email: string, hint: string) => {
    setEmail(email);
    setPassword("KnotTest2026!");
    toast.success(hint);
  };

  const seedTestAccounts = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch("/api/seed-matches", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? `Seed failed (${res.status})`);
        return;
      }
      fillAccount("casey@knot-test.dev", "Test data created. Casey account filled — accept requests to grow your group.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create test accounts");
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <Card className="border-slate-200 bg-white/90 shadow-xl backdrop-blur rounded-3xl">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-slate-900 text-xl">Welcome back</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-2">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-sm text-center">
            Authentication failed. Please try again.
          </div>
        )}

        {emailNotConfirmed && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm text-center space-y-2">
            <p>Your email isn&apos;t verified yet. Check your inbox for the verification link, or resend it below.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full border-amber-300 text-amber-800 hover:bg-amber-100"
              onClick={handleResendVerification}
              disabled={resendLoading}
            >
              {resendLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Resend verification email"}
            </Button>
          </div>
        )}

        <form onSubmit={handleEmailSignIn} className="space-y-6">
          <div className="space-y-5">
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <Input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFormError(null); }}
                className="h-12 w-full rounded-full bg-white border-slate-200 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 md:text-sm"
                disabled={isLoading}
              />
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <Input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setFormError(null); }}
                className="h-12 w-full rounded-full bg-white border-slate-200 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 md:text-sm"
                disabled={isLoading}
              />
            </div>
          </div>

          {formError ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className="w-full h-12 rounded-full bg-[#0052FF] hover:bg-[#0042CC] text-white text-sm font-semibold shadow-[0_14px_30px_rgba(0,82,255,0.28)]"
            disabled={isLoading || !email || !password}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : null}
            Sign in
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="relative">
          <Separator className="bg-slate-100" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400 text-xs px-2">
            or
          </span>
        </div>

        <Button
          variant="outline"
          size="lg"
          className="w-full h-12 rounded-full bg-white hover:bg-slate-50 text-slate-900 border-slate-200 text-sm"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Chrome className="w-5 h-5 mr-2" />
          )}
          Sign in with Google
        </Button>

        <p className="text-center text-slate-400 text-[11px]">
          By continuing, you agree to Knot&apos;s Terms of Service and Privacy
          Policy.
        </p>

        <p className="text-center text-xs text-slate-500">
          New to Knot?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#0052FF] hover:underline"
          >
            Sign up
          </Link>
          {" · "}
          <Link
            href="/waitlist"
            className="font-semibold text-[#0052FF] hover:underline"
          >
            Join waitlist
          </Link>
        </p>

        {process.env.NODE_ENV === "development" && (
          <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-amber-800 text-xs font-medium">
              Dev: Test accounts for group chat
            </p>
            <button
              type="button"
              onClick={seedTestAccounts}
              disabled={isSeeding}
              className="w-full py-2 px-4 rounded-lg bg-amber-200 border border-amber-400 text-amber-900 text-xs font-medium hover:bg-amber-300 transition-colors disabled:opacity-60"
            >
              {isSeeding ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin inline mr-2" />
                  Creating test accounts…
                </>
              ) : (
                "1. Seed test data"
              )}
            </button>
            <button
              type="button"
              onClick={() => fillAccount("casey@knot-test.dev", "Casey: accept 5 requests to grow group 1→6")}
              className="w-full py-2 px-4 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-medium hover:bg-amber-200 transition-colors"
            >
              2. Casey — accept flow (1→6 group)
            </button>
            <button
              type="button"
              onClick={() => fillAccount("david@knot-test.dev", "David: existing 3-person group chat")}
              className="w-full py-2 px-4 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-medium hover:bg-amber-200 transition-colors"
            >
              3. David — existing group chat
            </button>
            <button
              type="button"
              onClick={() => fillAccount("maya@knot-test.dev", "Maya: leave group test — group survives for others")}
              className="w-full py-2 px-4 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-medium hover:bg-amber-200 transition-colors"
            >
              4. Maya — host leaves group
            </button>
            <button
              type="button"
              onClick={() => fillAccount("sarah@knot-test.dev", "Sarah: browse matches and send requests")}
              className="w-full py-2 px-4 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-medium hover:bg-amber-200 transition-colors"
            >
              5. Sarah — match discovery
            </button>
            <p className="text-amber-700 text-[11px]">
              Password: KnotTest2026! — Click Seed first, then pick an account and Sign in.
            </p>
            <button
              type="button"
              onClick={() => {
                devSignIn();
                router.push(nextUrl ?? "/home");
              }}
              className="w-full py-2 px-4 rounded-lg border border-amber-300 text-amber-800 text-xs hover:bg-amber-100 transition-colors"
            >
              Dev: Mock login (no Supabase)
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div
      className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-6"
      style={{
        paddingLeft: "max(1rem, env(safe-area-inset-left))",
        paddingRight: "max(1rem, env(safe-area-inset-right))",
      }}
    >
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-indigo-600">
            Knot
          </h1>
          <p className="text-sm text-slate-500">
            Welcome back. Sign in to keep splitting rides.
          </p>
        </div>

        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
