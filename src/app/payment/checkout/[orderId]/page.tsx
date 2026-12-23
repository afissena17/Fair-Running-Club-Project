import { CheckoutClient } from './CheckoutClient';

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <CheckoutClient orderId={decodeURIComponent(orderId)} />;
}

