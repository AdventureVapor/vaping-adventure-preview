-- Run with candidate in a single transaction ONLY in MVA Migration Test; rollback always.
do $test$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); g uuid:=gen_random_uuid(); u uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); sg uuid:=gen_random_uuid(); su uuid:=gen_random_uuid();
 ca text:=jsonb_build_object('sub',a,'session_id',sa)::text; cb text:=jsonb_build_object('sub',b,'session_id',sb)::text;
 cg text:=jsonb_build_object('sub',g,'session_id',sg)::text; cu text:=jsonb_build_object('sub',u,'session_id',su)::text;
 x jsonb; mid uuid; cid uuid:=gen_random_uuid(); an text:='QA-'||left(a::text,12); bn text:='QA-'||left(b::text,12);
begin
 if has_schema_privilege('authenticated','mva_preview_private','usage') or has_table_privilege('authenticated','mva_preview_private.release_gate','select') or has_function_privilege('anon','public.mva_preview_send_official(uuid,uuid,text,text,text)','execute') then raise exception 'grants';end if;
 insert into auth.users(id,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values (a,now(),'{}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',an)),false),
 (b,now(),'{"mva_community_preview":true}',jsonb_build_object('mva_registration',jsonb_build_object('nickname',bn)),false),
 (g,now(),'{}','{}',true),(u,null,'{}','{}',false);
 insert into auth.sessions(id,user_id,created_at,updated_at) values(sa,a,now(),now()),(sb,b,now(),now()),(sg,g,now(),now()),(su,u,now(),now());
 perform set_config('request.jwt.claims',ca,true);
 begin perform public.mva_preview_community('status');raise exception 'pilot gate failed';exception when insufficient_privilege then null;end;
 update mva_preview_private.release_gate set general_access=true where singleton;
 if public.mva_preview_community('status')->>'active' is distinct from 'false' then raise exception 'automatic activation';end if;
 begin perform public.mva_preview_community('inbox');raise exception 'unactivated';exception when others then if sqlerrm<>'MVA_PROFILE_REQUIRED' then raise;end if;end;
 perform public.mva_preview_community('activate',jsonb_build_object('nickname',an,'confirm',true));
 if public.mva_preview_community('profile')->>'accept_requests' is distinct from 'false' then raise exception 'default opt-in';end if;
 begin perform public.mva_preview_send_official(b,cid,'system','QA','QA');raise exception 'operator bypass';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',cg,true);
 begin perform public.mva_preview_community('status');raise exception 'anonymous';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',cu,true);
 begin perform public.mva_preview_community('status');raise exception 'unconfirmed';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',cb,true);
 perform public.mva_preview_community('activate',jsonb_build_object('nickname',bn,'confirm',true));
 update auth.users set raw_app_meta_data=raw_app_meta_data||'{"mva_preview_message_operator":true}' where id=b;
 x:=public.mva_preview_send_official(a,cid,'system','QA','QA');mid:=(x->>'id')::uuid;
 if (public.mva_preview_send_official(a,cid,'system','QA','QA')->>'id')::uuid is distinct from mid then raise exception 'duplicate official';end if;
 perform set_config('request.jwt.claims',ca,true);
 if not exists(select 1 from jsonb_array_elements(public.mva_preview_community('inbox')) e where e->>'id'=mid::text and e->>'kind'='official') then raise exception 'missing official';end if;
 update auth.sessions set not_after=now()-interval '1 minute' where id=sa;
 begin perform public.mva_preview_community('inbox');raise exception 'expired';exception when insufficient_privilege then null;end;
 update auth.sessions set not_after=null where id=sa;
 update mva_preview_private.release_gate set general_access=false where singleton;
 begin perform public.mva_preview_community('status');raise exception 'rollback gate';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',cb,true);
 if public.mva_preview_community('status')->>'active' is distinct from 'true' then raise exception 'pilot lost';end if;
end $test$;
select true as general_release_checks_passed;