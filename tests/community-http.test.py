#!/usr/bin/env python3
"""Real Supabase Auth + PostgREST test; ONLY for MVA Migration Test.
Supply a private JSON fixture file with url, apikey, accounts {A,B,C}
(each id, email, password, nickname). Pre-seed official messages as described
in docs/community-http-test.md. Never use production or keep credentials in Git.
Fixtures are disposable, and must be cleaned up separately by their exact IDs.
"""
import argparse
import concurrent.futures
import json
import urllib.error
import urllib.request
import uuid

TEST_URL = "https://gnnikcsnqhbuvfjowlmo.supabase.co"
parser = argparse.ArgumentParser()
parser.add_argument("fixtures")
args = parser.parse_args()
with open(args.fixtures, encoding="utf-8") as file:
    cfg = json.load(file)
if cfg["url"] != TEST_URL:
    raise SystemExit("Refusing to target any other project")
accounts = cfg["accounts"]
if set(accounts) != {"A", "B", "C"}:
    raise SystemExit("Exactly three test actors A, B and C are required")
for account in accounts.values():
    if not account["email"].endswith("@example.invalid"):
        raise SystemExit("Only synthetic email addresses allowed")
    uuid.UUID(account["id"])
if len({account["id"] for account in accounts.values()}) != 3:
    raise SystemExit("Test actors must be distinct")
tokens = {}
passed = 0


def http(path, payload=None, token=None, extra=None):
    headers = {"apikey": cfg["apikey"], "Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if extra:
        headers.update(extra)
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(TEST_URL + path, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read()
            return resp.status, json.loads(body) if body else None
    except urllib.error.HTTPError as error:
        body = error.read()
        try:
            content = json.loads(body)
        except ValueError:
            content = {}
        return error.code, content


def check(name, condition):
    global passed
    if not condition:
        raise AssertionError(name)
    passed += 1
    print(f"PASS {passed:02d}: {name}", flush=True)


def rpc_raw(actor, action, payload=None):
    token = tokens[actor]["access_token"] if actor else None
    return http("/rest/v1/rpc/mva_community",
                {"p_action": action, "p_payload": payload or {}}, token)


def rpc(actor, action, payload=None):
    code, body = rpc_raw(actor, action, payload)
    if code != 200:
        raise AssertionError(f"{actor} {action}: HTTP {code}, {body.get('message') if isinstance(body, dict) else ''}")
    return body


def denied(actor, action, payload, expected):
    code, body = rpc_raw(actor, action, payload)
    return code >= 400 and isinstance(body, dict) and body.get("message") == expected


def uid(actor):
    return accounts[actor]["id"]


def target(actor):
    return {"user_id": uid(actor)}


def message(actor, subject="HTTP Test", client_id=None):
    return {"user_id": uid(actor), "client_id": client_id or str(uuid.uuid4()),
            "subject": subject, "body": "Nur synthetische Testnachricht."}


def login(actor):
    a = accounts[actor]
    return actor, http("/auth/v1/token?grant_type=password",
                       {"email": a["email"], "password": a["password"]})


def run():
    code, _ = rpc_raw(None, "counts")
    check("guest RPC denied", code in (401, 403))
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        for actor, (code, body) in executor.map(login, accounts):
            check(f"real password sign-in {actor}", code == 200 and body.get("user", {}).get("id") == uid(actor)
                  and bool(body.get("access_token")) and bool(body.get("refresh_token")))
            tokens[actor] = body
    for actor in accounts:
        code, body = http("/auth/v1/user", token=tokens[actor]["access_token"])
        check(f"Auth user matches token {actor}", code == 200 and body.get("id") == uid(actor))
    check("default privacy off and no nickname", rpc("A", "profile") ==
          {"nickname": None, "accept_requests": False, "read_receipts": False, "email_notifications": False})
    official = rpc("A", "inbox")
    check("official messages arrive before profile creation", len(official) == 2 and all(r["kind"] == "official" for r in official))
    check("other actor sees only its own official message", len(rpc("C", "inbox")) == 1)
    ordinary = next(row for row in official if not row["allow_reply"])
    replyable = next(row for row in official if row["allow_reply"])
    check("other actor cannot open A official message", denied("C", "message", {"id": ordinary["id"]}, "MVA_MESSAGE_NOT_FOUND"))
    check("official message without reply permission cannot be answered", denied("A", "reply_official",
          {"id": ordinary["id"], "client_id": str(uuid.uuid4()), "subject": "Test", "body": "Test"}, "MVA_REPLY_NOT_ALLOWED"))
    reply = rpc("A", "reply_official", {"id": replyable["id"], "client_id": str(uuid.uuid4()), "subject": "Test", "body": "Testantwort"})
    check("allowed official reply appears in sent", any(r["id"] == reply["id"] and r["kind"] == "official_reply" for r in rpc("A", "sent")))
    for name in ("mva_community_official_send", "mva_community_official_replies"):
        payload = ({"p_batch": str(uuid.uuid4()), "p_recipients": [uid("B")], "p_area": "system",
                    "p_subject": "Not allowed", "p_body": "Test", "p_allow_reply": False}
                   if name.endswith("send") else {})
        code, _ = http("/rest/v1/rpc/" + name, payload, tokens["A"]["access_token"])
        check(f"user cannot call {name}", code in (401, 403))
    code, _ = http("/rest/v1/messages?select=id", token=tokens["A"]["access_token"], extra={"Accept-Profile": "mva_community_private"})
    check("private schema is not exposed via REST", code in (401, 403, 404, 406))
    for actor, allow in (("A", False), ("B", True), ("C", True)):
        profile = rpc(actor, "profile_set", {"nickname": accounts[actor]["nickname"], "accept_requests": allow})
        check(f"save profile and privacy {actor}", profile["accept_requests"] is allow)
    results = rpc("B", "search", {"nickname": accounts["A"]["nickname"]})
    check("search reveals only permitted fields, no email", len(results) == 1 and set(results[0]) ==
          {"user_id", "nickname", "accept_requests", "status"} and results[0]["accept_requests"] is False)
    check("opt-out blocks incoming request", denied("B", "request", target("A"), "MVA_CONTACT_UNAVAILABLE"))
    check("cannot send before request", denied("A", "send", message("B"), "MVA_NOT_CONTACT"))
    check("opted-out A can send request", rpc("A", "request", target("B"))["status"] == "outgoing")
    check("outgoing status visible to A", rpc("A", "contacts")[0]["status"] == "outgoing")
    check("incoming status visible to B", rpc("B", "contacts")[0]["status"] == "incoming")
    check("B sees incoming count", rpc("B", "counts")["incoming"] == 1)
    check("C cannot see their relationship", rpc("C", "contacts") == [])
    check("pending A cannot send", denied("A", "send", message("B"), "MVA_NOT_CONTACT"))
    check("pending B cannot send", denied("B", "send", message("A"), "MVA_NOT_CONTACT"))
    check("requester cannot accept own request", denied("A", "accept", target("B"), "MVA_NOT_INCOMING"))
    check("B accepts", rpc("B", "accept", target("A"))["status"] == "accepted")
    check("A sees accepted", rpc("A", "contacts")[0]["status"] == "accepted")
    check("B sees accepted", rpc("B", "contacts")[0]["status"] == "accepted")
    check("B incoming count cleared", rpc("B", "counts")["incoming"] == 0)
    # Concurrent identical resend must produce exactly one stored message.
    payload = message("B")
    payload["sender_id"] = uid("C")  # server must ignore caller-provided sender
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
        first, second = list(executor.map(lambda _: rpc("A", "send", payload), range(2)))
    mid = first["id"]
    check("concurrent identical resend is idempotent", first == second)
    changed = {**payload, "subject": "Different subject"}
    check("changed retry rejected", denied("A", "send", changed, "MVA_IDEMPOTENCY_CONFLICT"))
    binbox = rpc("B", "inbox")
    delivered = [row for row in binbox if row["id"] == mid]
    check("B got exactly one private message with real A sender", len(delivered) == 1 and delivered[0]["sender_id"] == uid("A"))
    check("list omits message body", "body" not in delivered[0])
    check("A has sent message", any(row["id"] == mid for row in rpc("A", "sent")))
    check("C cannot see private message in lists", all(row["id"] != mid for row in rpc("C", "inbox") + rpc("C", "sent")))
    check("C cannot read by guessed id", denied("C", "message", {"id": mid}, "MVA_MESSAGE_NOT_FOUND"))
    check("C cannot delete by guessed id", denied("C", "flag", {"id": mid, "operation": "delete"}, "MVA_MESSAGE_NOT_FOUND"))
    check("C cannot report by guessed id", denied("C", "report_message", {"id": mid, "reason": "Test"}, "MVA_MESSAGE_NOT_FOUND"))
    unread_before = rpc("B", "counts")["unread"]
    detail = rpc("B", "message", {"id": mid})
    check("recipient opens full body", detail["body"] == payload["body"] and bool(detail["read_at"]))
    check("opening decreases unread count", rpc("B", "counts")["unread"] == unread_before - 1)
    check("read receipt hidden by default", rpc("A", "message", {"id": mid})["read_at"] is None)
    rpc("B", "profile_set", {"read_receipts": True})
    check("read receipt shown only when enabled", bool(rpc("A", "message", {"id": mid})["read_at"]))
    check("recipient can mark unread", rpc("B", "flag", {"id": mid, "operation": "unread"})["ok"])
    check("unread count restored", rpc("B", "counts")["unread"] == unread_before)
    response = rpc("B", "send", message("A", "Antwort"))
    check("reverse message reaches A despite A opt-out", any(r["id"] == response["id"] for r in rpc("A", "inbox")))
    check("report accepted from participant", bool(rpc("B", "report_message", {"id": mid, "reason": "Synthetischer Meldetest"})["id"]))
    check("recipient deletion succeeds", rpc("B", "flag", {"id": mid, "operation": "delete"})["ok"])
    check("deleted recipient copy inaccessible", denied("B", "message", {"id": mid}, "MVA_MESSAGE_NOT_FOUND"))
    check("sender copy independently retained", rpc("A", "message", {"id": mid})["id"] == mid)
    check("B blocks A", rpc("B", "block", target("A"))["status"] == "blocked")
    check("block stops A sending", denied("A", "send", message("B"), "MVA_CONTACT_UNAVAILABLE"))
    check("block stops B sending", denied("B", "send", message("A"), "MVA_CONTACT_UNAVAILABLE"))
    check("blocked user absent from search", rpc("A", "search", {"nickname": accounts["B"]["nickname"]}) == [])
    check("blocked user in B list", any(r["user_id"] == uid("A") for r in rpc("B", "blocks")))
    check("official message remains accessible despite block", any(r["kind"] == "official" for r in rpc("B", "inbox")))
    check("B can unblock", rpc("B", "unblock", target("A"))["status"] == "none")
    check("unblock does not restore prior contact", denied("B", "send", message("A"), "MVA_NOT_CONTACT"))
    # Third actor's request/decline and cooldown.
    check("C sends request to B", rpc("C", "request", target("B"))["status"] == "outgoing")
    check("B declines", rpc("B", "decline", target("C"))["status"] == "declined")
    check("decline blocks quick repeat", denied("C", "request", target("B"), "MVA_REQUEST_COOLDOWN"))
    check("declined contact cannot message", denied("C", "send", message("B"), "MVA_NOT_CONTACT"))
    # Auth refresh and logout on genuine Auth sessions.
    code, body = http("/auth/v1/token?grant_type=refresh_token", {"refresh_token": tokens["C"]["refresh_token"]})
    check("real session refresh works", code == 200 and bool(body.get("access_token")))
    tokens["C"] = body
    check("refreshed token authorized", isinstance(rpc("C", "counts"), dict))
    code, _ = http("/auth/v1/logout?scope=global", {}, tokens["C"]["access_token"])
    check("real logout C", code in (200, 204))
    code, _ = http("/auth/v1/token?grant_type=refresh_token", {"refresh_token": tokens["C"]["refresh_token"]})
    check("revoked refresh token cannot refresh", code >= 400)
    code, _ = rpc_raw("C", "counts")
    print("OBSERVATION: existing C access token after logout HTTP", code, flush=True)
    # Supabase access JWTs can remain valid until expiry; release must address policy.
    print(f"RESULT: {passed} HTTP/Auth checks passed before strict session gate", flush=True)
    check("revoked access token denied immediately after logout", code in (401, 403))
    revoked_token = tokens["C"]["access_token"]
    # A fresh login must restore access without resurrecting the old JWT.
    actor, (code, body) = login("C")
    check("fresh login after logout works", code == 200 and body.get("user", {}).get("id") == uid("C"))
    tokens[actor] = body
    check("fresh session can use community", isinstance(rpc("C", "counts"), dict))
    code, body = http("/rest/v1/rpc/mva_community", {"p_action": "counts", "p_payload": {}}, revoked_token)
    check("old token stays rejected after fresh login", code in (401, 403) and body.get("message") == "MVA_AUTH_REQUIRED")
    check("other authenticated user stays authorized", isinstance(rpc("B", "counts"), dict))
    print(f"RESULT: {passed} HTTP/Auth checks passed including strict session gate", flush=True)


try:
    run()
finally:
    for actor, session in tokens.items():
        try:
            code, _ = http("/auth/v1/logout?scope=global", {}, session["access_token"])
            print(f"Test session logout {actor}: HTTP {code}", flush=True)
        except Exception:
            print(f"Test session logout {actor}: failed; manual cleanup required", flush=True)
