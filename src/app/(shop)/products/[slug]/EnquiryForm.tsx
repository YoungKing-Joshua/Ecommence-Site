"use client";

import { useActionState } from "react";
import { sendEnquiryAction } from "./enquiry-actions";

export function EnquiryForm({ productId, productName }: { productId: number; productName: string }) {
  const [state, action, pending] = useActionState(sendEnquiryAction.bind(null, productId), undefined);
  return (
    <form id="enquiry" action={action} className="card scroll-mt-4 grid gap-3 p-5">
      <h2 className="text-lg font-bold">Make an enquiry</h2>
      <p className="text-sm text-muted">This listing is sold by enquiry, not through the cart. Send us your details and we will get in touch about {productName}.</p>
      {state?.ok ? (
        <p role="status" className="rounded-control bg-green-50 p-4 text-sm font-medium text-green-800">{state.ok}</p>
      ) : (
        <>
          <div><label htmlFor="enq-name" className="mb-1 block text-sm font-medium">Your name</label><input id="enq-name" name="name" autoComplete="name" required className="field" /></div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
            <div><label htmlFor="enq-email" className="mb-1 block text-sm font-medium">Email</label><input id="enq-email" name="email" type="email" autoComplete="email" className="field" /></div>
            <div><label htmlFor="enq-phone" className="mb-1 block text-sm font-medium">Phone</label><input id="enq-phone" name="phone" type="tel" autoComplete="tel" className="field" /></div>
          </div>
          <p className="-mt-1 text-xs text-muted">Email or phone, whichever you prefer.</p>
          <div><label htmlFor="enq-msg" className="mb-1 block text-sm font-medium">Message</label><textarea id="enq-msg" name="message" rows={4} required minLength={5} maxLength={3000} defaultValue={`Hello, I am interested in ${productName}. Please contact me with more details.`} className="field !h-auto py-3" /></div>
          <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <div role="alert" className="min-h-5 text-sm text-red-700">{state?.error}</div>
          <div><button disabled={pending} className="btn btn-navy">{pending ? "Sending…" : "Send enquiry"}</button></div>
        </>
      )}
    </form>
  );
}