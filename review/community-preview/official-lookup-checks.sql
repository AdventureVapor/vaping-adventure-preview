-- Execute with the general-release candidate and official-lookup candidate inside one rolled-back transaction in MVA Migration Test only.
do $test$
declare op uuid:=gen_random_uuid(); target uuid:=gen_random_uuid(); duplicate uuid:=gen_random_uuid(); guest uuid:=gen_random_uuid(); unconfirmed uuid:=gen_random_uuid();
 so uuid:=gen_random_uuid(); st uuid:=gen_random_uuid(); sg uuid:=gen_random_uuid(); su uuid:=gen_random_uuid();
 name text:='QA-'||left(target::text,12); op_name text:='QA-'||left(op::text,12);
 co text:=jsonb_build_object('sub',op,'session_id',so)::text;
 ct text:=jsonb_build_object('sub',target,'session_id',st)::text;
 cg text:=jsonb_build_object('sub',guest,'session_id',sg)::text;
 cu text:=jsonb_build_object('sub',unconfirmed,'session_id',su)::text;
 r jsonb; mid uuid; cid uuid:=gen_random_uuid();
begin
 if has_schema_privilege('authenticated','mva_preview_private','usage') or has_schema_privilege('anon','mva_preview_operator_private','usage') or has_function_privilege('anon','public.mva_preview_official_lookup(text)','execute') or has_function_privilege('anon','mva_preview_operator_private.lookup(text)','execute') or not has_function_privilege('authenticated','public.mva_preview_official_lookup(text)','execute') then raise exception 'grant boundary';end if;
 if (select prosecdef from pg_proc where oid='public.mva_preview_official_lookup(text)'::regprocedure) then raise exception 'public wrapper should be invoker';end if;
 insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values (op,now(),'{"mva_preview_message_operator":true}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',op_name)),false),
 (target,now(),'{}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',name),'mva_preview_message_operator',true),false),
 (guest,now(),'{"mva_preview_message_operator":true}','{}',true),
 (unconfirmed,null,'{"mva_preview_message_operator":true}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',name)),false);
 insert into auth.sessions(id,user_id,created_at,updated_at) values(so,op,now(),now()),(st,target,now(),now()),(sg,guest,now(),now()),(su,unconfirmed,now(),now());
 update mva_preview_private.release_gate set general_access=true where singleton;
 perform set_config('request.jwt.claims','{}',true);
 begin perform public.mva_preview_official_lookup(null);raise exception 'no session accepted';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',ct,true);
 set local role authenticated;
 r:=public.mva_preview_official_lookup(null);
 if r is distinct from '{"operator":false}'::jsonb then raise exception 'normal identity or spoofed role';end if;
 begin perform public.mva_preview_official_lookup(name);raise exception 'normal lookup accepted';exception when insufficient_privilege then null;end;
 begin perform public.mva_preview_send_official(target,cid,'system','QA','QA');raise exception 'normal send accepted';exception when insufficient_privilege then null;end;
 reset role;
 perform set_config('request.jwt.claims',cg,true);
 begin perform public.mva_preview_official_lookup(null);raise exception 'anonymous accepted';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',cu,true);
 begin perform public.mva_preview_official_lookup(null);raise exception 'unconfirmed accepted';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',co,true);
 set local role authenticated;
 if public.mva_preview_official_lookup(null) is distinct from '{"operator":true}'::jsonb then raise exception 'operator status';end if;
 r:=public.mva_preview_official_lookup(' '||upper(name)||' ');
 if r is distinct from jsonb_build_object('operator',true,'recipient_id',target::text,'nickname',name) then raise exception 'exact lookup';end if;
 if public.mva_preview_official_lookup('QA-no-match-'||left(op::text,8)) is distinct from '{"operator":true}'::jsonb then raise exception 'no match';end if;
 reset role;
 insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(duplicate,now(),'{}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',upper(name))),false);
 set local role authenticated;
 if public.mva_preview_official_lookup(name) is distinct from '{"operator":true}'::jsonb then raise exception 'ambiguous nickname';end if;
 reset role;
 update auth.users set email_confirmed_at=null where id=duplicate;
 set local role authenticated;
 mid:=(public.mva_preview_send_official(target,cid,'system','QA official test','Synthetic check')->>'id')::uuid;
 if mid is null or (public.mva_preview_send_official(target,cid,'system','QA official test','Synthetic check')->>'id')::uuid is distinct from mid then raise exception 'idempotency';end if;
 reset role;
 if not exists(select 1 from mva_preview_private.messages where id=mid and recipient_id=target and kind='official' and sender_id is null and official_area='system') then raise exception 'protected sender';end if;
 perform set_config('request.jwt.claims',ct,true);
 set local role authenticated;
 perform public.mva_preview_community('activate',jsonb_build_object('nickname',name,'confirm',true));
 if not exists(select 1 from jsonb_array_elements(public.mva_preview_community('inbox')) e where e->>'id'=mid::text and e->>'kind'='official' and e->>'official_area'='system') then raise exception 'recipient inbox';end if;
 reset role;
 perform set_config('request.jwt.claims',co,true);
 update auth.sessions set not_after=now()-interval '1 minute' where id=so;
 begin perform public.mva_preview_official_lookup(null);raise exception 'expired accepted';exception when insufficient_privilege then null;end;
 update auth.sessions set not_after=null where id=so;
 update auth.users set raw_app_meta_data=raw_app_meta_data-'mva_preview_message_operator' where id=op;
 if public.mva_preview_official_lookup(null) is distinct from '{"operator":false}'::jsonb then raise exception 'revocation not immediate';end if;
 begin perform public.mva_preview_official_lookup(name);raise exception 'revoked lookup accepted';exception when insufficient_privilege then null;end;
 begin perform public.mva_preview_send_official(target,gen_random_uuid(),'system','QA','QA');raise exception 'revoked send accepted';exception when insufficient_privilege then null;end;
end $test$;
select true as official_lookup_checks_passed;
