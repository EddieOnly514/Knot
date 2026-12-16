"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowRight, Loader2, Mail, Chrome, Lock, MailCheck } from "lucide-react";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function SignupForm() {
  const {
    signInWithGoogle,
    signUpWithEmailPassword,
    resendEmailConfirmation,
    devSignIn,
  } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const error = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [step, setStep] = useState<"email" | "password">("email");
  const [resendLoading, setResendLoading] = useState(false);
  const [needsEmailConfirmation] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    // Pass the next URL through Google OAuth so user lands on the right page
    const redirectTo = nextUrl
      ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`
      : undefined;
    const { error } = await signInWithGoogle(redirectTo);
    if (error) {
      toast.error("Failed to sign in with Google");
      setIsLoading(false);
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setFormError(null);
    if (!isValidEmail(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    setStep("password");
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setFormError(null);
    if (!isValidEmail(email)) {
      setStep("email");
      setFormError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    // Pass the next URL through the email confirmation redirect
    const emailRedirectNext = nextUrl ? `/onboarding?next=${encodeURIComponent(nextUrl)}` : "/onboarding";
    const { error: signUpError } = await signUpWithEmailPassword(email, password, emailRedirectNext);
    if (signUpError) {
      setFormError(signUpError.message ?? "Failed to sign up");
      setIsLoading(false);
      return;
    }

    // Fire-and-forget: send welcome email (uses session from same-origin cookie)
    fetch("/api/notify/welcome", { method: "POST" }).catch(() => {});

    toast.success("Account created. Let’s set up your profile. We also emailed you a link to verify your address so your matches can trust you more.");
    const onboardingUrl = nextUrl ? `/onboarding?next=${encodeURIComponent(nextUrl)}` : "/onboarding";
    router.push(onboardingUrl);
    setIsLoading(false);
  };

  const handleResendVerification = async () => {
    if (!email || !isValidEmail(email)) {
      toast.error("Enter a valid email to resend the verification link.");
      return;
    }
    setResendLoading(true);
    const { error } = await resendEmailConfirmation(email);
    if (error) {
      toast.error(error.message ?? "Failed to resend email");
    } else {
      toast.success("Verification email sent. Check your inbox.");
    }
    setResendLoading(false);
  };

  return (
    <Card className="border-slate-200 bg-white/90 shadow-xl backdrop-blur rounded-3xl">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-slate-900 text-xl">
          Create your account
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-2">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-sm text-center">
            Authentication failed. Please try again.
          </div>
        )}

        {step === "email" ? (
        <form onSubmit={handleContinue} noValidate className="space-y-6">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
              <Mail className="w-4 h-4" />
            </span>
            <Input
              type="email"
              placeholder="Enter email"
              value={email}
              autoFocus
              onChange={(e) => { setEmail(e.target.value); setFormError(null); }}
              className="h-12 w-full rounded-full bg-white border-slate-200 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 md:text-sm"
            />
          </div>

          {formError ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full h-12 rounded-full bg-[#0052FF] hover:bg-[#0042CC] text-white text-sm font-semibold shadow-[0_14px_30px_rgba(0,82,255,0.28)]" disabled={!email}>
            Continue
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
        ) : (
        <form onSubmit={handleEmailSignUp} noValidate className="space-y-6">
          <div className="flex items-center justify-between rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <span className="truncate text-slate-700">{email}</span>
            <button
              type="button"
              className="ml-3 shrink-0 font-semibold text-[#0052FF] hover:underline"
              onClick={() => { setStep("email"); setPassword(""); setFormError(null); }}
              disabled={isLoading}
            >
              Change
            </button>
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
              <Lock className="w-4 h-4" />
            </span>
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              autoFocus
              onChange={(e) => { setPassword(e.target.value); setFormError(null); }}
              className="h-12 w-full rounded-full bg-white border-slate-200 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 md:text-sm"
              disabled={isLoading}
            />
          </div>

          {formError ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full h-12 rounded-full bg-[#0052FF] hover:bg-[#0042CC] text-white text-sm font-semibold shadow-[0_14px_30px_rgba(0,82,255,0.28)]" disabled={isLoading || !password}>
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : null}
            Sign up
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
        )}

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
          Sign up with Google
        </Button>

        <p className="text-center text-slate-400 text-[11px]">
          By continuing, you agree to Knot&apos;s Terms of Service and Privacy
          Policy.
        </p>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#0052FF] hover:underline"
          >
            Log in
          </Link>
        </p>

        {process.env.NODE_ENV === "development" && (
          <button
            onClick={() => {
              devSignIn();
              const target = nextUrl ?? "/home";
              router.push(target);
            }}
            className="w-full mt-1 py-2 px-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs hover:bg-amber-100 transition-colors"
          >
            🔧 Dev: Test Login (New User)
          </button>
        )}
      </CardContent>
    </Card>
  );
}

export default function SignupPage() {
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
            Split rides. Stay safe. Save money.
          </p>
        </div>

        <Suspense>
          <SignupForm />
        </Suspense>
      </div>
    </div>
  );
}
