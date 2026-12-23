-- ISOLATED MVA Migration Test ONLY. No GoTrue login, no real passwords or users.
-- All artificial account/session rows and writes are rolled back; never run in production.
begin;
set local lock_timeout='3s';
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at) values
('f222d1cf-45c8-4fe1-a25d-7961c4344901','mva-rpc-fixture-4901@example.invalid',now(),'{"mva_community_staging":true,"mva_preview_runtime":true}','{}',now(),now()),
('f222d1cf-45c8-4fe1-a25d-7961c4344902','mva-rpc-fixture-4902@example.invalid',now(),'{"mva_community_staging":true,"mva_preview_runtime":true}','{}',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at,not_after) values ('f222d1cf-45c8-4fe1-a25d-7961c4344911','f222d1cf-45c8-4fe1-a25d-7961c4344901',now(),now(),now()+interval '1 hour'),('f222d1cf-45c8-4fe1-a25d-7961c4344912','f222d1cf-45c8-4fe1-a25d-7961c4344902',now(),now(),now()+interval '1 hour');
set local role authenticated;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"f222d1cf-45c8-4fe1-a25d-7961c4344901","session_id":"f222d1cf-45c8-4fe1-a25d-7961c4344911"}',true);
do $test$
declare p jsonb:='{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture","ciphertext":"fixture"}'; p2 jsonb; p3 jsonb; batch jsonb; outp jsonb; n int;
begin
p2:=jsonb_set(p,'{revision}','2'); p3:=jsonb_set(p,'{revision}','3');
if public.mva_write_data('entries',p,0)<>1 then raise exception 'insert failed'; end if;
if public.mva_write_data('entries',p2,1)<>2 then raise exception 'update failed'; end if;
begin perform public.mva_write_data('entries',p,0); raise exception 'stale insert unexpectedly succeeded'; exception when raise_exception then if sqlerrm<>'MVA_REVISION_CONFLICT' then raise; end if; end;
select jsonb_agg(jsonb_build_object('p_data_type',t,'p_expected_revision',0,'p_payload',p)) into batch from unnest(array['devices','strains','photos','game','controlledVaping','settings']) t;
outp:=public.mva_write_data_batch(batch);
if jsonb_array_length(outp)<>6 or (select count(*) from public.mva_data where user_id=auth.uid())<>7 then raise exception 'batch not complete'; end if;
begin perform public.mva_write_data_batch(jsonb_build_array(jsonb_build_object('p_data_type','entries','p_expected_revision',2,'p_payload',p3),jsonb_build_object('p_data_type','devices','p_expected_revision',0,'p_payload',p))); raise exception 'stale batch unexpectedly succeeded'; exception when raise_exception then if sqlerrm<>'MVA_REVISION_CONFLICT' then raise; end if; end;
if (select revision from public.mva_data where user_id=auth.uid() and data_type='entries')<>2 then raise exception 'batch rollback failed'; end if;
insert into public.mva_saves(user_id,payload) values(auth.uid(),'{"synthetic":true}');
update public.mva_saves set payload='{"synthetic":2}' where user_id=auth.uid();
if (select payload->>'synthetic' from public.mva_saves where user_id=auth.uid())<>'2' then raise exception 'legacy update failed'; end if;
if exists(select 1 from public.mva_data where user_id<>'f222d1cf-45c8-4fe1-a25d-7961c4344901') then raise exception 'foreign data exposed'; end if;
end $test$;
select set_config('request.jwt.claims','{"sub":"f222d1cf-45c8-4fe1-a25d-7961c4344902","session_id":"f222d1cf-45c8-4fe1-a25d-7961c4344912"}',true);
do $test$
declare p jsonb:='{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture-b","ciphertext":"fixture-b"}';
begin
if exists(select 1 from public.mva_data where user_id='f222d1cf-45c8-4fe1-a25d-7961c4344901') or exists(select 1 from public.mva_saves where user_id='f222d1cf-45c8-4fe1-a25d-7961c4344901') then raise exception 'foreign read'; end if;
if public.mva_write_data('entries',p,0)<>1 then raise exception 'second user write failed'; end if;
if (select count(*) from public.mva_data)<>1 then raise exception 'second user isolation'; end if;
end $test$;
reset role;
delete from auth.users where id='f222d1cf-45c8-4fe1-a25d-7961c4344901';
do $test$ begin
if exists(select 1 from public.mva_saves where user_id='f222d1cf-45c8-4fe1-a25d-7961c4344901') or exists(select 1 from public.mva_data where user_id='f222d1cf-45c8-4fe1-a25d-7961c4344901') or exists(select 1 from auth.sessions where user_id='f222d1cf-45c8-4fe1-a25d-7961c4344901') then raise exception 'cascade failed'; end if;
if not exists(select 1 from public.mva_data where user_id='f222d1cf-45c8-4fe1-a25d-7961c4344902') then raise exception 'cascade harmed second fixture'; end if;
end $test$;
select 'single insert/update, conflict, batch, atomic rollback, legacy write, two identities and cascade passed' result;
rollback;
