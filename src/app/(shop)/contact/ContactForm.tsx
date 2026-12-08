"use client";

import { useActionState } from "react";
import { sendContactAction } from "./actions";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactAction, undefined);
  if (state?.ok) return <div role="status" className="card p-8 text-center"><p className="text-lg font-semibold text-green-700">{state.ok}</p></div>;
  return (
    <form action={action} className="card grid gap-4 p-6">
      <div><label htmlFor="name" className="mb-1.5 block text-sm font-medium">Your name</label><input id="name" name="name" autoComplete="name" required className="field" /></div>
      <div><label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label><input id="email" name="email" type="email" autoComplete="email" required className="field" /></div>
      <div><label htmlFor="message" className="mb-1.5 block text-sm font-medium">Message</label><textarea id="message" name="message" rows={6} required minLength={10} maxLength={3000} className="field !h-auto py-3" /></div>
      {/* Honeypot: real people never see or fill this. */}
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div role="alert" className="min-h-5 text-sm text-red-700">{state?.error}</div>
      <div><button disabled={pending} className="btn btn-navy">{pending ? "Sending…" : "Send message"}</button></div>
    </form>
  );
}