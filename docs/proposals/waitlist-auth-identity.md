# Proposta. Waitlist ligada ao auth

Estado. Proposta para validação do Jair. Nada aplicado ao Supabase.

## Problema atual
PR #46 `waitlist_entries` tem `email` como identidade e unique `(departure_id, email)`. Utilizador não consegue entrar e ver waitlists onde participa. Email muda, guest não tem ownership, RLS por pessoa impossível.

## Modelo proposto
- `waitlist_entries.user_id uuid not null references auth.users(id) on delete cascade`
- `email_snapshot text not null` contacto no momento da entrada
- `departure_id` FK departures, `passengers`, `status`, timestamps
- Unique `(departure_id, user_id)` onde status ativo
- RLS select/update own `user_id = auth.uid()`. Operador select via departure, route, site, operator ownership.
- Guest. Pedir login magic link ou Google antes de entrar na waitlist, ou guest com claim posterior por email verificado. Recomendado login primeiro, simples e consistente.
- UI. Conta do viajante lista Minhas waitlists com rota, data, posição, cancelar.

## Auditoria schema atual
- operators.id FK auth.users. Correto.
- sites.operator_id FK operators. Correto.
- user_roles.user_id FK auth.users. Correto.
- routes.site_id, departures.route_id. Correto.
- waitlist_entries.email-only. Corrigir antes de launch.
- bookings proposto deve nascer com traveller user_id FK auth.users, email snapshot, nunca email-only.

## Diagramas
ER e sequência coloridos Parte A/B vão na PR de implementação após validação. Elementos e linhas de atividade coloridos, participantes específicos com referência entre parênteses.
