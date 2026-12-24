-- Isolated MVA Migration Test ONLY. Synthetic accounts, transaction rollback, no schema changes.
begin;
do $qa$
declare a uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); p1 jsonb:='{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture","ciphertext":"fixture"}';p2 jsonb:=jsonb_set(p1,'{revision}','2'); groups jsonb; result jsonb;
begin
insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous) values(a,now(),'{"mva_community_staging":true,"mva_preview_runtime":true}','{"mva_registration":{"nickname":"MVA QA rollback A"}}',false);
insert into auth.sessions(id,user_id,created_at,updated_at) values(sa,a,now(),now());
select jsonb_agg(jsonb_build_object('p_data_type',t,'p_expected_revision',0,'p_payload',p1)) into groups from unnest(array['entries','devices','strains','photos','game','controlledVaping','settings']) t;
set local role authenticated;
perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id',sa,'role','authenticated')::text,true);
result:=public.mva_write_data_batch(groups);
if jsonb_array_length(result)<>7 or (select count(*) from public.mva_data where user_id=a and revision=1)<>7 then raise exception 'insert failed';end if;
begin perform public.mva_write_data_batch(groups);raise exception 'stale batch accepted';exception when raise_exception then if sqlerrm<>'MVA_REVISION_CONFLICT' then raise;end if;end;
begin perform public.mva_write_data_batch(jsonb_build_array(jsonb_build_object('p_data_type','entries','p_expected_revision',1,'p_payload',p2),jsonb_build_object('p_data_type','photos','p_expected_revision',0,'p_payload',p1)));raise exception 'conflicting batch accepted'; exception when raise_exception then if sqlerrm<>'MVA_REVISION_CONFLICT' then raise;end if;end;
if (select count(*) from public.mva_data where user_id=a and revision=1 and payload=p1)<>7 then raise exception 'partial write escaped';end if;
if public.mva_write_data('entries',p2,1)<>2 then raise exception 'valid revision failed';end if;
reset role;
end $qa$;
select true as installed_batch_cas_rollback_passed;
rollback;
