"use client";
import { motion } from "motion/react";
import { useActionState, useEffect, useState } from "react";
import { login } from "./actions";

type Role = "her" | "him";

/**
 * Password fields make browsers offer saved logins. A masked text field doesn't.
 * Falls back to a real password field where CSS masking isn't supported. Only rendered in the browser.
 */
const secretProps = () =>
  CSS.supports("-webkit-text-security", "disc")
    ? { type: "text", autoComplete: "off", autoCapitalize: "none", autoCorrect: "off", spellCheck: false, "data-1p-ignore": true, "data-lpignore": "true" }
    : { type: "password", autoComplete: "new-password" };

const greetingFor = (hour: number) =>
  hour < 5 ? "Still uppp?" : hour < 12 ? "Good morningggg!" : hour < 18 ? "Good afternoonnn!" : "Good eveninggg!";

/** A tiny conversation instead of a form: pick your face, tell the secret (your password), press Enter. */
export function LoginForm({ names }: { names: Record<Role, string> }) {
  const [error, submit, pending] = useActionState(login, null);
  const [role, setRole] = useState<Role | null>(null);
  const [greeting, setGreeting] = useState("Hiii!");
  const [stale, setStale] = useState(false); // hides the last error once they start over
  // The visitor's own clock, so it has to be read in the browser.
  useEffect(() => setGreeting(greetingFor(new Date().getHours())), []);

  const pick = (next: Role) => {
    setRole(next);
    setStale(true);
  };

  return (
    <form action={submit} onSubmit={() => setStale(false)} className="flex flex-col items-center gap-8 text-center">
      <div aria-live="polite">
        <motion.h1 key={role ? "secret" : greeting} initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="text-2xl sm:text-3xl">
          {role ? "Okay, tell me a secret only you two know?" : <>{greeting}<br />Who is here?</>}
        </motion.h1>
      </div>

      <div role="group" aria-label="Choose your account" className="grid w-full grid-cols-2 gap-4">
        {(["her", "him"] as const).map((value) => (
          <motion.button key={value} type="button" onClick={() => pick(value)} aria-label={names[value]} aria-pressed={role === value}
            whileHover={{ y: -6 }} whileTap={{ scale: 0.92 }} animate={{ scale: role === value ? 1.08 : role ? 0.9 : 1 }}>
            <img src={`/icon-face-${value}.png`} alt="" width={360} height={420}
              className={`h-auto max-h-[45dvh] w-full object-contain transition duration-300 ${role && role !== value ? "grayscale" : ""}`} />
          </motion.button>
        ))}
      </div>

      {role && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-3">
          <input type="hidden" name="role" value={role} />
          <motion.div key={error && !stale && !pending ? "shake" : "still"} animate={error && !stale && !pending ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}>
            <input key={role} className="secret-input w-full rounded-none border-0 border-b-2 border-ink/25 bg-transparent px-0 py-2 text-center text-lg outline-none transition-colors placeholder:text-muted/60 focus:border-accent" {...secretProps()} name="secret" aria-label="Your secret (password)"
              placeholder="psst… type it here" enterKeyHint="go" autoFocus required readOnly={pending} />
          </motion.div>
          <p role={error && !stale ? "alert" : undefined} className={`text-sm ${error && !stale && !pending ? "font-medium text-coral" : "text-muted"}`}>
            {pending ? "Hmm, let me check…" : error && !stale ? error : "Press enter when you're done"}
          </p>
        </motion.div>
      )}
    </form>
  );
}
