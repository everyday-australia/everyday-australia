#!/usr/bin/env python3
"""Check a Google Play description against the government sites Sleepy Possum links to.

Usage: python3 check_play_description.py <site_folder> <description.txt>

Passes only when the description:
- is 4000 characters or fewer
- opens with a not-a-government disclaimer
- links the full list page (official-sources.html)
- names every federal government host that 10 or more Sleepy Possum pages link to
- names each state and territory portal (state agencies are covered by the
  portal plus the full list page, since 4000 characters can't hold all 330)
"""
import re, sys, os, collections
from html.parser import HTMLParser

site, desc_path = sys.argv[1], sys.argv[2]
desc = open(desc_path, encoding='utf-8').read()

class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.hosts = set()
    def handle_starttag(self, tag, attrs):
        if tag != 'a': return
        href = dict(attrs).get('href') or ''
        m = re.match(r'https?://([^/?#]+)', href)
        if m and m.group(1).lower().endswith('.gov.au'):
            self.hosts.add(re.sub(r'^www\.', '', m.group(1).lower()))

pages = collections.Counter()
for f in os.listdir(site):
    if not f.endswith('.html') or f in ('official-sources.html', '404.html'): continue
    p = Links(); p.feed(open(os.path.join(site, f), encoding='utf-8', errors='ignore').read())
    pages.update(p.hosts)

desc_hosts = {re.sub(r'^www\.', '', h.lower()) for h in re.findall(r'https?://([^/\s,]+)', desc)}
problems = []
if len(desc) > 4000: problems.append(f'Too long: {len(desc)} of 4000 characters')
if not re.match(r'\s*NOT A GOVERNMENT APP', desc): problems.append('Does not open with "NOT A GOVERNMENT APP" disclaimer')
if 'aussteps.com/official-sources.html' not in desc: problems.append('Missing link to https://aussteps.com/official-sources.html')
if re.search(r'all \d+ government', desc): problems.append('Has a fixed count of sites; it goes stale when pages are added')
STATE = re.compile(r'(^|\.)(nsw|vic|qld|wa|sa|tas|act|nt)\.gov\.au$')
missing = [(h, n) for h, n in pages.most_common() if n >= 10 and not STATE.search(h) and h not in desc_hosts]
for portal in ('nsw.gov.au','vic.gov.au','qld.gov.au','wa.gov.au','sa.gov.au','tas.gov.au','act.gov.au','nt.gov.au'):
    if portal not in desc_hosts: problems.append(f'State portal missing: {portal}')
for h, n in missing: problems.append(f'Not in description: {h} (linked from {n} pages)')

print(f'{len(pages)} government sites linked from the site; description names {len(desc_hosts & set(pages))}; {len(desc)} characters')
print('PASS' if not problems else 'FIX:\n- ' + '\n- '.join(problems))
sys.exit(1 if problems else 0)
