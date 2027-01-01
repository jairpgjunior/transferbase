# Research — Stripe Connect no Brasil (ticket #11)

Data: 1 Jan 2027. Recomendações apenas; nenhuma decisão de produto tomada.
Contexto: SaaS para operadores de transfers turísticos, primeiro mercado Brasil
(pt-BR), site com marca do operador + domínio próprio na v1, rotas partilhadas,
reserva/alteração/cancelamento pelo viajante, pagamento para o operador.

## TL;DR / recomendação

1. **Stripe Connect funciona no Brasil, mas com três fraquezas locais sérias:**
   sem parcelamento no cartão, Pix com elegibilidade a confirmar (convite/revisão)
   e liquidação de cartão nacional só em **30 dias**. Para transfers vendidos a
   viajantes brasileiros, isto pode perder para PSPs locais (Asaas, Mercado Pago,
   Pagar.me).
2. **Recomendação:** desenhar uma camada de pagamentos abstrata
   (`PaymentProvider`: criar cobrança, link, reembolso, webhook, split/comissão)
   e fazer um spike comparativo Stripe Connect vs Asaas (e Mercado Pago) antes
   de fechar a v1. Não acoplar booking/cancelamento a objetos Stripe.
3. Se for Stripe: **direct charges na conta conectada do operador** (operador =
   merchant of record, paga as taxas Stripe, responde por reembolsos/chargebacks),
   onboarding/KYC recolhido pela Stripe (configuração tipo Express/Standard via
   *controller properties* / Accounts v2 — os tipos legacy estão deprecated),
   comissão via `application_fee_amount`.
4. **Bloqueador a verificar já:** plataformas **fora do Brasil não podem cobrar
   application fees de contas conectadas brasileiras** via Stripe (regra
   regulatória brasileira, doc oficial). Se a entidade Transferbase for PT/EU,
   a comissão por transação via Stripe não é possível — restaria subscrição SaaS
   cobrada à parte, entidade BR, ou PSP local.

## Factos (fontes no fim)

### Disponibilidade e métodos no Brasil
- Brasil é país suportado diretamente pela Stripe (conta BR, liquidação BRL).
- Métodos para contas BR: cartões Visa/Mastercard (sem Amex/Elo/Hipercard),
  débito apenas internacional (sem débito local), Apple/Google Pay, **Pix**
  (one-time; Pix Automático/recorrente **não** disponível para contas BR),
  boleto. Sem TED/wire.
- Pix: doc oficial diz ativação "imediata, sujeita a revisão"; páginas de
  preços/secundárias dizem "por convite". **Confirmar elegibilidade real**
  no Dashboard/sales antes de prometer Pix na v1. Limites Pix: mín. R$0,50,
  máx. padrão equivalente a US$3.000/transação; reembolso até 90 dias,
  normalmente minutos. No extrato do pagador pode aparecer a parceira (Ebanx)
  — risco de confiança/UX a validar.
- **Sem parcelamento** (parcelas no cartão) para contas brasileiras — a doc de
  installments lista Mastercard Installments/México/Japão, não Brasil. Viajante
  BR espera "em até 12x"; checkout Stripe cobra à vista.
- Taxas públicas BR: cartão nacional **3,99% + R$0,39**; cartão internacional
  +2%; **Pix 1,19%**; boleto **R$3,45**/pago; contestação R$55.
- **Liquidação:** cartão nacional **30 dias**; cartão internacional 5 dias;
  Pix/boleto 2 dias. Payout diário (sem semanal/mensal). Para um operador
  pequeno, 30 dias no cartão é o maior atrito vs PSPs locais com antecipação.

### Connect: contas, KYC, comissão
- Tipos legacy Standard/Express/Custom estão **deprecated** para plataformas
  novas; Stripe recomenda *controller properties* (quem paga taxas, quem assume
  perdas/chargebacks, quem recolhe requisitos/KYC, tipo de dashboard) e
  Accounts v2. A escolha é difícil de reverter por conta — decidir com spike.
  - Standard: dashboard completo do operador, menor esforço, liability do
    conectado em direct charges.
  - Express: onboarding/KYC e dashboard leve da Stripe, esforço baixo, mas
    liability de fraude/disputas na plataforma (modelo legacy).
  - Custom: white-label total, esforço significativamente maior, plataforma
    recolhe KYC e responde por tudo. Não recomendado para v1.
  - Alvo a validar com a Stripe: `requirement_collection=stripe`,
    `fees.payer=account`, perdas no conectado/Stripe, dashboard express ou full.
- KYC BR típico: CNPJ/CPF, representante legal, conta bancária, MCC/atividade,
  site. Operadores informais (MEI/autónomo sem CNPJ?) podem falhar onboarding —
  validar se pessoa física é aceite e com que limites.
- Connect pricing BR: se a Stripe define/cobra os preços aos utilizadores, sem
  tarifa Connect para a plataforma; se a plataforma define os preços:
  **R$6/conta ativa/mês + 0,25% do volume de repasses + R$0,67/repasse**.
  Modelar isto na comissão: ex. reserva R$300 Pix (1,19% = R$3,57) vs cartão
  (3,99%+0,39 = R$12,36) + custo Connect por repasse.
- **Application fee proibida** para plataforma fora do Brasil com conectados BR
  (ver TL;DR). Dentro do Brasil, `application_fee_amount` < valor da cobrança,
  sem taxa Stripe extra sobre a fee.

### Fluxo de cobrança, links, reembolsos
- **Direct charges** (cobrança na conta do operador): operador recebe menos
  taxa Stripe e application fee; reembolsos/chargebacks debitam o operador.
  Application fee **não** é devolvida por defeito — usar
  `refund_application_fee=true` conforme política (ex.: cancelamento grátis
  24h devolve também a comissão? decisão de produto).
- **Destination charges** (cobrança na plataforma): plataforma paga taxa
  Stripe e é debitada em reembolsos/disputas; recuperar do operador exige
  `reverse_transfer=true`. Pior liability e enquadramento fiscal (quem emite
  nota?) — evitar na v1 salvo razão forte.
- **Payment Links com Connect**: suportados nos três modelos, com application
  fee — cobre o "link de pagamento rápido" do admin. Mas link genérico não
  reserva lugar/capacidade: ligar link a uma reserva `pending_payment` com
  expiração e webhook `checkout.session.completed` a confirmar.
- Cancelamentos: política (grátis 24h, taxa 2–24h, etc.) tem de mapear para
  reembolso total/parcial + fee; Pix reembolsa rápido (≤90 dias), cartão pode
  demorar e a taxa Stripe original geralmente não volta. Boleto é mau para
  reserva de última hora (confirmação lenta) — considerar não oferecer ou só
  com antecedência mínima.

## Alternativas BR (se Stripe for fraco)
- **Asaas**: split por API (`walletId`, valor fixo e/ou % sobre líquido), Pix
  com taxa fixa baixa (~R$1,99), cartão ~2,99%+R$0,49 à vista e parcelamento
  até 12x, subcontas. Cada recebedor precisa de conta Asaas. Forte candidato
  BR-first.
- **Mercado Pago**: split 1:1 (um vendedor + marketplace) via
  `marketplace_fee`/`application_fee`, OAuth do vendedor, KYC nível 6; Pix
  ~0,99%, crédito ~4,98% na hora / 3,99% em 30 dias. Bom se operadores já usam MP.
- **Pagar.me (Stone)**: split com regras por recebedor (quem paga taxa, quem
  responde chargeback), mas split na oferta Flex com taxas negociadas.
- **Efí**: split de Pix entre até 20 contas Efí. Nicho Pix.
- Trade-off: PSP local ganha em Pix/parcelamento/liquidação; Stripe ganha em
  API global, multi-moeda e expansão fora do Brasil (ex.: operador PT/EUR como
  no exemplo Vagalume). A abstração de provider protege os dois caminhos.

## Riscos
- Entidade da plataforma fora do BR ⇒ sem application fee (comissão) via Stripe.
- Pix por convite/revisão pode atrasar ou negar a v1; nome da parceira no extrato.
- 30 dias de liquidação no cartão + sem parcelamento ⇒ conversão e cash-flow
  do operador piores que concorrentes locais.
- Sem Elo/Hipercard/débito local ⇒ recusas para parte dos viajantes BR.
- Liability mal escolhida (Express/destination) põe chargebacks na Transferbase.
- Fiscal BR: quem emite NF-e/NFS-e da reserva e da comissão; retenções/impostos
  sobre a fee. Precisa de contabilista BR — não decidir só por engenharia.
- Onboarding KYC de operadores pequenos/informais pode ser o gargalo de ativação.

## Perguntas abertas (máx. 3)
1. A entidade que cobra a comissão é brasileira (CNPJ) ou PT/EU? Se PT/EU,
   aceitas comissão via subscrição SaaS à parte, ou preferes PSP local (Asaas/MP)?
2. Pix + parcelamento são obrigatórios na v1, ou cartão à vista + Pix (se
   aprovado) chega para o primeiro operador?
3. No cancelamento com reembolso, a comissão Transferbase é devolvida ao
   operador/viajante ou retida (e quem absorve a taxa do PSP)?

## Fontes
- Stripe pricing BR: https://stripe.com/br/pricing
- Stripe Pix docs: https://docs.stripe.com/payments/pix
- Métodos aceites no Brasil: https://support.stripe.com/questions/accepted-payment-methods-in-brazil
- Ativar Pix no Brasil: https://support.stripe.com/questions/how-to-enable-pix-as-a-payment-method-in-brazil
- Liquidação BR: https://support.stripe.com/questions/brazil-specific-payout-schedule-and-payment-availability
- Tipos de conta Connect: https://docs.stripe.com/connect/accounts?locale=en-GB
- Application fees (regra BR): https://docs.stripe.com/connect/saas/tasks/app-fees?locale=en-GB
- Payment Links com Connect: https://docs.stripe.com/connect/payment-links
- Comparativo split BR: https://chargefy.io/blog/quem-faz-split-de-pagamento-brasil
- Alternativas à Stripe no Brasil: https://chargefy.io/blog/alternativas-stripe-brasil
- Stripe no Brasil 2026: https://chargefy.io/blog/stripe-no-brasil-2026
