import { z } from 'zod';

export const paymentStatusEnum = z.enum(['Pending', 'Paid', 'Failed', 'Expired', 'Cancelled']);

export const midtransWebhookSchema = z.object({
  order_id: z.string().trim().min(1),
  status_code: z.string().trim().min(1),
  gross_amount: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
  signature_key: z.string().trim().min(1),
  transaction_status: z.string().trim().min(1),
  fraud_status: z.string().trim().optional(),
  payment_type: z.string().trim().optional(),
  transaction_id: z.string().trim().optional(),
});

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string | null
): 'Pending' | 'Paid' | 'Failed' | 'Expired' | 'Cancelled' {
  const s = transactionStatus.toLowerCase();
  const f = (fraudStatus ?? '').toLowerCase();

  if (s === 'settlement') return 'Paid';
  if (s === 'capture') {
    return f === 'challenge' ? 'Pending' : 'Paid';
  }
  if (s === 'pending') return 'Pending';
  if (s === 'expire') return 'Expired';
  if (s === 'cancel') return 'Cancelled';
  if (s === 'deny' || s === 'failure') return 'Failed';
  return 'Pending';
}

export type MidtransWebhookInput = z.infer<typeof midtransWebhookSchema>;
