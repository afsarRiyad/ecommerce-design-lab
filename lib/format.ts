export function money(value: number): string {
  return `$${value.toFixed(2).replace(/\.00$/, "")}`;
}

export function pctOff(price: number, was?: number): number | null {
  if (!was || was <= price) return null;
  return Math.round(((was - price) / was) * 100);
}

export const FREE_SHIPPING_THRESHOLD = 75;
export const SHIPPING_FLAT = 7;

export function shippingFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
}
