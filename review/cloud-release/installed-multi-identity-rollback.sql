-- Isolated MVA Migration Test ONLY. Synthetic accounts, transaction rollback, no schema changes.
begin;
do $qa$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid();sb uuid:=gen_random_uuid();sc uuid:=gen_random_uuid(); mark jsonb:='{"mva_community_staging":true,"mva_community_preview":true,"mva_preview_runtime":true}'; p jsonb:='{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture","ciphertext":"fixture"}';p2 jsonb:=jsonb_set(p,'{revision}','2');n int;
begin
insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous) values(a,now(),mark,'{"mva_registration":{"nickname":"MVA QA rollback A"}}',false),(b,now(),mark,'{"mva_registration":{"nickname":"MVA QA rollback B"}}',false),(c,now(),'{}',mark||'{"mva_registration":{"nickname":"MVA QA rollback C"}}',false);
insert into auth.sessions(id,user_id,created_at,updated_at) values(sa,a,now(),now()),(sb,b,now(),now()),(sc,c,now(),now());
set local role authenticated;
perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id',sa,'role','authenticated')::text,true);
if public.mva_write_data('entries',p,0)<>1 then raise exception 'A write failed';end if;
perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'session_id',sb,'role','authenticated')::text,true);
if exists(select from public.mva_data where user_id=a) then raise exception 'foreign read';end if;
update public.mva_data set payload=p where user_id=a;get diagnostics n=row_count;if n<>0 then raise exception 'foreign update';end if;
delete from public.mva_data where user_id=a;get diagnostics n=row_count;if n<>0 then raise exception 'foreign delete';end if;
if public.mva_write_data('entries',p,0)<>1 then raise exception 'B own insert failed';end if;
perform set_config('request.jwt.claims',jsonb_build_object('sub',c,'session_id',sc,'role','authenticated','user_metadata',mark)::text,true);
if exists(select from public.mva_data where user_id in (a,b,c)) then raise exception 'uninvited read accepted';end if;
begin perform public.mva_write_data('entries',p,0);raise exception 'uninvited write accepted';exception when insufficient_privilege then null;when raise_exception then if sqlerrm<>'MVA_PREVIEW_RUNTIME_DISABLED' then raise;end if;end;
reset role;
update auth.sessions set not_after=now()-interval '1 minute' where id=sa;
set local role authenticated;
perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id',sa,'role','authenticated')::text,true);
if exists(select from public.mva_data where user_id=a) then raise exception 'expired read accepted';end if;
begin perform public.mva_write_data('entries',p2,1);raise exception 'expired write accepted';exception when insufficient_privilege then null;when raise_exception then if sqlerrm<>'MVA_REVISION_CONFLICT' then raise;end if;end;
reset role;
if (select count(*) from public.mva_data where user_id in(a,b) and revision=1 and payload=p)<>2 or exists(select from public.mva_data where user_id=c) then raise exception 'final synthetic readback mismatch';end if;
end $qa$;
select true as installed_multi_identity_passed;
rollback;
