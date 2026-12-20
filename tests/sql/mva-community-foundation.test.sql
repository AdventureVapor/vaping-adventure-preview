-- MVA Community security integration test. Isolated TEST Supabase project only.
-- Synthetic auth rows, sessions, test messages and claims live inside one transaction; no email is sent.
-- Requires both community foundation and active-session migration.
BEGIN;
CREATE TEMP TABLE community_test_results(label text PRIMARY KEY);
CREATE TEMP TABLE community_test_values(name text PRIMARY KEY,value text);
GRANT SELECT,INSERT,UPDATE ON community_test_results,community_test_values TO anon,authenticated,service_role;

CREATE FUNCTION pg_temp.ok(p_label text,p_condition boolean) RETURNS void LANGUAGE plpgsql SECURITY INVOKER AS $$
BEGIN
 IF p_condition IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAILED: %',p_label; END IF;
 INSERT INTO community_test_results VALUES(p_label);
END $$;
CREATE FUNCTION pg_temp.expect_error(p_label text,p_sql text,p_state text,p_message text DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE actual_state text; actual_message text;
BEGIN
 BEGIN EXECUTE p_sql; EXCEPTION WHEN OTHERS THEN
   GET STACKED DIAGNOSTICS actual_state=RETURNED_SQLSTATE,actual_message=MESSAGE_TEXT;
 END;
 IF actual_state IS DISTINCT FROM p_state OR (p_message IS NOT NULL AND actual_message IS DISTINCT FROM p_message)
 THEN RAISE EXCEPTION 'FAILED: % (expected % %, received % %)',p_label,p_state,p_message,actual_state,actual_message; END IF;
 INSERT INTO community_test_results VALUES(p_label);
END $$;
CREATE FUNCTION pg_temp.actor(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY INVOKER AS $$
BEGIN
 PERFORM set_config('request.jwt.claim.sub',coalesce(p_id::text,''),true);
 PERFORM set_config('request.jwt.claims',CASE WHEN p_id IS NULL THEN '{}' ELSE jsonb_build_object('sub',p_id,'role','authenticated','session_id',replace(p_id::text,'ca110000','ca140000'))::text END,true);
END $$;
GRANT EXECUTE ON FUNCTION pg_temp.ok(text,boolean),pg_temp.expect_error(text,text,text,text),pg_temp.actor(uuid) TO anon,authenticated,service_role;

-- Explicit fixtures, never target any existing account. Rollback at end or on failure.
INSERT INTO auth.users(id,email,email_confirmed_at,aud,role,is_anonymous,created_at,updated_at)
VALUES
 ('ca110000-0000-4000-8000-000000000001','mva-community-a@example.invalid',now(),'authenticated','authenticated',false,now(),now()),
 ('ca110000-0000-4000-8000-000000000002','mva-community-b@example.invalid',now(),'authenticated','authenticated',false,now(),now()),
 ('ca110000-0000-4000-8000-000000000003','mva-community-c@example.invalid',now(),'authenticated','authenticated',false,now(),now()),
 ('ca110000-0000-4000-8000-000000000004','mva-community-d@example.invalid',now(),'authenticated','authenticated',false,now(),now()),
 ('ca110000-0000-4000-8000-000000000005','mva-community-anon@example.invalid',now(),'authenticated','authenticated',true,now(),now()),
 ('ca110000-0000-4000-8000-000000000006','mva-community-unconfirmed@example.invalid',NULL,'authenticated','authenticated',false,now(),now());
-- Session fixtures are restricted to the six synthetic user IDs.
INSERT INTO auth.sessions(id,user_id,created_at,updated_at,not_after)
SELECT replace(id::text,'ca110000','ca140000')::uuid,id,now(),now(),now()+interval '1 hour'
FROM auth.users WHERE id in (
 'ca110000-0000-4000-8000-000000000001','ca110000-0000-4000-8000-000000000002',
 'ca110000-0000-4000-8000-000000000003','ca110000-0000-4000-8000-000000000004',
 'ca110000-0000-4000-8000-000000000005','ca110000-0000-4000-8000-000000000006');
INSERT INTO auth.sessions(id,user_id,created_at,updated_at,not_after)
VALUES ('ca140000-0000-4000-8000-000000000007','ca110000-0000-4000-8000-000000000004',now(),now(),now()-interval '1 second'),
 ('ca140000-0000-4000-8000-000000000008','ca110000-0000-4000-8000-000000000004',now(),now(),NULL);


SET LOCAL ROLE anon;
SELECT pg_temp.expect_error('01 guest RPC denied', $$SELECT public.mva_community('counts')$$,'42501');
SELECT pg_temp.expect_error('02 guest direct table denied', $$SELECT * FROM mva_community_private.messages$$,'42501');
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT pg_temp.actor(NULL);
SELECT pg_temp.expect_error('03 no actor denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000005');
SELECT pg_temp.expect_error('04 anonymous auth denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000006');
SELECT pg_temp.expect_error('05 unconfirmed account denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');

SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.ok('06 default off',public.mva_community('profile')->>'accept_requests'='false');
SELECT pg_temp.ok('07 own nickname saved with off default',public.mva_community('profile_set','{"nickname":"Test-Community-A"}')->>'accept_requests'='false');
SELECT pg_temp.expect_error('08 reserved MVA nickname rejected', $$SELECT public.mva_community('profile_set','{"nickname":"MVA System"}')$$,'22023','MVA_INVALID_NICKNAME');
SELECT pg_temp.expect_error('09 direct message select denied', $$SELECT * FROM mva_community_private.messages$$,'42501');
SELECT pg_temp.expect_error('10 direct message insert denied', $$INSERT INTO mva_community_private.messages(client_id,kind,subject,body) VALUES(gen_random_uuid(),'official','a','b')$$,'42501');
SELECT pg_temp.expect_error('11 official RPC denied to user', $$SELECT public.mva_community_official_send(gen_random_uuid(),ARRAY['ca110000-0000-4000-8000-000000000002'::uuid],'system','fake','fake')$$,'42501');
SELECT pg_temp.expect_error('12 private official RPC denied to user', $$SELECT mva_community_private.deliver_official(gen_random_uuid(),ARRAY['ca110000-0000-4000-8000-000000000002'::uuid],'system','fake','fake',false)$$,'42501');
SELECT pg_temp.expect_error('13 official replies list denied to user', $$SELECT public.mva_community_official_replies()$$,'42501');

SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('14 B opts in',public.mva_community('profile_set','{"nickname":"Test-Community-B","accept_requests":true}')->>'accept_requests'='true');
SELECT pg_temp.expect_error('15 nickname unique ignoring case', $$SELECT public.mva_community('profile_set','{"nickname":"test-community-a"}')$$,'23505','MVA_NICKNAME_TAKEN');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000003');
SELECT pg_temp.ok('16 C opts out',public.mva_community('profile_set','{"nickname":"Test-Community-C","accept_requests":false}')->>'accept_requests'='false');
SELECT pg_temp.ok('17 nickname search minimal',jsonb_array_length(public.mva_community('search','{"nickname":"Test-Community"}'))=2
 AND public.mva_community('search','{"nickname":"Test-Community"}')::text NOT LIKE '%example.invalid%');
SELECT pg_temp.ok('18 opted-out C can request B',public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000002"}')->>'status'='outgoing');
SELECT pg_temp.expect_error('19 sender cannot accept own request', $$SELECT public.mva_community('accept','{"user_id":"ca110000-0000-4000-8000-000000000002"}')$$,'P0001','MVA_NOT_INCOMING');
SELECT pg_temp.expect_error('20 no send while pending', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000002","client_id":"ca120000-0000-4000-8000-000000000001","subject":"test","body":"test"}')$$,'P0001','MVA_NOT_CONTACT');

SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('21 pending incoming count',public.mva_community('counts')->>'incoming'='1');
SELECT pg_temp.expect_error('22 recipient cannot withdraw incoming', $$SELECT public.mva_community('withdraw','{"user_id":"ca110000-0000-4000-8000-000000000003"}')$$,'P0001','MVA_NOT_OUTGOING');
SELECT pg_temp.ok('23 recipient accepts C',public.mva_community('accept','{"user_id":"ca110000-0000-4000-8000-000000000003"}')->>'status'='accepted');
SELECT pg_temp.ok('24 B sees C contact',public.mva_community('contacts')->0->>'status'='accepted');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000003');
SELECT pg_temp.ok('25 C sees B contact',public.mva_community('contacts')->0->>'status'='accepted');

SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.expect_error('26 A cannot request opted-out C', $$SELECT public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000003"}')$$,'P0001','MVA_CONTACT_UNAVAILABLE');
SELECT pg_temp.ok('27 A requests B',public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000002"}')->>'status'='outgoing');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.expect_error('28 reverse send while pending denied', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000001","client_id":"ca120000-0000-4000-8000-000000000001","subject":"test","body":"test"}')$$,'P0001','MVA_NOT_CONTACT');
SELECT pg_temp.ok('29 B accepts opted-out A',public.mva_community('accept','{"user_id":"ca110000-0000-4000-8000-000000000001"}')->>'status'='accepted');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
INSERT INTO community_test_values VALUES('message_ab',public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000002","sender_id":"ca110000-0000-4000-8000-000000000003","client_id":"ca120000-0000-4000-8000-000000000002","subject":"Test","body":"Synthetische Nachricht <script>test</script>"}')->>'id');
SELECT pg_temp.ok('30 sender always auth actor',public.mva_community('sent')->0->>'sender_id'='ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.ok('31 same idempotency key returns original',public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000002","client_id":"ca120000-0000-4000-8000-000000000002","subject":"Test","body":"Synthetische Nachricht <script>test</script>"}')->>'id'=(SELECT value FROM community_test_values WHERE name='message_ab'));
SELECT pg_temp.expect_error('32 conflicting retry rejected', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000002","client_id":"ca120000-0000-4000-8000-000000000002","subject":"Test","body":"different"}')$$,'P0001','MVA_IDEMPOTENCY_CONFLICT');

SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000003');
SELECT pg_temp.ok('33 C inbox and sent contain nothing',jsonb_array_length(public.mva_community('inbox'))=0 AND jsonb_array_length(public.mva_community('sent'))=0);
SELECT pg_temp.expect_error('34 C cannot read foreign message', $$SELECT public.mva_community('message',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab')))$$,'P0001','MVA_MESSAGE_NOT_FOUND');
SELECT pg_temp.expect_error('35 C cannot delete foreign message', $$SELECT public.mva_community('flag',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'operation','delete'))$$,'P0001','MVA_MESSAGE_NOT_FOUND');
SELECT pg_temp.expect_error('36 C cannot report foreign message', $$SELECT public.mva_community('report_message',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'reason','test'))$$,'P0001','MVA_MESSAGE_NOT_FOUND');

SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('37 recipient counts unread',public.mva_community('counts')->>'unread'='1');
SELECT pg_temp.ok('38 recipient reads exact text',public.mva_community('message',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab')))->>'body'='Synthetische Nachricht <script>test</script>');
SELECT pg_temp.ok('39 recipient read updates count',public.mva_community('counts')->>'unread'='0');
SELECT pg_temp.ok('40 recipient can mark unread',public.mva_community('flag',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'operation','unread'))->>'ok'='true');
SELECT pg_temp.ok('41 unread count restored',public.mva_community('counts')->>'unread'='1');
SELECT pg_temp.ok('42 recipient can mark read',public.mva_community('flag',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'operation','read'))->>'ok'='true');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.ok('43 receipt hidden by default',public.mva_community('sent')->0->>'read_at' IS NULL);
SELECT pg_temp.expect_error('44 sender cannot rewrite read status', $$SELECT public.mva_community('flag',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'operation','unread'))$$,'22023','MVA_INVALID_MESSAGE_ACTION');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('45 B enables receipt',public.mva_community('profile_set','{"read_receipts":true}')->>'read_receipts'='true');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.ok('46 opted-in receipt visible',public.mva_community('sent')->0->>'read_at' IS NOT NULL);
SELECT pg_temp.ok('47 sender delete hides own copy',public.mva_community('flag',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'operation','delete'))->>'ok'='true');
SELECT pg_temp.ok('48 sender outbox empty',jsonb_array_length(public.mva_community('sent'))=0);
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('49 B still owns inbox copy',jsonb_array_length(public.mva_community('inbox'))=1);
SELECT pg_temp.ok('50 report own visible message',public.mva_community('report_message',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ab'),'reason','Synthetischer Test'))->>'id' IS NOT NULL);
INSERT INTO community_test_values VALUES('message_ba',public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000001","client_id":"ca120000-0000-4000-8000-000000000003","subject":"Antwort","body":"Test"}')->>'id');
SELECT pg_temp.ok('51 B blocks A',public.mva_community('block','{"user_id":"ca110000-0000-4000-8000-000000000001"}')->>'status'='blocked');
SELECT pg_temp.expect_error('52 blocker cannot send new message', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000001","client_id":"ca120000-0000-4000-8000-000000000004","subject":"test","body":"test"}')$$,'P0001','MVA_CONTACT_UNAVAILABLE');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.expect_error('53 blocked user cannot send', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000002","client_id":"ca120000-0000-4000-8000-000000000004","subject":"test","body":"test"}')$$,'P0001','MVA_CONTACT_UNAVAILABLE');
SELECT pg_temp.ok('54 old messages survive block',jsonb_array_length(public.mva_community('inbox'))=1);
SELECT pg_temp.ok('55 blocked target absent in search',jsonb_array_length(public.mva_community('search','{"nickname":"Test-Community-B"}'))=0);
SELECT pg_temp.ok('56 recipient delete hides own copy',public.mva_community('flag',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='message_ba'),'operation','delete'))->>'ok'='true');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('57 recipient delete preserves sender copy',jsonb_array_length(public.mva_community('sent'))=1);
SELECT pg_temp.ok('58 unblock does not restore contact',public.mva_community('unblock','{"user_id":"ca110000-0000-4000-8000-000000000001"}')->>'status'='none');
SELECT pg_temp.expect_error('59 cannot send after unblock without new acceptance', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000001","client_id":"ca120000-0000-4000-8000-000000000004","subject":"test","body":"test"}')$$,'P0001','MVA_NOT_CONTACT');
SELECT pg_temp.ok('60 remove C contact',public.mva_community('remove','{"user_id":"ca110000-0000-4000-8000-000000000003"}')->>'status'='removed');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000003');
SELECT pg_temp.expect_error('61 request cooldown after removal', $$SELECT public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000002"}')$$,'P0001','MVA_REQUEST_COOLDOWN');
SELECT pg_temp.expect_error('62 removed contact cannot send', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000002","client_id":"ca120000-0000-4000-8000-000000000004","subject":"test","body":"test"}')$$,'P0001','MVA_NOT_CONTACT');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('63 B blocks A again',public.mva_community('block','{"user_id":"ca110000-0000-4000-8000-000000000001"}')->>'status'='blocked');
RESET ROLE;

-- Service-role path: never use this key in a browser. D has no social profile at all.
SET LOCAL ROLE service_role;
SELECT pg_temp.ok('64 official delivery to opted-out/blocked and no-profile users',
 public.mva_community_official_send('ca130000-0000-4000-8000-000000000001',ARRAY['ca110000-0000-4000-8000-000000000001'::uuid,'ca110000-0000-4000-8000-000000000004'::uuid],'system','Systemtest','Synthetische Nachricht')->>'recipients'='2');
SELECT pg_temp.ok('65 official retry idempotent',public.mva_community_official_send('ca130000-0000-4000-8000-000000000001',ARRAY['ca110000-0000-4000-8000-000000000001'::uuid,'ca110000-0000-4000-8000-000000000004'::uuid],'system','Systemtest','Synthetische Nachricht')->>'recipients'='2');
SELECT pg_temp.expect_error('66 bulk cannot allow replies', $$SELECT public.mva_community_official_send('ca130000-0000-4000-8000-000000000002',ARRAY['ca110000-0000-4000-8000-000000000001'::uuid,'ca110000-0000-4000-8000-000000000004'::uuid],'system','a','b',true)$$,'22023','MVA_INVALID_OFFICIAL_MESSAGE');
SELECT pg_temp.ok('67 individual official reply enabled',public.mva_community_official_send('ca130000-0000-4000-8000-000000000003',ARRAY['ca110000-0000-4000-8000-000000000001'::uuid],'education','Individuell','Synthetische Nachricht',true)->>'recipients'='1');
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT pg_temp.ok('68 no-profile D receives official exactly once',jsonb_array_length(public.mva_community('inbox'))=1 AND public.mva_community('inbox')->0->>'kind'='official');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.ok('69 A receives official even blocked and opted out',jsonb_array_length(public.mva_community('inbox'))=2 AND public.mva_community('counts')->>'unread'='2');
INSERT INTO community_test_values SELECT 'official_no_reply',x->>'id' FROM jsonb_array_elements(public.mva_community('inbox')) x WHERE x->>'subject'='Systemtest';
INSERT INTO community_test_values SELECT 'official_reply',x->>'id' FROM jsonb_array_elements(public.mva_community('inbox')) x WHERE x->>'subject'='Individuell';
SELECT pg_temp.expect_error('70 system no reply denied', $$SELECT public.mva_community('reply_official',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='official_no_reply'),'client_id','ca120000-0000-4000-8000-000000000005','subject','a','body','b'))$$,'P0001','MVA_REPLY_NOT_ALLOWED');
SELECT pg_temp.ok('71 official individual reply accepted',public.mva_community('reply_official',jsonb_build_object('id',(SELECT value FROM community_test_values WHERE name='official_reply'),'client_id','ca120000-0000-4000-8000-000000000005','subject','a','body','b'))->>'id' IS NOT NULL);
SELECT pg_temp.ok('72 official reply appears in sent',public.mva_community('sent')->0->>'kind'='official_reply');
RESET ROLE;
SET LOCAL ROLE service_role;
SELECT pg_temp.ok('73 service-only replies view excludes private messages',jsonb_array_length(public.mva_community_official_replies())=1 AND public.mva_community_official_replies()->0->>'subject'='a');
RESET ROLE;

-- Additional state transitions, quota and invalid inputs.
SET LOCAL ROLE authenticated;
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT pg_temp.ok('74 D initializes social profile',public.mva_community('profile_set','{"nickname":"Test-Community-D","accept_requests":true}')->>'accept_requests'='true');
SELECT pg_temp.expect_error('75 string preference rejected', $$SELECT public.mva_community('profile_set','{"accept_requests":"true"}')$$,'22023','MVA_INVALID_SETTING');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.ok('76 A requests D',public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000004"}')->>'status'='outgoing');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT pg_temp.ok('77 D declines A',public.mva_community('decline','{"user_id":"ca110000-0000-4000-8000-000000000001"}')->>'status'='declined');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000001');
SELECT pg_temp.expect_error('78 declined request cannot be retried immediately', $$SELECT public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000004"}')$$,'P0001','MVA_REQUEST_COOLDOWN');
SELECT pg_temp.expect_error('79 declined request cannot send', $$SELECT public.mva_community('send','{"user_id":"ca110000-0000-4000-8000-000000000004","client_id":"ca120000-0000-4000-8000-000000000006","subject":"a","body":"b"}')$$,'P0001','MVA_NOT_CONTACT');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('80 B requests D',public.mva_community('request','{"user_id":"ca110000-0000-4000-8000-000000000004"}')->>'status'='outgoing');
SELECT pg_temp.ok('81 B withdraws its own request',public.mva_community('withdraw','{"user_id":"ca110000-0000-4000-8000-000000000004"}')->>'status'='withdrawn');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT pg_temp.expect_error('82 withdrawn request cannot accept', $$SELECT public.mva_community('accept','{"user_id":"ca110000-0000-4000-8000-000000000002"}')$$,'P0001','MVA_NOT_INCOMING');
SELECT pg_temp.ok('83 report known user',public.mva_community('report_user','{"user_id":"ca110000-0000-4000-8000-000000000001","reason":"Synthetischer Test"}')->>'id' IS NOT NULL);
SELECT pg_temp.expect_error('84 unsupported action denied', $$SELECT public.mva_community('send_official','{}')$$,'22023','MVA_UNKNOWN_ACTION');
SELECT pg_temp.expect_error('85 direct update denied', $$UPDATE mva_community_private.messages SET body='fake'$$,'42501');
SELECT pg_temp.expect_error('86 direct delete denied', $$DELETE FROM mva_community_private.messages$$,'42501');
RESET ROLE;
-- Saturate only a synthetic user's quota, within rollback.
INSERT INTO mva_community_private.rate_limits(user_id,action,bucket,hits)
VALUES ('ca110000-0000-4000-8000-000000000004','search',date_trunc('hour',now()),120)
ON CONFLICT(user_id,action,bucket) DO UPDATE SET hits=120;
SET LOCAL ROLE authenticated;
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT pg_temp.expect_error('87 saturated search quota denied', $$SELECT public.mva_community('search','{"nickname":"Test-Community"}')$$,'P0001','MVA_RATE_LIMIT');
RESET ROLE;
SET LOCAL ROLE service_role;
SELECT pg_temp.expect_error('88 official retry cannot change content', $$SELECT public.mva_community_official_send('ca130000-0000-4000-8000-000000000001',ARRAY['ca110000-0000-4000-8000-000000000004'::uuid],'system','changed','Synthetische Nachricht')$$,'P0001','MVA_IDEMPOTENCY_CONFLICT');
SELECT pg_temp.expect_error('89 unconfirmed official target rejected', $$SELECT public.mva_community_official_send('ca130000-0000-4000-8000-000000000008',ARRAY['ca110000-0000-4000-8000-000000000006'::uuid],'system','test','test')$$,'22023','MVA_INVALID_OFFICIAL_MESSAGE');
RESET ROLE;


-- Additional regression cases for the strict server-side session binding.
SET LOCAL ROLE authenticated;
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT set_config('request.jwt.claims', (auth.jwt()-'session_id')::text,true);
SELECT pg_temp.expect_error('90 no session claim denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT set_config('request.jwt.claims', jsonb_set(auth.jwt(),'{session_id}','"not-a-uuid"')::text,true);
SELECT pg_temp.expect_error('91 malformed session claim denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT set_config('request.jwt.claims', jsonb_set(auth.jwt(),'{session_id}','"ca140000-0000-4000-8000-000000000002"')::text,true);
SELECT pg_temp.expect_error('92 another user session denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT set_config('request.jwt.claims', jsonb_set(auth.jwt(),'{session_id}','"ca140000-0000-4000-8000-000000000099"')::text,true);
SELECT pg_temp.expect_error('93 nonexistent session denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT pg_temp.expect_error('94 direct dispatch also requires active session', $$SELECT mva_community_private.dispatch('counts','{}')$$,'42501','MVA_AUTH_REQUIRED');
SELECT set_config('request.jwt.claims', jsonb_set(auth.jwt(),'{session_id}','"ca140000-0000-4000-8000-000000000007"')::text,true);
SELECT pg_temp.expect_error('95 expired session denied', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT set_config('request.jwt.claims', jsonb_set(auth.jwt(),'{session_id}','"ca140000-0000-4000-8000-000000000008"')::text,true);
SELECT pg_temp.ok('96 own second session without not_after allowed',jsonb_typeof(public.mva_community('counts'))='object');
RESET ROLE;
-- Simulate logout with exact fixture session ID (not any existing user session).
DELETE FROM auth.sessions WHERE id='ca140000-0000-4000-8000-000000000004' AND user_id='ca110000-0000-4000-8000-000000000004';
SET LOCAL ROLE authenticated;
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000004');
SELECT pg_temp.expect_error('97 revoked primary session denies counts', $$SELECT public.mva_community('counts')$$,'42501','MVA_AUTH_REQUIRED');
SELECT pg_temp.expect_error('98 revoked session also denies message mutation', $$SELECT public.mva_community('profile_set','{"nickname":"ShouldNotChange"}')$$,'42501','MVA_AUTH_REQUIRED');
SELECT set_config('request.jwt.claims', jsonb_set(auth.jwt(),'{session_id}','"ca140000-0000-4000-8000-000000000008"')::text,true);
SELECT pg_temp.ok('99 other active own session remains usable',jsonb_typeof(public.mva_community('counts'))='object');
SELECT pg_temp.actor('ca110000-0000-4000-8000-000000000002');
SELECT pg_temp.ok('100 other user session remains usable',jsonb_typeof(public.mva_community('counts'))='object');
RESET ROLE;

-- All results must pass; explicit rollback removes auth rows, sessions, messages, profiles, quotas and reports.
SELECT count(*) AS passed, array_agg(label ORDER BY label) AS tests FROM community_test_results;
ROLLBACK;
