import type { Metadata } from "next";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact us", description: "Send the TradeSwift team a question about an order, a product or a return." };

export default function ContactPage() {
  return (
    <main className="wrap max-w-[640px] pb-16 pt-8">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Contact us</h1>
      <p className="mb-5 text-muted">Questions about an order, a product or a return? Send a message and we will reply by email.</p>
      <ContactForm />
    </main>
  );
}