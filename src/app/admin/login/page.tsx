import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Header";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="wrap flex min-h-screen max-w-[420px] flex-col justify-center gap-6">
      <Logo />
      <div className="card p-6">
        <h1 className="mb-4 text-xl font-bold">Admin login</h1>
        <LoginForm />
      </div>
    </main>
  );
}
