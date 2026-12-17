-- Jalankan SETELAH membuat user owner@sempoa.local dan coach@sempoa.local
-- di Authentication > Users > Add user (centang Auto Confirm User).
insert into profiles (id, username, name, role)
select id, split_part(email,'@',1),
  case when email like 'owner@%' then 'Owner Training Center' else 'Bu Ratna' end,
  split_part(email,'@',1)
from auth.users where email in ('owner@sempoa.local','coach@sempoa.local');
