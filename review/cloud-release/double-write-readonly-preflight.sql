-- Production preflight only. No account IDs, e-mails, timestamps per account,
-- payloads, ciphertext, media names or hashes are returned. No locks or writes.
begin transaction isolation level repeatable read read only;
with affected as (
  select id from auth.users
  where raw_app_meta_data->'mva_preview_runtime'='true'::jsonb
    and raw_app_meta_data->'mva_legacy_writes_blocked' is distinct from 'true'::jsonb
),
legacy as (
  select a.id, count(s.user_id) as snapshots,
    count(s.user_id) filter (where coalesce(
      jsonb_typeof(s.payload)='object'
      and jsonb_typeof(s.payload->'iv')='string' and length(s.payload->>'iv')=16
      and jsonb_typeof(s.payload->'ciphertext')='string' and length(s.payload->>'ciphertext')>0
      and ((s.payload->'v'='1'::jsonb and jsonb_typeof(s.payload->'salt')='string' and length(s.payload->>'salt')>0)
        or (s.payload->'v'='2'::jsonb and s.payload#>'{envelope,v}'='1'::jsonb
          and jsonb_typeof(s.payload#>'{envelope,password}')='object'
          and jsonb_typeof(s.payload#>'{envelope,recovery}')='object')), false)) as structurally_valid,
    count(s.user_id) filter (where s.payload->'v'='1'::jsonb) as v1,
    count(s.user_id) filter (where s.payload->'v'='2'::jsonb) as v2,
    max(s.updated_at) as updated_at
  from affected a left join public.mva_saves s on s.user_id=a.id group by a.id
), groups as (
  select a.id, count(d.user_id) as rows,
    count(distinct d.data_type) filter (where d.data_type in ('entries','devices','strains','photos','game','controlledVaping','settings')) as known_types,
    count(d.user_id) filter (where coalesce(
      jsonb_typeof(d.payload)='object' and d.payload->'v'='1'::jsonb
      and d.payload->>'algorithm'='A256GCM' and d.revision>=1
      and d.payload->'revision'=to_jsonb(d.revision)
      and jsonb_typeof(d.payload->'iv')='string' and length(d.payload->>'iv')=16
      and jsonb_typeof(d.payload->'ciphertext')='string' and length(d.payload->>'ciphertext')>0,false)) as structurally_valid,
    max(d.updated_at) as updated_at
  from affected a left join public.mva_data d on d.user_id=a.id group by a.id
), media as (
  select count(*) as objects from storage.objects o join affected a on split_part(o.name,'/',1)=a.id::text
  where o.bucket_id='mva-private-media'
)
select count(*) as affected_accounts,
  count(*) filter (where l.snapshots=1 and l.structurally_valid=1) as structurally_valid_legacy_accounts,
  coalesce(sum(l.v1),0) as legacy_v1, coalesce(sum(l.v2),0) as legacy_v2,
  count(*) filter (where g.rows=7 and g.known_types=7 and g.structurally_valid=7) as structurally_valid_full_group_accounts,
  coalesce(sum(g.rows),0) as group_rows,
  count(*) filter (where g.updated_at>l.updated_at) as group_latest_timestamp_later,
  (select objects from media) as media_objects_in_affected_prefixes
from legacy l join groups g using(id);
rollback;
