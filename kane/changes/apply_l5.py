#!/usr/bin/env python3
"""L5: signup becomes a two-step flow (email -> Continue -> password -> Sign up).

Step 1 shows only the email field and a "Continue" button; Knot validates the email there
(inline "Please enter a valid email address."). Step 2 shows the chosen email with a
"Change" link, the password field and the "Sign up" button.
"""
from pathlib import Path

p = Path(__file__).resolve().parents[2] / "web/src/app/signup/page.tsx"
s = p.read_text()

s = s.replace(
    '  const [formError, setFormError] = useState<string | null>(null);\n',
    '  const [formError, setFormError] = useState<string | null>(null);\n'
    '  const [step, setStep] = useState<"email" | "password">("email");\n', 1)

old_handler = '''  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setFormError(null);
    if (!isValidEmail(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }
'''
new_handler = '''  const handleContinue = (e: React.FormEvent) => {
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
'''
assert old_handler in s
s = s.replace(old_handler, new_handler)

start = s.index('        <form onSubmit={handleEmailSignUp} noValidate className="space-y-6">')
end = s.index('        </form>\n', start) + len('        </form>\n')

ALERT = '''          {formError ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          ) : null}
'''
INPUT_CLS = 'className="h-12 w-full rounded-full bg-white border-zinc-200 pl-10 pr-4 text-base text-zinc-900 placeholder:text-zinc-400 md:text-sm"'
BTN_CLS = 'className="w-full h-12 rounded-full bg-[#0052FF] hover:bg-[#0042CC] text-white text-sm font-semibold shadow-[0_14px_30px_rgba(0,82,255,0.28)]"'

form = f'''        {{step === "email" ? (
        <form onSubmit={{handleContinue}} noValidate className="space-y-6">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-400">
              <Mail className="w-4 h-4" />
            </span>
            <Input
              type="email"
              placeholder="Enter email"
              value={{email}}
              autoFocus
              onChange={{(e) => {{ setEmail(e.target.value); setFormError(null); }}}}
              {INPUT_CLS}
            />
          </div>

{ALERT}
          <Button type="submit" size="lg" {BTN_CLS} disabled={{!email}}>
            Continue
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
        ) : (
        <form onSubmit={{handleEmailSignUp}} noValidate className="space-y-6">
          <div className="flex items-center justify-between rounded-full border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm">
            <span className="truncate text-zinc-700">{{email}}</span>
            <button
              type="button"
              className="ml-3 shrink-0 font-semibold text-[#0052FF] hover:underline"
              onClick={{() => {{ setStep("email"); setPassword(""); setFormError(null); }}}}
              disabled={{isLoading}}
            >
              Change
            </button>
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-400">
              <Lock className="w-4 h-4" />
            </span>
            <Input
              type="password"
              placeholder="Enter password"
              value={{password}}
              autoFocus
              onChange={{(e) => {{ setPassword(e.target.value); setFormError(null); }}}}
              {INPUT_CLS}
              disabled={{isLoading}}
            />
          </div>

{ALERT}
          <Button type="submit" size="lg" {BTN_CLS} disabled={{isLoading || !password}}>
            {{isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : null}}
            Sign up
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
        )}}
'''
s = s[:start] + form + s[end:]
p.write_text(s)
print("L5 applied to", p)
