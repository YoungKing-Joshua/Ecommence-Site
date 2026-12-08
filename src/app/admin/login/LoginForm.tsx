"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <div role="alert" className="min-h-5 text-sm text-red-700">{state?.error}</div>
      <button disabled={pending} className="btn btn-navy">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
