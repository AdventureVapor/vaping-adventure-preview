-- Execute candidate and checks in one transaction on MVA Migration Test only, then ROLLBACK.
DO $test$
DECLARE a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); m uuid:=gen_random_uuid(); g uuid:=gen_random_uuid();
 sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); sm uuid:=gen_random_uuid(); sg uuid:=gen_random_uuid();
 name_a text:='QA-'||left(a::text,12); name_b text:='QA-'||left(b::text,12); name_m text:='QA-'||left(m::text,12);
 ca text:=jsonb_build_object('sub',a,'session_id',sa)::text;
 cb text:=jsonb_build_object('sub',b,'session_id',sb)::text;
 cm text:=jsonb_build_object('sub',m,'session_id',sm)::text;
 cg text:=jsonb_build_object('sub',g,'session_id',sg)::text;
 id uuid:=gen_random_uuid(); p jsonb; x jsonb; rev int;
BEGIN
 if has_table_privilege('authenticated','mva_preview_reports_private.stories','select') or has_function_privilege('anon','public.mva_preview_reports(text,jsonb)','execute') then raise exception 'grants';end if;
 insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values (a,now(),'{}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',name_a)),false),
 (b,now(),'{}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',name_b)),false),
 (m,now(),'{"mva_preview_reports_moderator":true}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',name_m)),false),
 (g,now(),'{}','{}',true);
 insert into auth.sessions(id,user_id,created_at,updated_at) values(sa,a,now(),now()),(sb,b,now(),now()),(sm,m,now(),now()),(sg,g,now(),now());
 SET LOCAL ROLE authenticated;
 if current_user <> 'authenticated' then raise exception 'wrong SQL role'; end if;
 perform set_config('request.jwt.claims',ca,true);
 begin perform public.mva_preview_reports('status');raise exception 'closed gate failed';exception when insufficient_privilege then null;end;
 RESET ROLE;
 update mva_preview_reports_private.release_gate set enabled=true where singleton;
 SET LOCAL ROLE anon;
 begin perform public.mva_preview_reports('list');raise exception 'anon grant';exception when insufficient_privilege then null;end;
 RESET ROLE;
 SET LOCAL ROLE authenticated;
 begin perform 1 from mva_preview_reports_private.stories;raise exception 'direct table read';exception when insufficient_privilege then null;end;
 begin perform 1 from mva_preview_reports_private.release_gate;raise exception 'direct gate read';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims','{}',true);
 begin perform public.mva_preview_reports('list');raise exception 'no session';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id',sb)::text,true);
 begin perform public.mva_preview_reports('list');raise exception 'foreign session';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',ca,true);
 p:=jsonb_build_object('id',id,'nickname',name_a,'title','Synthetic review copy','body','This is a fictional example for a privacy and moderation test.','category','vaporizer','consent',true);
 begin perform public.mva_preview_reports('submit_copy',p||'{"consent":false}');raise exception 'no consent';exception when invalid_parameter_value then null;end;
 begin perform public.mva_preview_reports('submit_copy',p||'{"privateOriginal":"must not go"}');raise exception 'private fields';exception when invalid_parameter_value then null;end;
 x:=public.mva_preview_reports('submit_copy',p); rev:=(x->>'revision')::int;
 if x->>'status'<>'pending' or public.mva_preview_reports('submit_copy',p)->>'id'<>id::text then raise exception 'submit';end if;
 perform set_config('request.jwt.claims',cb,true);
 RESET ROLE;
 update auth.users set raw_user_meta_data=raw_user_meta_data||'{"mva_preview_reports_moderator":true}'::jsonb where auth.users.id=b;
 SET LOCAL ROLE authenticated;
 if public.mva_preview_reports('status')->>'role'<>'member' then raise exception 'spoofed moderation role';end if;
 if public.mva_preview_reports('list')<>'[]'::jsonb or public.mva_preview_reports('mine')<>'[]'::jsonb then raise exception 'pending leaked';end if;
 begin perform public.mva_preview_reports('queue');raise exception 'queue unauthorized';exception when insufficient_privilege then null;end;
 begin perform public.mva_preview_reports('delete',jsonb_build_object('id',id,'revision',rev));raise exception 'foreign delete';exception when others then if sqlerrm<>'MVA_REPORTS_UNAVAILABLE' then raise;end if;end;
 perform set_config('request.jwt.claims',cm,true);
 if not exists(select 1 from jsonb_array_elements(public.mva_preview_reports('queue')) e where e->>'id'=id::text) then raise exception 'queue missing';end if;
 x:=public.mva_preview_reports('moderate',jsonb_build_object('id',id,'revision',rev,'decision','published'));rev:=(x->>'revision')::int;
 perform set_config('request.jwt.claims',cb,true);
 if not exists(select 1 from jsonb_array_elements(public.mva_preview_reports('list')) e where e->>'id'=id::text and e->>'status'='published') then raise exception 'published missing';end if;
 perform public.mva_preview_reports('rate',jsonb_build_object('id',id,'revision',rev,'score',4));
 if not exists(select 1 from jsonb_array_elements(public.mva_preview_reports('list')) e where e->>'id'=id::text and e->>'my_rating'='4') then raise exception 'rating missing';end if;
 perform public.mva_preview_reports('flag',jsonb_build_object('id',id,'revision',rev,'reason','other'));
 perform set_config('request.jwt.claims',cm,true);
 x:=public.mva_preview_reports('moderate',jsonb_build_object('id',id,'revision',rev,'decision','hidden'));rev:=(x->>'revision')::int;
 perform set_config('request.jwt.claims',cb,true);
 if public.mva_preview_reports('list')<>'[]'::jsonb then raise exception 'hidden leaked';end if;
 perform set_config('request.jwt.claims',ca,true);
 x:=public.mva_preview_reports('withdraw',jsonb_build_object('id',id,'revision',rev));rev:=(x->>'revision')::int;
 perform public.mva_preview_reports('delete',jsonb_build_object('id',id,'revision',rev));
 perform set_config('request.jwt.claims',cg,true);
 begin perform public.mva_preview_reports('list');raise exception 'anonymous';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',ca,true);
 RESET ROLE;
 update auth.sessions set not_after=now()-interval '1 minute' where auth.sessions.id=sa;
 SET LOCAL ROLE authenticated;
 begin perform public.mva_preview_reports('list');raise exception 'expired';exception when insufficient_privilege then null;end;
 RESET ROLE;
 update auth.users set raw_app_meta_data='{}'::jsonb where auth.users.id=m;
 SET LOCAL ROLE authenticated;
 perform set_config('request.jwt.claims',cm,true);
 begin perform public.mva_preview_reports('queue');raise exception 'revoked moderator';exception when insufficient_privilege then null;end;
 RESET ROLE;
END $test$;
select true as publication_checks_passed;