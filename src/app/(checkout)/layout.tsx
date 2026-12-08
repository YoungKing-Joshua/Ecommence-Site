import { CheckoutHeader } from "@/components/Header";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CheckoutHeader />
      {children}
    </>
  );
}
