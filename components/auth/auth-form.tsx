"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, BookOpenCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "signup";

type AuthFormProps = {
  mode: AuthMode;
  googleEnabled: boolean;
};

type RegisterResponse = {
  success: boolean;
  error?: {
    message: string;
  };
};

export function AuthForm({ mode, googleEnabled }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const name = String(formData.get("name") ?? "");

    try {
      if (isSignup) {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ name, email, password })
        });
        const payload = (await response.json()) as RegisterResponse;

        if (!response.ok || !payload.success) {
          throw new Error(payload.error?.message ?? "Unable to create your account.");
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl
      });

      if (result?.error) {
        throw new Error(isSignup ? "Account created, but sign in failed." : "Invalid email or password.");
      }

      router.push(result?.url ?? callbackUrl);
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 transition hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-zinc-950 text-white shadow-sm">
            <BookOpenCheck className="size-4" aria-hidden="true" />
          </span>
          ReviewlyAI
        </Link>
        <h1 className="text-3xl font-bold tracking-normal text-zinc-950">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          {isSignup
            ? "Start organizing study materials and generating reviewer-ready records."
            : "Sign in to continue to your ReviewlyAI workspace."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-zinc-200 bg-white p-6 shadow-soft"
      >
        <div className="space-y-4">
          {isSignup ? (
            <Field
              label="Name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Juan Dela Cruz"
            />
          ) : null}
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={8}
            placeholder="At least 8 characters"
          />
        </div>

        {error ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="mt-6 w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {isSignup ? "Create account" : "Log in"}
          {!isSubmitting ? <ArrowRight aria-hidden="true" /> : null}
        </Button>

        {googleEnabled ? (
          <Button
            type="button"
            variant="secondary"
            className="mt-3 w-full"
            size="lg"
            onClick={() => signIn("google", { callbackUrl })}
          >
            Continue with Google
          </Button>
        ) : null}
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600">
        {isSignup ? "Already have an account?" : "New to ReviewlyAI?"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-zinc-950 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
        >
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type: string;
  autoComplete: string;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
};

function Field({
  label,
  name,
  type,
  autoComplete,
  required,
  minLength,
  placeholder
}: FieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-zinc-800">{label}</span>
      <input
        className={cn(
          "mt-2 h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 shadow-sm transition",
          "placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-ring/25"
        )}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
      />
    </label>
  );
}
