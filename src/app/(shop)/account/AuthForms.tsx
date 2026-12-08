"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, saveProfileAction, signupAction } from "@/app/account/actions";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [state, action, pending] = useActionState(mode === "login" ? loginAction : signupAction, undefined);
  const login = mode === "login";
  return (
    <form action={action} className="card grid gap-4 p-6">
      <input type="hidden" name="next" value={next} />
      {!login && (
        <div><label htmlFor="name" className="mb-1.5 block text-sm font-medium">Full name</label><input id="name" name="name" autoComplete="name" required className="field" /></div>
      )}
      <div><label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label><input id="email" name="email" type="email" autoComplete="email" required className="field" /></div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password{!login && " (8 or more characters)"}</label>
        <input id="password" name="password" type="password" autoComplete={login ? "current-password" : "new-password"} minLength={login ? undefined : 8} required className="field" />
      </div>
      <div role="alert" className="min-h-5 text-sm text-red-700">{state?.error}</div>
      <button disabled={pending} className="btn btn-navy">{pending ? "Please wait…" : login ? "Log in" : "Create account"}</button>
      <p className="text-sm text-muted">
        {login ? <>New here? <Link href={`/account/signup?next=${encodeURIComponent(next)}`} className="text-navy underline">Create an account</Link></> : <>Already have an account? <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="text-navy underline">Log in</Link></>}
        {" "}You can also <Link href="/cart" className="text-navy underline">check out as a guest</Link>.
      </p>
    </form>
  );
}

export function ProfileForm({ u }: { u: { name: string; email: string; phone: string; address: string } }) {
  const [state, action, pending] = useActionState(saveProfileAction, undefined);
  return (
    <form action={action} className="card grid gap-4 p-6">
      <h2 className="text-xl font-bold">Your details and saved address</h2>
      <div><label htmlFor="pname" className="mb-1.5 block text-sm font-medium">Full name</label><input id="pname" name="name" defaultValue={u.name} required className="field" /></div>
      <div><label htmlFor="pemail" className="mb-1.5 block text-sm font-medium">Email</label><input id="pemail" value={u.email} readOnly className="field bg-gray-50" /></div>
      <div><label htmlFor="pphone" className="mb-1.5 block text-sm font-medium">Phone number</label><input id="pphone" name="phone" type="tel" defaultValue={u.phone} placeholder="024 000 0000" className="field" /></div>
      <div><label htmlFor="paddr" className="mb-1.5 block text-sm font-medium">Delivery address</label><input id="paddr" name="address" defaultValue={u.address} placeholder="House number, street, area" className="field" /></div>
      <div role="status" className={`min-h-5 text-sm ${state?.error ? "text-red-700" : "text-green-700"}`}>{state?.error ?? state?.ok}</div>
      <div><button disabled={pending} className="btn btn-navy">{pending ? "Saving…" : "Save"}</button></div>
    </form>
  );
}