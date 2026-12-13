insert into public.contact_profile (id, full_name, headline, email, phone)
values (
  true,
  'Pagadala Venkateswara Reddy',
  'Senior AI FullStack Engineer',
  'Pagadalavenkateswarareddy97@gmail.com',
  '+91 8639113469'
)
on conflict (id) do update set
  full_name = excluded.full_name,
  headline = excluded.headline,
  email = excluded.email,
  phone = excluded.phone,
  updated_at = now();
