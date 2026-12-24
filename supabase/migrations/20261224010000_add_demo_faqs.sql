-- Keep existing answers and publication settings if a question already exists.
insert into public.faq_entries (question, answer, is_published)
select demo.question, demo.answer, true
from (values
  ('Can I change my delivery address?',
   'Before dispatch, open Orders, choose your order and select Edit address. After dispatch, the address is locked.'),
  ('How do I cancel an order?',
   'Open Orders and select Cancel order before dispatch. If the parcel has already shipped, you can return it after delivery.'),
  ('Which payment methods can I use?',
   'Our sample shop accepts UPI, debit cards and credit cards. This demo never collects payment details.'),
  ('How do I download an invoice?',
   'Open Orders, select a delivered order and choose Download invoice to save a PDF.'),
  ('Can I add gift wrapping?',
   'Choose Gift wrap at checkout. Wrapping costs ₹40 per item and includes a handwritten note.'),
  ('How do I use a discount code?',
   'Enter the fictional code HELLO10 in the coupon box at checkout and select Apply for 10% off your first order.')
) as demo(question, answer)
where not exists (
  select 1 from public.faq_entries f where f.question = demo.question
);
