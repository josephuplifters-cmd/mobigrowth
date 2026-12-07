import { Card } from "@/components/ui";

export function Payments() {
  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Payments and WhatsApp</h2>
        <p className="mt-1 text-sm text-muted">
          These are not connected. Nothing is charged and no message is sent.
        </p>
      </div>
      <Card>
        <h3 className="font-display text-xl">M-PESA</h3>
        <p className="mt-2 text-sm text-muted">
          Daraja STK push is not set up. A phone number and amount would be required before any
          request, and this studio will not pretend a payment went through.
        </p>
      </Card>
      <Card>
        <h3 className="font-display text-xl">WhatsApp Business</h3>
        <p className="mt-2 text-sm text-muted">
          Cloud API sending is not set up. Use the planner to draft a WhatsApp message, then copy it
          out. Scheduled WhatsApp posts fail on purpose instead of reporting a fake send.
        </p>
      </Card>
    </div>
  );
}
