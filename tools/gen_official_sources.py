#!/usr/bin/env python3
"""Rebuild the complete list of government sources on official-sources.html.

Scans every page of the site for links to .gov.au websites and writes one
row per government website: its name (the link text used most often on the
site), its address, and the LittleGumTree pages that use it. The list sits between
the <!--SRC:all--> and <!--/SRC:all--> markers, so the hand-written intro
above it stays as it is. Run from the site root: python3 tools/gen_official_sources.py
"""
import collections, html, os, re, sys
from html.parser import HTMLParser
from urllib.parse import urlparse

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
PAGE = os.path.join(ROOT, 'official-sources.html')
SKIP = {'official-sources.html', '404.html'}
STATES = [('nsw', 'New South Wales'), ('vic', 'Victoria'), ('qld', 'Queensland'),
          ('wa', 'Western Australia'), ('sa', 'South Australia'), ('tas', 'Tasmania'),
          ('act', 'Australian Capital Territory'), ('nt', 'Northern Territory')]
NAMES = {
    'accc.gov.au': 'Australian Competition and Consumer Commission (ACCC)',
    'servicesaustralia.gov.au': 'Services Australia (Medicare, Centrelink, Child Support)',
    'operational.servicesaustralia.gov.au': 'Services Australia operational guides',
    'scamwatch.gov.au': 'Scamwatch (ACCC)', 'moneysmart.gov.au': 'Moneysmart (ASIC)',
    'fairwork.gov.au': 'Fair Work Ombudsman', 'ato.gov.au': 'Australian Taxation Office (ATO)',
    'nsw.gov.au': 'NSW Government', 'immi.homeaffairs.gov.au': 'Department of Home Affairs (visas and citizenship)',
    'energy.gov.au': 'energy.gov.au (Australian Government)', 'qld.gov.au': 'Queensland Government',
    'sa.gov.au': 'South Australian Government', 'energymadeeasy.gov.au': 'Energy Made Easy (Australian Energy Regulator)',
    'ppsr.gov.au': 'Personal Property Securities Register (PPSR)', 'wa.gov.au': 'WA Government',
    'healthdirect.gov.au': 'healthdirect Australia', 'health.gov.au': 'Department of Health, Disability and Ageing',
    'cer.gov.au': 'Clean Energy Regulator', 'asic.gov.au': 'Australian Securities and Investments Commission (ASIC)',
    'business.gov.au': 'business.gov.au', 'tisnational.gov.au': 'TIS National (free interpreters)',
    'agriculture.gov.au': 'Department of Agriculture, Fisheries and Forestry (biosecurity)',
    'infrastructure.gov.au': 'Department of Infrastructure and Transport', 'education.gov.au': 'Department of Education',
    'vic.gov.au': 'Victorian Government', 'act.gov.au': 'ACT Government', 'ndis.gov.au': 'National Disability Insurance Scheme (NDIS)',
    'apra.gov.au': 'Australian Prudential Regulation Authority (APRA)', 'aec.gov.au': 'Australian Electoral Commission',
    'triplezero.gov.au': 'Triple Zero (000)', 'pbs.gov.au': 'Pharmaceutical Benefits Scheme (PBS)',
    'safeworkaustralia.gov.au': 'Safe Work Australia', 'studyassist.gov.au': 'StudyAssist (HELP loans)',
    'ahpra.gov.au': 'Ahpra (health practitioner register)', 'australianapprenticeships.gov.au': 'Australian Apprenticeships',
    'acma.gov.au': 'Australian Communications and Media Authority (ACMA)', 'ag.gov.au': "Attorney-General's Department",
    'familyrelationships.gov.au': 'Family Relationships Online', 'fcfcoa.gov.au': 'Federal Circuit and Family Court of Australia',
    'ombudsman.gov.au': 'Commonwealth Ombudsman', 'carergateway.gov.au': 'Carer Gateway',
    'dewr.gov.au': 'Department of Employment and Workplace Relations', 'aer.gov.au': 'Australian Energy Regulator',
    'humanrights.gov.au': 'Australian Human Rights Commission', 'acecqa.gov.au': 'ACECQA (child care quality)',
    'usi.gov.au': 'Unique Student Identifier (USI)', 'studyaustralia.gov.au': 'Study Australia',
    'oaic.gov.au': 'Office of the Australian Information Commissioner', 'deathnotification.gov.au': 'Australian Death Notification Service',
    'nationalepa.gov.au': 'National Environmental Protection Agency', 'ablis.business.gov.au': 'ABLIS (business licences)',
    'usa.embassy.gov.au': 'Australian Embassy, United States', 'aiatsis.gov.au': 'AIATSIS', 'niaa.gov.au': 'National Indigenous Australians Agency',
    'austrac.gov.au': 'AUSTRAC', 'training.gov.au': 'training.gov.au', 'apprenticeships.gov.au': 'Australian Apprenticeships',
    'rba.gov.au': 'Reserve Bank of Australia', 'asqa.gov.au': 'Australian Skills Quality Authority (ASQA)',
    'digitalhealth.gov.au': 'Australian Digital Health Agency (My Health Record)', 'donatelife.gov.au': 'DonateLife',
    'mara.gov.au': 'Office of the Migration Agents Registration Authority', 'asbfeo.gov.au': 'Australian Small Business and Family Enterprise Ombudsman',
    'fcs.gov.au': 'Financial Claims Scheme', 'harmony.gov.au': 'Harmony Week', 'translating.homeaffairs.gov.au': 'Free Translating Service (Home Affairs)',
    'indigenous.gov.au': 'indigenous.gov.au', 'medicarementalhealth.gov.au': 'Medicare Mental Health', 'tga.gov.au': 'Therapeutic Goods Administration',
    'ncsr.gov.au': 'National Cancer Screening Register', 'disabilitygateway.gov.au': 'Disability Gateway',
    'donotcall.gov.au': 'Do Not Call Register', 'greenvehicleguide.gov.au': 'Green Vehicle Guide',
    'parksaustralia.gov.au': 'Parks Australia', 'education.nsw.gov.au': 'NSW Department of Education',
    'planningportal.nsw.gov.au': 'NSW Planning Portal', 'rfs.nsw.gov.au': 'NSW Rural Fire Service', 'sira.nsw.gov.au': 'State Insurance Regulatory Authority (NSW)',
    'health.nsw.gov.au': 'NSW Health', 'environment.nsw.gov.au': 'NSW Environment and Heritage', 'resourcesregulator.nsw.gov.au': 'NSW Resources Regulator',
    'myetoll.transport.nsw.gov.au': 'Transport for NSW E-Toll', 'consumer.vic.gov.au': 'Consumer Affairs Victoria',
    'legalaid.vic.gov.au': 'Victoria Legal Aid', 'vcat.vic.gov.au': 'Victorian Civil and Administrative Tribunal (VCAT)',
    'multiculturalcommission.vic.gov.au': 'Victorian Multicultural Commission', 'service.vic.gov.au': 'Service Victoria',
    'rtba.vic.gov.au': 'Residential Tenancies Bond Authority (Victoria)', 'housing.vic.gov.au': 'Homes Victoria',
    'traffic.vicroads.vic.gov.au': 'VicTraffic', 'services.dffh.vic.gov.au': 'Victorian Department of Families, Fairness and Housing',
    'bawbawshire.vic.gov.au': 'Baw Baw Shire Council', 'rta.qld.gov.au': 'Residential Tenancies Authority (Queensland)',
    'education.qld.gov.au': 'Queensland Department of Education', 'legalaid.qld.gov.au': 'Legal Aid Queensland',
    'qcat.qld.gov.au': 'Queensland Civil and Administrative Tribunal (QCAT)', 'bpeq.qld.gov.au': 'Board of Professional Engineers of Queensland',
    'maic.qld.gov.au': 'Motor Accident Insurance Commission (Queensland)', 'tmr.qld.gov.au': 'Queensland Department of Transport and Main Roads',
    'qldtraffic.qld.gov.au': 'QLDTraffic', 'transport.wa.gov.au': 'Department of Transport WA', 'consumerprotection.wa.gov.au': 'WA Consumer Protection',
    'legalaid.wa.gov.au': 'Legal Aid WA', 'sat.justice.wa.gov.au': 'State Administrative Tribunal (WA)',
    'energyandwater.ombudsman.wa.gov.au': 'Energy and Water Ombudsman WA', 'icwa.wa.gov.au': 'Insurance Commission of WA',
    'fuelwatch.wa.gov.au': 'FuelWatch (WA)', 'concessions.wa.gov.au': 'WA concessions', 'education.sa.gov.au': 'SA Department for Education',
    'lsc.sa.gov.au': 'Legal Services Commission of SA', 'sacat.sa.gov.au': 'South Australian Civil and Administrative Tribunal (SACAT)',
    'housing.sa.gov.au': 'SA Housing Authority', 'service.tas.gov.au': 'Service Tasmania', 'decyp.tas.gov.au': 'Tasmanian Department for Education, Children and Young People',
    'legalaid.tas.gov.au': 'Legal Aid Tasmania', 'tascat.tas.gov.au': 'Tasmanian Civil and Administrative Tribunal (TASCAT)',
    'platesplus.tas.gov.au': 'Plates Plus (Tasmania learner drivers)', 'maib.tas.gov.au': 'Motor Accidents Insurance Board (Tasmania)',
    'accesscanberra.act.gov.au': 'Access Canberra', 'education.act.gov.au': 'ACT Education Directorate',
    'acat.act.gov.au': 'ACT Civil and Administrative Tribunal (ACAT)', 'nt.gov.au': 'Northern Territory Government',
    'education.nt.gov.au': 'NT Department of Education', 'legalaid.nt.gov.au': 'Northern Territory Legal Aid Commission',
    'ntcat.nt.gov.au': 'NT Civil and Administrative Tribunal (NTCAT)', 'tas.gov.au': 'Tasmanian Government',
    'revenue.act.gov.au': 'ACT Revenue Office', 'dss.gov.au': 'Department of Social Services', 'dfat.gov.au': 'Department of Foreign Affairs and Trade',
    'industry.gov.au': 'Department of Industry, Science and Resources', 'dcceew.gov.au': 'Department of Climate Change, Energy, the Environment and Water',
    'abs.gov.au': 'Australian Bureau of Statistics', 'austrade.gov.au': 'Austrade', 'download.asic.gov.au': 'ASIC publications',
    'service.asic.gov.au': 'ASIC registers', 'abr.business.gov.au': 'ABN Lookup', 'abr.gov.au': 'Australian Business Register',
    'my.gov.au': 'myGov', 'commerce.wa.gov.au': 'WA Department of Energy, Mines, Industry Regulation and Safety',
    'hpw.qld.gov.au': 'Queensland Department of Housing', 'premier.vic.gov.au': 'Premier of Victoria', 'budget.vic.gov.au': 'Victorian Budget',
    'ministers.dewr.gov.au': 'Minister for Employment and Workplace Relations', 'ministers.treasury.gov.au': 'Treasury ministers',
    'pm.gov.au': 'Prime Minister of Australia', 'guides.slv.vic.gov.au': 'State Library Victoria',
    'cityofsydney.nsw.gov.au': 'City of Sydney', 'hawkesbury.nsw.gov.au': 'Hawkesbury City Council', 'portstephens.nsw.gov.au': 'Port Stephens Council',
    'randwick.nsw.gov.au': 'Randwick City Council', 'melbourne.vic.gov.au': 'City of Melbourne', 'api.nsw.gov.au': 'API NSW',
    'discover.data.vic.gov.au': 'DataVic', 'ai.gov.au': 'ai.gov.au', 'tac.vic.gov.au': 'Transport Accident Commission (TAC)', 'australia.gov.au': 'australia.gov.au',
}
GENERIC = re.compile(r'^(here|this|link|website|site|source|official source|where we found it|official site|official website|more|read more|visit|'
                     r'open|go|check|learn more|find out more|apply|apply online|start|details|info|'
                     r'https?://\S+|www\.\S+|[\w.-]+\.gov\.au\S*)$', re.I)


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title, self.in_title, self.cur, self.links = '', False, None, []

    def handle_starttag(self, tag, attrs):
        if tag == 'title':
            self.in_title = True
        elif tag == 'a':
            href = dict(attrs).get('href') or ''
            if href.startswith('http'):
                self.cur = [href, '']

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        elif tag == 'a' and self.cur:
            self.links.append((self.cur[0], ' '.join(self.cur[1].split())))
            self.cur = None

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.cur is not None:
            self.cur[1] += data


def host_of(url):
    try:
        h = (urlparse(url).hostname or '').lower()
    except ValueError:
        return ''
    return h if h == 'gov.au' or h.endswith('.gov.au') else ''


def jurisdiction(host):
    bare = host[4:] if host.startswith('www.') else host
    if bare == 'nt.gov.au':
        return 'nt'
    for code, _ in STATES:
        if bare.endswith('.' + code + '.gov.au'):
            return code
    return 'au'


names = collections.defaultdict(collections.Counter)
origins = collections.defaultdict(collections.Counter)
pages = collections.defaultdict(dict)
for fn in sorted(os.listdir(ROOT)):
    if not fn.endswith('.html') or fn in SKIP:
        continue
    with open(os.path.join(ROOT, fn), encoding='utf-8', errors='replace') as f:
        p = Links()
        p.feed(f.read())
    title = ' '.join(p.title.split()).split(' | ')[0].strip() or fn
    for href, text in p.links:
        h = host_of(href)
        if not h:
            continue
        key = h[4:] if h.startswith('www.') else h
        origins[key][h] += 1
        text = text.replace('\u2197', '').strip()
        if text and not GENERIC.match(text) and len(text) <= 70:
            names[key][text] += 1
        pages[key][fn] = title

def label(key):
    if key in NAMES:
        return NAMES[key]
    if names[key]:
        return names[key].most_common(1)[0][0].split(':')[0].strip()
    return key


def row(key):
    used = sorted(pages[key].items(), key=lambda kv: kv[1].lower())
    more = ''
    if len(used) > 4:
        more = f' and {len(used) - 4} more'
        used = used[:4]
    used_html = ', '.join(f'<a href="{fn}">{html.escape(t)}</a>' for fn, t in used) + more
    url = 'https://' + origins[key].most_common(1)[0][0]
    return (f'<tr><th scope="row"><a href="{url}" target="_blank" rel="noopener">{html.escape(label(key))}</a>'
            f'<br><span class="mut">{url}</span></th><td>{used_html}</td></tr>')


groups = collections.defaultdict(list)
for key in pages:
    groups[jurisdiction(key)].append(key)

total = len(pages)
out = [f'<!--SRC:all--><h2 id="all-sources">Every government source used in LittleGumTree ({total} websites)</h2>',
       '<p class="note">This list is made from the links in every LittleGumTree page, so it covers every piece of '
       'government information in the app. Tap a website to open it, or tap a page to see the guide that uses it.</p>']
order = [('au', 'Australian Government')] + STATES
for code, name in order:
    keys = sorted(groups.get(code, []), key=lambda k: (-len(pages[k]), label(k).lower()))
    if not keys:
        continue
    out.append(f'<h3>{name} ({len(keys)})</h3>')
    out.append('<div class="scroll src-stack"><table class="rates"><thead><tr><th scope="col">Official source</th>'
               '<th scope="col">Used on these LittleGumTree pages</th></tr></thead><tbody>')
    out.extend(row(k) for k in keys)
    out.append('</tbody></table></div>')
out.append('<!--/SRC:all-->')
block = '\n'.join(out)

with open(PAGE, encoding='utf-8') as f:
    src = f.read()
if '<!--SRC:all-->' in src:
    src = re.sub(r'<!--SRC:all-->.*?<!--/SRC:all-->', lambda m: block, src, flags=re.S)
else:
    anchor = '<h2>How we use these sources</h2>'
    if anchor not in src:
        sys.exit('marker not found in official-sources.html')
    src = src.replace(anchor, block + '\n' + anchor, 1)
with open(PAGE, 'w', encoding='utf-8') as f:
    f.write(src)
print(f'{total} government websites written to official-sources.html')
for code, name in order:
    print(f'  {name}: {len(groups.get(code, []))}')
