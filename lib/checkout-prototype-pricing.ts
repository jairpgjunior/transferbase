/**
 * Preços do protótipo de checkout (issue #56), em centavos.
 * Adulto, criança com lugar a 50%, criança de colo grátis, mala extra,
 * taxa turística e zona do Galeão por passageiro pagante.
 */
export const ADULT = 24000;
export const CHILD_SEAT = 12000; // 50% do adulto
export const BAG = 3000;
export const TOURIST_TAX = 1200; // por passageiro pagante, colo isento
export const GALEAO = 4000; // por passageiro pagante, colo isento
export const PIX_SECONDS = 15 * 60;

export const brl = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);

export type CheckoutSel = { adults: number; childSeat: number; lap: number; bags: number; galeao: boolean };

export function checkoutTotals(s: CheckoutSel, payFull: boolean) {
  const paying = s.adults + s.childSeat;
  const lines = [
    { id: "adults", label: `Adultos`, detail: `${s.adults} x ${brl(ADULT)}`, cents: s.adults * ADULT },
    ...(s.childSeat > 0
      ? [{ id: "child", label: "Criança com lugar (50%)", detail: `${s.childSeat} x ${brl(CHILD_SEAT)}`, cents: s.childSeat * CHILD_SEAT }]
      : []),
    ...(s.lap > 0
      ? [{ id: "lap", label: "Criança de colo (até 4 anos, sem lugar)", detail: `${s.lap} x ${brl(0)}`, cents: 0 }]
      : []),
    ...(s.bags > 0
      ? [{ id: "bags", label: "Mala extra de 23 kg", detail: `${s.bags} x ${brl(BAG)}`, cents: s.bags * BAG }]
      : []),
    { id: "tax", label: "Taxa turística de Ilha Grande", detail: `${paying} x ${brl(TOURIST_TAX)}`, cents: paying * TOURIST_TAX },
    ...(s.galeao
      ? [{ id: "galeao", label: "Zona do aeroporto do Galeão", detail: `${paying} x ${brl(GALEAO)}`, cents: paying * GALEAO }]
      : []),
  ];
  const total = lines.reduce((a, l) => a + l.cents, 0);
  const dueNow = payFull ? total : Math.round(total / 2);
  return { lines, total, dueNow, rest: total - dueNow, paying };
}

