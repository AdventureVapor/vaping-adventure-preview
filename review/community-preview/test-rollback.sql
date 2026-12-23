-- Run only against the isolated MVA Migration Test project with psql.
\set ON_ERROR_STOP on
begin;
\ir candidate.sql
-- Test project only, in the same transaction as the candidate; always ROLLBACK.
do $test$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid();
 ca text:=jsonb_build_object('sub',a,'session_id',sa)::text; cb text:=jsonb_build_object('sub',b,'session_id',sb)::text;
 x jsonb;
begin
 if has_schema_privilege('authenticated','mva_preview_private','usage') or has_function_privilege('anon','public.mva_preview_avatar(text,jsonb)','execute') or has_function_privilege('anon','public.mva_preview_community(text,jsonb)','execute') or not has_function_privilege('authenticated','public.mva_preview_community(text,jsonb)','execute') then raise exception 'grants';end if;
 insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values (a,now(),'{}','{"mva_community_preview":true,"mva_registration":{"nickname":"Test Alpha"}}',false),
 (b,now(),'{"mva_community_preview":true}','{"mva_registration":{"nickname":"Test Beta"}}',false);
 insert into auth.sessions(id,user_id,created_at,updated_at) values(sa,a,now(),now()),(sb,b,now(),now());
 perform set_config('request.jwt.claims',ca,true);
 begin perform public.mva_preview_community('status');raise exception 'no invite';exception when insufficient_privilege then null;end;
 update auth.users set raw_app_meta_data='{"mva_community_preview":true}' where id=a;
 if public.mva_preview_community('status')->>'active' is distinct from 'false' then raise exception 'automatic activation';end if;
 begin perform public.mva_preview_community('activate','{"nickname":"Test Beta","confirm":true}');raise exception 'wrong name';exception when others then if sqlerrm<>'MVA_CONFIRMATION_REQUIRED' then raise;end if;end;
 begin perform public.mva_preview_community('inbox');raise exception 'unconfirmed';exception when others then if sqlerrm<>'MVA_PROFILE_REQUIRED' then raise;end if;end;
 perform public.mva_preview_community('activate','{"nickname":"Test Alpha","confirm":true}');
 if public.mva_preview_community('profile')->>'accept_requests' is distinct from 'false' then raise exception 'requests';end if;
 begin perform public.mva_preview_community('profile_set','{"nickname":"Test Beta"}');raise exception 'name change';exception when others then if sqlerrm<>'MVA_INVALID_SETTING' then raise;end if;end;
 if public.mva_preview_avatar('own')->>'visibility' is distinct from 'private' then raise exception 'visibility';end if;
 perform set_config('request.jwt.claims',cb,true);
 perform public.mva_preview_community('activate','{"nickname":"Test Beta","confirm":true}');
 perform public.mva_preview_community('profile_set','{"accept_requests":true}');
 perform set_config('request.jwt.claims',ca,true);
 perform public.mva_preview_community('request',jsonb_build_object('user_id',b));
 perform set_config('request.jwt.claims',cb,true);
 perform public.mva_preview_community('accept',jsonb_build_object('user_id',a));
 perform public.mva_preview_community('send',jsonb_build_object('user_id',a,'client_id',gen_random_uuid(),'subject','QA','body','Test'));
 perform set_config('request.jwt.claims',ca,true);
 x:=public.mva_preview_community('inbox');
 if jsonb_array_length(x) is distinct from 1 then raise exception 'delivery';end if;
 update auth.users set raw_app_meta_data='{}' where id=b;
 if public.mva_preview_community('contacts') is distinct from '[]'::jsonb then raise exception 'revoked contact';end if;
 perform set_config('request.jwt.claims',cb,true);
 begin perform public.mva_preview_community('inbox');raise exception 'revoked';exception when insufficient_privilege then null;end;
 begin perform public.mva_preview_avatar('own');raise exception 'revoked avatar';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',ca,true);
 update auth.sessions set not_after=now()-interval '1 minute' where id=sa;
 begin perform public.mva_preview_community('inbox');raise exception 'expired';exception when insufficient_privilege then null;end;
end $test$;
select true as passed;
rollback;
