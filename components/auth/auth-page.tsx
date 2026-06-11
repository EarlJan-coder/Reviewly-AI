import { AuthForm } from "@/components/auth/auth-form";

type AuthPageProps = {
  mode: "login" | "signup";
  googleEnabled: boolean;
};

export function AuthPage({ mode, googleEnabled }: AuthPageProps) {
  return (
    <main className="grid min-h-screen bg-zinc-50 lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <AuthForm mode={mode} googleEnabled={googleEnabled} />
      </section>
      <aside className="hidden border-l border-zinc-200 bg-white lg:block">
        <div className="flex h-full flex-col justify-between p-10">
          <div className="rounded-lg border border-zinc-200 bg-zinc-950 p-8 text-white shadow-soft">
            <p className="text-sm font-semibold text-sky-200">ReviewlyAI workspace</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight">
              Study materials, reviewers, quizzes, and flashcards in one calm backend.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-zinc-300">
              Your account connects uploads, document records, usage limits, and generated study assets.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {["Documents", "Quizzes", "Flashcards"].map((label) => (
              <div key={label} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-sm font-semibold text-zinc-950">{label}</p>
                <p className="mt-2 text-xs leading-5 text-zinc-500">Ready for your dashboard flow.</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
