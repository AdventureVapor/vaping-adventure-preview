#!/usr/bin/env python3
"""Verify local-scope logout against isolated test Supabase, using a disposable B fixture.
No production endpoints or personal accounts. Invoke with a private JSON fixture path,
as described in docs/community-http-test.md. No credentials in source or output.
"""
import argparse,json,urllib.request,urllib.error,concurrent.futures
p=argparse.ArgumentParser()
p.add_argument("fixtures")
args=p.parse_args()
with open(args.fixtures,encoding="utf-8") as f: cfg=json.load(f)
if cfg["url"]!="https://gnnikcsnqhbuvfjowlmo.supabase.co":
 raise SystemExit("Refusing to target any other project")
a=cfg["accounts"]["B"]
if not a["email"].endswith("@example.invalid"):
 raise SystemExit("Only synthetic email addresses allowed")
def http(path,payload,token=None):
 h={"apikey":cfg["apikey"],"Content-Type":"application/json"}
 if token: h["Authorization"]="Bearer "+token
 req=urllib.request.Request(cfg["url"]+path,data=json.dumps(payload).encode(),headers=h)
 try:
  with urllib.request.urlopen(req,timeout=30) as r:
   b=r.read()
   return r.status,json.loads(b) if b else {}
 except urllib.error.HTTPError as e:
  return e.code,json.loads(e.read())
def login(_):
 code,data=http("/auth/v1/token?grant_type=password",{"email":a["email"],"password":a["password"]})
 assert code==200 and data["user"]["id"]==a["id"]
 return data
def count(t): return http("/rest/v1/rpc/mva_community",{"p_action":"counts","p_payload":{}},t["access_token"])
def logout(t): return http("/auth/v1/logout?scope=local",{},t["access_token"])
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex: t1,t2=ex.map(login,range(2))
try:
 assert t1["access_token"]!=t2["access_token"]
 print("PASS local test 1: independent sessions for same synthetic user",flush=True)
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  assert all(r[0]==200 for r in ex.map(count,[t1,t2]))
 print("PASS local test 2: both sessions initially work",flush=True)
 assert logout(t1)[0] in (200,204)
 print("PASS local test 3: local scope logout accepted",flush=True)
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex: old,other=ex.map(count,[t1,t2])
 assert old[0] in (401,403) and old[1].get("message")=="MVA_AUTH_REQUIRED"
 print("PASS local test 4: old access JWT immediately rejected",old[0],flush=True)
 assert other[0]==200
 print("PASS local test 5: other session remains active",flush=True)
 code,_=http("/auth/v1/token?grant_type=refresh_token",{"refresh_token":t1["refresh_token"]})
 assert code>=400
 print("PASS local test 6: revoked refresh token rejected",flush=True)
finally:
 for t in (t1,t2):
  try: logout(t)
  except Exception: pass
