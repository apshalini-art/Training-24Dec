begin;

create table public.faq_entries (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.faq_entries enable row level security;

-- Remove inherited project defaults before granting read access.
revoke all privileges on table public.faq_entries from public, anon, authenticated;
grant select on table public.faq_entries to anon, authenticated;

create policy "Read published FAQs"
  on public.faq_entries
  for select
  to anon, authenticated
  using (is_published is true);

-- Fictional Sahaay examples.
insert into public.faq_entries (question, answer, is_published) values
  ('Where is my order?',
   'Your sample order SH-204 is out for delivery. Expect it today between 2 and 5 pm.', true),
  ('How do I return an item?',
   'You have 30 days after delivery to return an item. In our sample shop, open Orders, select the item and choose Return.', true),
  ('When will I get my refund?',
   'Once the shop receives your return, the refund usually takes 3 to 5 business days to reach your original payment method.', true);

commit;
