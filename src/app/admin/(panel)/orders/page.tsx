import { formatGHS, PAYMENT_METHODS } from "@/lib/money";
import { listOrders, ORDER_STATUSES } from "@/lib/orders";
import { orderStatusAction } from "../../actions";

export default async function AdminOrders() {
  const orders = await listOrders();
  return (
    <>
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Orders <span className="text-lg font-normal text-muted">({orders.length})</span></h1>
      {orders.length === 0 && <div className="card p-8 text-center text-muted">No orders yet.</div>}
      <div className="grid gap-4">
        {orders.map((o) => (
          <article key={o.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">{o.ref} <span className="text-sm font-normal text-muted">· {o.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC</span></h2>
                <p className="text-sm">{o.name} · <a href={`tel:${o.phone}`} className="text-navy underline">{o.phone}</a></p>
                <p className="text-sm text-muted">{o.address}</p>
                <p className="text-sm text-muted">Pay: {PAYMENT_METHODS.find((m) => m.id === o.paymentMethod)?.name ?? o.paymentMethod}</p>
              </div>
              <form action={orderStatusAction.bind(null, o.id)} className="flex items-center gap-2">
                <label htmlFor={`s${o.id}`} className="sr-only">Status for {o.ref}</label>
                <select id={`s${o.id}`} name="status" defaultValue={o.status} className="field !w-auto">
                  {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn btn-outline px-4 text-sm">Update</button>
              </form>
            </div>
            <ul className="mt-3 divide-y divide-[#F0F1F5] border-t border-line text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-2"><span>{i.qty} × {i.name}{i.size ? ` (size ${i.size})` : ""}</span><span>{formatGHS(i.unitPrice * i.qty)}</span></li>
              ))}
            </ul>
            <p className="mt-2 text-right text-base font-bold text-navy">
              {o.discount > 0 && <span className="mr-3 text-sm font-normal text-muted">Promo {o.promoCode} -{formatGHS(o.discount)}</span>}
              Total {formatGHS(o.total)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
