#!/usr/bin/env python3
"""Build player.html (a mate's copy of Postle Engine) from index.html.

The player copy signs in with a username and password and keeps its data in the
player's own account. Every bit of Benny's own data baked into index.html is
removed here, so none of it is ever sent to a player's browser.

Run from the repo root after every change to index.html:
    python3 tools/build_player.py
It fails loudly if index.html has changed shape, rather than leak data.
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text()
s = src


def sub(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f"build_player: expected {count} of {old[:70]!r}, found {n}")
    s = s.replace(old, new)


def empty_array(name):
    """Replace `const NAME=[ ... ];` with `const NAME=[];`, matching brackets outside strings."""
    global s
    start = s.find(f"const {name}=[")
    if start < 0:
        sys.exit(f"build_player: const {name} not found")
    i = s.index("[", start)
    depth, q, k = 0, None, i
    while k < len(s):
        c = s[k]
        if q:
            if c == "\\":
                k += 2
                continue
            if c == q:
                q = None
        elif c in "'\"`":
            q = c
        elif c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                break
        k += 1
    if not s.startswith("];", k) and s[k + 1] != ";":
        sys.exit(f"build_player: could not find the end of {name}")
    s = s[:start] + f"const {name}=[];" + s[k + 2:]


# player mode on
# Player data lives under its own storage names ("pl:..."), so a player copy opened on the
# owner's phone can never mix with, or sync into, the owner's data (and vice versa).
SHIM = ("window.PE_PLAYER=true;(function(){try{var P=Storage.prototype,g=P.getItem,st=P.setItem,rm=P.removeItem,ky=P.key;"
        "var L=window.localStorage,f=function(s,k){return s===L?'pl:'+k:k;};"
        "P.getItem=function(k){return g.call(this,f(this,k));};P.setItem=function(k,v){return st.call(this,f(this,k),v);};"
        "P.removeItem=function(k){return rm.call(this,f(this,k));};"
        "P.key=function(i){var k=ky.call(this,i);return this===L&&k&&k.indexOf('pl:')===0?k.slice(3):(this===L?'__other__':k);};"
        "}catch(e){}})();")
sub("window.PE_SYNC=true;</script>", "window.PE_SYNC=true;" + SHIM + "</script>")

# Benny's data: rounds, Trackman sessions, socials, birdies, handicap history
for name in ("R", "RANGE", "SOCIAL", "BIRDIE_EXTRA"):
    empty_array(name)
s, n = re.subn(r"const HCP_HISTORY=\[[^\n]*?\];", "const HCP_HISTORY=[{before:true,hcp:18}];", s, count=1)
if n != 1:
    sys.exit("build_player: HCP_HISTORY not found")
s, n = re.subn(r"const HCP_FILE=[0-9.]+;[^\n]*", "const HCP_FILE=18; // set your own index in Settings", s, count=1)
if n != 1:
    sys.exit("build_player: HCP_FILE not found")
s, n = re.subn(r"const WEDGE_SEED=\{[^\n]*?\};", "const WEDGE_SEED={};", s, count=1)
if n != 1:
    sys.exit("build_player: WEDGE_SEED not found")
s, n = re.subn(r"const TEE_PLAN=\{[^\n]*?\};", "const TEE_PLAN={};", s, count=1)
if n != 1:
    sys.exit("build_player: TEE_PLAN not found")

# names, handedness and personal coaching context
sub('<h1 id="home-greet">Good morning, Benny</h1>', '<h1 id="home-greet">Good morning</h1>')
sub("}, Benny`;", "}${(()=>{try{const n=localStorage.getItem('pe_player_name');return n?', '+n.charAt(0).toUpperCase()+n.slice(1):'';}catch(e){return '';}})()}`;")
sub("const CLUB_MODEL={'Driver':'Titleist GTS3','3 Wood':'TaylorMade Qi4D','52°':'Titleist Vokey','56°':'Titleist Vokey','IRONS':'Mizuno JPX 925 Forged'};", "const CLUB_MODEL={};")
sub("const TM_KEY='pe_trackman_v1',TM_HAND='L';", "const TM_KEY='pe_trackman_v1',TM_HAND='R';")
sub("Benny is left-handed: closed face / in-to-out path point left for a righty, right for a lefty.", "Face and path follow the player's handedness (TM_HAND).")
sub("traced from Benny's hole screenshots.", "traced from hole screenshots.")
# Benny's own club photos stay out of other players' copies
import re as _re
s=_re.sub(r"const CLUB_PHOTO=\{.*?\};\n", "const CLUB_PHOTO={};\n", s, count=1, flags=_re.S)
assert 'data:image/webp' not in s, 'club photos left in player.html'

sub("left-handed, Pacific GC blue tees. Known leaks: approach proximity, lag putting/3-putts, up-and-down conversion. Currently playing a cut shape and often 2-iron off the tee.", "Pacific GC member.")
sub("Ben Postle (Benny), left-handed golfer, Pacific Golf Club Brisbane. GA handicap ${HCP_CURRENT} (from 18 in April). Goal: break 80 by Christmas${(()=>{try{const h=b80Hit();return h?` (done: ${h.gross} on ${h.label})`:'';}catch(e){return '';}})()}, long term scratch.",
    "Golfer at Pacific Golf Club Brisbane. GA handicap ${HCP_CURRENT}.")
sub(" Uses 2-iron off most tees. Golf Pride reverse taper pistol putter grip, 35 inch putter.", "")
sub("(+ = closed, ball right for him); path near neutral; misses are pull-hooks right from a closed face.", "(+ = right of target).")
sub("'Why does my driver go right?','How do I break 80 by Christmas?'", "'Where am I losing the most shots?','How do I break 80?'")
sub("showing on your right (lead) hand.", "showing on your lead hand.")
sub("Club in your right (lead) hand only, left hand on your chest.", "Club in your lead hand only, other hand on your chest.")
sub("aimed at the left edge so your current right miss works back to the middle.", "aimed at the side of the fairway away from your usual miss.")
sub("mostly with 2-iron.", "lately.")
s = _re.sub(r"const GARMIN_ROUNDS=\[.*?\];\n", "const GARMIN_ROUNDS=[];\n", s, count=1, flags=_re.S)
assert "const GARMIN_ROUNDS=[];" in s, "GARMIN_ROUNDS not stripped"
# the head-to-head mate and his scores are the owner's: players get the view switched off
s = _re.sub(r"const RIVAL=\{.*?\]\};\n", "const RIVAL={name:'',on:false,now:null,rounds:[]};\n", s, count=1, flags=_re.S)
assert "const RIVAL={name:'',on:false" in s, "RIVAL not stripped"
s = _re.sub(r"const DEVICE_FIX=\{.*?\n\};", "const DEVICE_FIX={};", s, count=1, flags=_re.S)
assert "const DEVICE_FIX={};" in s, "DEVICE_FIX not stripped"
s = _re.sub(r"const BAKED_AWAY=\[.*?\n\];", "const BAKED_AWAY=[];", s, count=1, flags=_re.S)
assert "const BAKED_AWAY=[];" in s, "BAKED_AWAY not stripped"
sub("/* phone copies saved with a stale date (the old draft-date bug); the baked rounds r35_19nov and r37_05dec replace them */\nconst SUPERSEDED=new Set(['r35_12nov','r38_28nov']);", "const SUPERSEDED=new Set();")

# guard: nothing personal may survive
leaks = re.findall(r"Benny|Ben Postle|left-handed|JPX|Qi10|Tensei|Golf Pride|r3\d_\d\d[a-z]{3}|swingsync-20", s)
if leaks:
    sys.exit(f"build_player: personal data left in player.html: {sorted(set(leaks))}")

(ROOT / "player.html").write_text(s)
print(f"player.html written ({len(s):,} bytes, index.html {len(src):,})")
