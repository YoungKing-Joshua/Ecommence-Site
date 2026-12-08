"use client";

import { useActionState } from "react";
import { changePasswordAction } from "../../actions";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, undefined);
  return (
    <form action={action} className="card grid max-w-[480px] gap-4 p-6">
      <h2 className="text-xl font-bold">Change admin password</h2>
      <p className="text-sm text-muted">Only a hash of the new password is stored. Changing it signs out every other device. No redeploy needed.</p>
      <div><label htmlFor="current" className="mb-1.5 block text-sm font-medium">Current password</label><input id="current" name="current" type="password" autoComplete="current-password" required className="field" /></div>
      <div><label htmlFor="next" className="mb-1.5 block text-sm font-medium">New password (12 or more characters)</label><input id="next" name="next" type="password" autoComplete="new-password" minLength={12} required className="field" /></div>
      <div><label htmlFor="confirm" className="mb-1.5 block text-sm font-medium">Repeat new password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} required className="field" /></div>
      <div role="status" className={`min-h-5 text-sm ${state?.error ? "text-red-700" : "text-green-700"}`}>{state?.error ?? state?.ok}</div>
      <div><button disabled={pending} className="btn btn-navy">{pending ? "Saving…" : "Change password"}</button></div>
    </form>
  );
}