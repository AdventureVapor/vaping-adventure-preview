do $change$
declare
 fn regprocedure := 'mva_preview_private.dispatch(text,jsonb)'::regprocedure;
 src text := pg_get_functiondef(fn);
 before_text text := $old$RAISE EXCEPTION 'MVA_REQUEST_COOLDOWN' USING ERRCODE='P0001';$old$;
 after_text text := $new$RAISE EXCEPTION 'MVA_REQUEST_COOLDOWN:%', ceil(extract(epoch from (r.updated_at + interval '24 hours' - now())))::integer USING ERRCODE='P0001';$new$;
begin
 if array_length(string_to_array(src,before_text),1) <> 2 then raise exception 'Unexpected cooldown definition'; end if;
 execute replace(src,before_text,after_text);
 if has_function_privilege('authenticated',fn,'execute') or has_function_privilege('anon',fn,'execute') then raise exception 'Private function grant changed'; end if;
end $change$;
