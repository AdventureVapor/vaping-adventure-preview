-- Isolated MVA Migration Test only. Bucket created via Storage Dashboard.
-- No service_role changes, public access, object metadata DML, or update/upsert.
create policy "MVA test media read own" on storage.objects for select to authenticated
using (bucket_id='mva-private-media'
  and (select mva_community_private.staging_member())
  and (storage.foldername(name))[1]=(select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]bin$');
create policy "MVA test media insert own" on storage.objects for insert to authenticated
with check (bucket_id='mva-private-media'
  and (select mva_community_private.staging_member())
  and (storage.foldername(name))[1]=(select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]bin$');
create policy "MVA test media delete own" on storage.objects for delete to authenticated
using (bucket_id='mva-private-media'
  and (select mva_community_private.staging_member())
  and (storage.foldername(name))[1]=(select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]bin$');