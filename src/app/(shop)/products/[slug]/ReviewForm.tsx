"use client";

import { useActionState } from "react";
import { submitReviewAction } from "./review-actions";

export function ReviewForm({ productId, slug }: { productId: number; slug: string }) {
  const [state, action, pending] = useActionState(submitReviewAction.bind(null, productId, slug), undefined);
  return (
    <form action={action} className="card grid gap-3 p-5">
      <h3 className="text-lg font-bold">Write a review</h3>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Your rating</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-control border border-gray-300 bg-white px-3 text-sm has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white">
              <input type="radio" name="rating" value={n} required className="sr-only" />{n} ★
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="body" className="mb-1 block text-sm font-medium">Your review</label>
        <textarea id="body" name="body" rows={4} required minLength={5} maxLength={1500} className="field !h-auto py-3" />
      </div>
      <div role="status" className={`min-h-5 text-sm ${state?.error ? "text-red-700" : "text-green-700"}`}>{state?.error ?? state?.ok}</div>
      <div><button disabled={pending} className="btn btn-navy">{pending ? "Posting…" : "Post review"}</button></div>
    </form>
  );
}