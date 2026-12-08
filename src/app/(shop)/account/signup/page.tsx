import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/customer";
import { AuthForm } from "../AuthForms";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next ?? "/account";
  if (await getCustomer()) redirect("/account");
  return (
    <main className="wrap max-w-[460px] pb-16 pt-8">
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Create an account</h1>
      <AuthForm mode="signup" next={next} />
    </main>
  );
}