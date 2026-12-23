-- Isolated migration test project only. Ephemeral accounts and simulated sessions.
begin;
do $qa$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid();
 sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid();
 ca text:=jsonb_build_object('sub',a,'session_id',sa,'role','authenticated')::text;
 cb text:=jsonb_build_object('sub',b,'session_id',sb,'role','authenticated')::text;
 flags jsonb:='{"mva_community_preview":true,"mva_community_staging":true,"mva_preview_runtime":true}';
 result jsonb; changed int;
begin
 if to_regprocedure('mva_community_private.staging_member()') is null then raise exception 'test environment required';end if;
 insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values (a,now(),flags,'{"mva_registration":{"nickname":"QA Separation One","firstName":"PRIVATE_FIXTURE"}}',false),
 (b,now(),flags,'{"mva_registration":{"nickname":"QA Separation Two"}}',false);
 insert into auth.sessions(id,user_id,created_at,updated_at) values(sa,a,now(),now()),(sb,b,now(),now());
 insert into public.mva_saves(user_id,payload) values(a,'{"test":"PRIVATE_FIXTURE_A"}'),(b,'{"test":"PRIVATE_FIXTURE_B"}');
 insert into public.mva_data(user_id,data_type,payload) values(a,'entries','{"test":"PRIVATE_FIXTURE_A"}'),(b,'entries','{"test":"PRIVATE_FIXTURE_B"}');
 set local role authenticated;
 perform set_config('request.jwt.claims',ca,true);
 if not exists(select from public.mva_saves where user_id=a) or not exists(select from public.mva_data where user_id=a) then raise exception 'missing positive control';end if;
 if exists(select from public.mva_saves where user_id=b) or exists(select from public.mva_data where user_id=b) then raise exception 'cross-read';end if;
 update public.mva_saves set payload='{}' where user_id=b;
 get diagnostics changed=row_count;if changed<>0 then raise exception 'cross-write save';end if;
 update public.mva_data set payload='{}' where user_id=b;
 get diagnostics changed=row_count;if changed<>0 then raise exception 'cross-write group';end if;
 perform public.mva_preview_community('activate','{"nickname":"QA Separation One","confirm":true}');
 perform public.mva_preview_community('profile_set','{"accept_requests":true}');
 perform set_config('request.jwt.claims',cb,true);
 perform public.mva_preview_community('activate','{"nickname":"QA Separation Two","confirm":true}');
 perform public.mva_preview_community('request',jsonb_build_object('user_id',a));
 perform set_config('request.jwt.claims',ca,true);
 perform public.mva_preview_community('accept',jsonb_build_object('user_id',b));
 perform public.mva_preview_community('send',jsonb_build_object('user_id',b,'client_id',gen_random_uuid(),'subject','QA','body','Test'));
 perform set_config('request.jwt.claims',cb,true);
 if exists(select from public.mva_saves where user_id=a) or exists(select from public.mva_data where user_id=a) then raise exception 'contact read';end if;
 if not exists(select from public.mva_saves where user_id=b) or not exists(select from public.mva_data where user_id=b) then raise exception 'missing second control';end if;
 result:=public.mva_preview_community('inbox');
 if jsonb_array_length(result) is distinct from 1 then raise exception 'inbox';end if;
 result:=jsonb_build_array(result,public.mva_preview_community('contacts'),public.mva_preview_community('message',jsonb_build_object('id',result->0->>'id')),public.mva_preview_avatar('get',jsonb_build_object('ids',jsonb_build_array(a))));
 if result::text like '%PRIVATE_FIXTURE%' then raise exception 'unexpected private data';end if;
 reset role;
 if (select count(*) from public.mva_saves where (user_id=a and payload='{"test":"PRIVATE_FIXTURE_A"}') or (user_id=b and payload='{"test":"PRIVATE_FIXTURE_B"}'))<>2 then raise exception 'save changed';end if;
 if (select count(*) from public.mva_data where (user_id=a and payload='{"test":"PRIVATE_FIXTURE_A"}') or (user_id=b and payload='{"test":"PRIVATE_FIXTURE_B"}'))<>2 then raise exception 'group changed';end if;
end $qa$;
select true as separation_passed;
rollback;