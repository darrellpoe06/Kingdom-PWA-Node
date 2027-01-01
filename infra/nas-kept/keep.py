#!/usr/bin/env python3
"""Keep the files Darrell sends (DR-2621). Runs on the house storage, Python 3.8, standard library only.

    keep.py key                  print the public key, making the pair the first time
    keep.py keep < parcel        open a locked parcel, keep every original, and put it on his shelf in the app

The parcel comes through a public place, so it is locked to this machine's key. The log is public too: this prints
counts and never a name, a title, a path or an account.
"""

import hashlib
import hmac
import io
import json
import os
import re
import subprocess
import sys
import tarfile
import tempfile
import urllib.error
import urllib.request

HOME = os.environ.get("KEPT_HOME", "/volume1/PoeTech/kept")
KEY = os.path.join(HOME, ".key.pem")
SUPA_ENV = "/volume1/docker/supabase/.env"
STORAGE = "http://127.0.0.1:8800/storage/v1/object/family-documents/"
OWNER = "darrellpoe06@gmail.com"
BIGGEST_ON_SHELF = 50 * 1024 * 1024  # the storage service refuses more (FILE_SIZE_LIMIT)
MAGIC = b"KEPT1\n"
SHELVES = ("identity", "home", "money", "insurance", "vehicle", "school", "faith", "health-admin", "work", "legacy", "other")


def run(args, data=None):
    p = subprocess.run(args, input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=600)
    if p.returncode:
        raise RuntimeError("{} failed ({})".format(os.path.basename(args[0]), p.returncode))
    return p.stdout


def public_key():
    os.makedirs(HOME, mode=0o700, exist_ok=True)
    if not os.path.exists(KEY):
        old = os.umask(0o077)
        run(["openssl", "genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:3072", "-out", KEY])
        os.umask(old)
    return run(["openssl", "pkey", "-in", KEY, "-pubout"]).decode()


def open_parcel(raw, key=KEY):
    """MAGIC, 2 bytes of length, the locked word, 32 bytes of seal, then the locked tar. Refuses a parcel that was touched."""
    if not raw.startswith(MAGIC):
        raise ValueError("that is not a parcel")
    at = len(MAGIC)
    n = int.from_bytes(raw[at : at + 2], "big")
    locked, seal, body = raw[at + 2 : at + 2 + n], raw[at + 2 + n : at + 34 + n], raw[at + 34 + n :]
    oaep = ["-pkeyopt", "rsa_padding_mode:oaep", "-pkeyopt", "rsa_oaep_md:sha256"]
    with tempfile.TemporaryDirectory(dir=os.path.dirname(key)) as d:
        with open(os.path.join(d, "w"), "wb") as f:
            f.write(locked)
        word = run(["openssl", "pkeyutl", "-decrypt", "-inkey", key, "-in", os.path.join(d, "w")] + oaep)
        if len(word) != 80:
            raise ValueError("the parcel was locked to another key")
        if not hmac.compare_digest(hmac.new(word[48:], body, hashlib.sha256).digest(), seal):
            raise ValueError("the parcel was changed on the way")
        return run(["openssl", "enc", "-d", "-aes-256-cbc", "-K", word[:32].hex(), "-iv", word[32:48].hex()], body)


def plain_name(name):
    name = re.sub(r"[^A-Za-z0-9 ._()-]", "_", os.path.basename(str(name))).strip(" .")
    return name[-120:] or "file"


def read_tar(raw):
    """The list and the bytes, every file checked against its own fingerprint."""
    with tarfile.open(fileobj=io.BytesIO(raw)) as t:
        files = {m.name: t.extractfile(m).read() for m in t.getmembers() if m.isfile()}
    told = json.loads(files["list.json"].decode())
    out = []
    for x in told:
        data = files[x["at"]]
        if hashlib.sha256(data).hexdigest() != x["sha256"]:
            raise ValueError("a file did not arrive whole")
        if x.get("shelf") not in SHELVES:
            raise ValueError("no such shelf")
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", str(x.get("date"))):
            raise ValueError("a file has no date")
        out.append((x, data))
    return out


def keep_original(x, data):
    """Written once under its day. The same file again is left alone; a different file with that name gets its own."""
    folder = os.path.join(HOME, x["date"][:4], x["date"])
    os.makedirs(folder, mode=0o700, exist_ok=True)
    name = plain_name(x["name"])
    path = os.path.join(folder, name)
    if os.path.exists(path):
        with open(path, "rb") as f:
            if hashlib.sha256(f.read()).hexdigest() == x["sha256"]:
                return path, False
        path = os.path.join(folder, x["sha256"][:8] + "-" + name)
    with open(path + ".part", "wb") as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    os.replace(path + ".part", path)
    return path, True


def secret(name):
    out = run(["sudo", "-n", "grep", "^" + name + "=", SUPA_ENV]).decode().splitlines()
    if not out:
        raise RuntimeError("the house has no " + name)
    return out[0].split("=", 1)[1].strip().strip("'\"")


def sql(text, password):
    # The password goes in the child's environment, never on a command line another person could list.
    docker = next((p for p in ("/usr/local/bin/docker", "/usr/bin/docker") if os.path.exists(p)), "docker")
    cmd = ["sudo", "-n", docker, "exec", "-i", "supabase-db", "sh", "-c"]
    cmd += ["read -r PGPASSWORD; export PGPASSWORD; exec psql -h 127.0.0.1 -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -qAt"]
    return run(cmd, (password + "\n" + text).encode()).decode().strip()


def lit(v):
    return "NULL" if v is None else "'" + str(v).replace("'", "''") + "'"


OWNER_SQL = """
SELECT o.id || ' ' || m.instance_id
  FROM auth.users u
  LEFT JOIN public.person_links l ON l.door_user = u.id
  JOIN auth.users o ON o.id = coalesce(l.primary_user, u.id)
  JOIN public.instance_members m ON m.user_id = o.id
  JOIN public.instances i ON i.id = m.instance_id AND i.slug = 'poe-family'
 WHERE u.email = {} LIMIT 1;
"""


def slug_of(x):
    base = re.sub(r"[^a-z0-9]+", "-", x["title"].lower()).strip("-")[:40] or "file"
    return "{}-{}".format(base, x["sha256"][:10])


def row_sql(x, owner, instance, kept_at, stored):
    cols = {
        "instance_id": instance,
        "created_by": owner,
        "slug": slug_of(x),
        "category": x["shelf"],
        "label": x["title"],
        "date_of": x["date"],
        "note": x.get("note") or None,
        "where_filed": "House storage: " + os.path.relpath(kept_at, os.path.dirname(HOME)),
        "file_name": plain_name(x["name"]),
        "file_size": x["size"],
        "storage_path": stored,
    }
    # Private to him, as every paper on that shelf starts (0201). A second send of the same file changes nothing he has edited since.
    return "INSERT INTO public.family_documents ({}) VALUES ({}) ON CONFLICT (created_by, slug) DO NOTHING RETURNING 1;".format(
        ", ".join(cols), ", ".join(lit(v) for v in cols.values())
    )


def put_on_shelf(path, data, kind, key):
    req = urllib.request.Request(STORAGE + path, data=data, method="POST")
    for k, v in (("Authorization", "Bearer " + key), ("apikey", key), ("Content-Type", kind), ("x-upsert", "true")):
        req.add_header(k, v)
    try:
        urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        raise RuntimeError("the app's storage said {}".format(e.code))


def keep(raw):
    files = read_tar(open_parcel(raw))
    kept = [keep_original(x, data) for x, data in files]  # the originals first: whatever happens next, nothing is lost
    print("originals: {} kept, {} already here".format(sum(1 for _, new in kept if new), sum(1 for _, new in kept if not new)))
    password, key = secret("POSTGRES_PASSWORD"), secret("SERVICE_ROLE_KEY")
    who = sql(OWNER_SQL.format(lit(OWNER)), password).split()
    if len(who) != 2:
        raise RuntimeError("his place in the app was not found; the originals are kept")
    new = with_file = 0
    for (x, data), (path, _) in zip(files, kept):
        stored = None
        if x["size"] <= BIGGEST_ON_SHELF:
            ext = os.path.splitext(plain_name(x["name"]))[1].lower()[:8] or ".bin"
            stored = "{}/{}{}".format(who[0], slug_of(x), ext)
            put_on_shelf(stored, data, x.get("type") or "application/octet-stream", key)
            with_file += 1
        new += sql(row_sql(x, who[0], who[1], path, stored), password) == "1"
    listed = ", ".join(lit(slug_of(x)) for x, _ in files)
    there = sql("SELECT count(*) FROM public.family_documents WHERE created_by = {} AND slug IN ({});".format(lit(who[0]), listed), password)
    print("on his shelf: {} of {} ({} new, {} open in the app)".format(there, len(files), new, with_file))
    return 0 if int(there) == len(files) else 1


if __name__ == "__main__":
    try:
        if sys.argv[1:] == ["key"]:
            print(public_key())
        elif sys.argv[1:] == ["keep"]:
            sys.exit(keep(sys.stdin.buffer.read()))
        else:
            sys.exit(__doc__)
    except (RuntimeError, ValueError, KeyError) as err:
        print("NOT DONE: {}".format(err))
        sys.exit(1)
