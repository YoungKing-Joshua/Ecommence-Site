import { prisma } from "@/lib/db";
import { messageHandledAction } from "../../actions";

export default async function AdminMessages() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { id: "desc" }, take: 200 });
  return (
    <>
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Messages <span className="text-lg font-normal text-muted">({messages.length})</span></h1>
      {messages.length === 0 && <div className="card p-8 text-center text-muted">No messages yet.</div>}
      <div className="grid gap-4">
        {messages.map((m) => (
          <article key={m.id} className={`card p-5 ${m.handled ? "opacity-70" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">{m.name} <span className="text-sm font-normal text-muted">· {m.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC</span></h2>
                {m.productName && <p className="mt-0.5"><span className="rounded bg-tint px-2 py-0.5 text-xs font-semibold text-navy">Enquiry</span> <span className="text-sm font-medium">{m.productName}</span></p>}
                <p className="text-sm">
                  {m.email && <a href={`mailto:${m.email}`} className="text-navy underline">{m.email}</a>}
                  {m.email && m.phone && " · "}
                  {m.phone && <a href={`tel:${m.phone}`} className="text-navy underline">{m.phone}</a>}
                </p>
              </div>
              <form action={messageHandledAction.bind(null, m.id, !m.handled)}>
                <button className="btn btn-outline px-4 text-sm">{m.handled ? "Mark as new" : "Mark as handled"}</button>
              </form>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
          </article>
        ))}
      </div>
    </>
  );
}