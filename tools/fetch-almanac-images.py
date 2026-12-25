#!/usr/bin/env python3
"""Download curated Physics Almanac thumbnails from Wikipedia/Wikimedia.
Run only when refreshing packaged images. It writes attribution metadata JSON.
"""
from __future__ import annotations
import html, io, json, re, time
from pathlib import Path
from urllib.parse import unquote, urlparse
import requests
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets'/'almanac'
OUT.mkdir(parents=True,exist_ok=True)
UA='PhysicsLab-Education/1.0 (curated educational almanac; contact site owner)'
S=requests.Session();S.headers.update({'User-Agent':UA})
def get(url,**kwargs):
    for attempt in range(5):
        r=S.get(url,**kwargs)
        if r.status_code not in (429,500,502,503,504): return r
        time.sleep(1.5*(attempt+1))
    return r
# date: (Wikipedia page, meaningful alt text)
PAGES={
'01-07':('Galilean_moons','Jupiter and its four large Galilean moons Io, Europa, Ganymede and Callisto'),
'01-08':('Stephen_Hawking','Portrait of physicist Stephen Hawking'),
'01-31':('Explorer_1','Explorer 1 satellite and its launch vehicle'),
'02-11':('Thomas_Edison','Portrait of inventor Thomas Edison'),
'02-14':('Pale_Blue_Dot','Earth appearing as a tiny pale blue point in a Voyager 1 image'),
'02-15':('Galileo_Galilei','Portrait of Galileo Galilei'),
'02-28':('C._V._Raman','Portrait of Indian physicist C. V. Raman'),
'03-14':('Albert_Einstein','Portrait of Albert Einstein'),
'03-16':('Robert_H._Goddard','Robert Goddard with an early liquid-fuelled rocket'),
'04-12':('Yuri_Gagarin','Portrait of cosmonaut Yuri Gagarin'),
'04-14':('Christiaan_Huygens','Portrait of Christiaan Huygens'),
'04-23':('Max_Planck','Portrait of Max Planck'),
'05-11':('Richard_Feynman','Portrait of Richard Feynman'),
'05-29':('Eddington_experiment','Photograph from the 1919 solar-eclipse expedition that tested general relativity'),
'06-13':('James_Clerk_Maxwell','Portrait of James Clerk Maxwell'),
'06-28':('Maria_Goeppert_Mayer','Portrait of Maria Goeppert Mayer'),
'07-04':('Higgs_boson','A simulated particle-collision event associated with Higgs-boson searches'),
'07-10':('Nikola_Tesla','Portrait of Nikola Tesla'),
'07-20':('Apollo_11','Buzz Aldrin standing on the Moon during Apollo 11'),
'08-12':('Erwin_Schrödinger','Portrait of Erwin Schrödinger'),
'08-24':('Pluto','Enhanced-colour view of Pluto from the New Horizons spacecraft'),
'08-30':('Ernest_Rutherford','Portrait of Ernest Rutherford'),
'09-14':('First_observation_of_gravitational_waves','Visualisation of the GW150914 gravitational-wave signal'),
'09-22':('Michael_Faraday','Portrait of Michael Faraday'),
'09-23':('Neptune','Voyager 2 image of the planet Neptune'),
'10-07':('Niels_Bohr','Portrait of Niels Bohr'),
'10-09':('Max_von_Laue','Portrait of Max von Laue'),
'10-20':('James_Chadwick','Portrait of James Chadwick'),
'10-21':('Andre_Geim','Portrait of physicist Andre Geim'),
'10-23':('Felix_Bloch','Portrait of Felix Bloch'),
'10-30':('Homi_J._Bhabha','Portrait of Indian physicist Homi J. Bhabha'),
'11-07':('Marie_Curie','Portrait of Marie Curie in her laboratory'),
'11-08':('Wilhelm_Röntgen','Portrait of Wilhelm Röntgen'),
'11-20':('Edwin_Hubble','Portrait of astronomer Edwin Hubble'),
'12-05':('Werner_Heisenberg','Portrait of Werner Heisenberg'),
'12-14':('Max_Planck','Portrait of Max Planck'),
'12-17':('Wright_Flyer','The 1903 Wright Flyer during its first powered flight'),
'12-18':('J._J._Thomson','Portrait of J. J. Thomson'),
}

def clean(s:str)->str:
    s=re.sub('<[^>]+>',' ',html.unescape(s or ''))
    return re.sub(r'\s+',' ',s).strip()

def filename_from_url(url:str)->str|None:
    path=unquote(urlparse(url).path)
    m=re.search(r'/commons/(?:thumb/)?[0-9a-f]/[0-9a-f]{2}/([^/]+)',path,re.I)
    return m.group(1) if m else None

def metadata(filename:str)->dict:
    q={'action':'query','format':'json','prop':'imageinfo','iiprop':'extmetadata','titles':'File:'+filename,'origin':'*'}
    data=get('https://commons.wikimedia.org/w/api.php',params=q,timeout=30).json()
    page=next(iter(data.get('query',{}).get('pages',{}).values()),{})
    ext=((page.get('imageinfo') or [{}])[0].get('extmetadata') or {})
    artist=clean((ext.get('Artist') or {}).get('value',''))
    license_name=clean((ext.get('LicenseShortName') or {}).get('value',''))
    desc=clean((ext.get('ImageDescription') or {}).get('value',''))
    credit=' · '.join(x for x in [artist,license_name] if x) or 'Wikimedia Commons'
    if len(credit)>110: credit=credit[:107]+'…'
    return {'credit':credit,'description':desc,'commons':'https://commons.wikimedia.org/wiki/File:'+filename.replace(' ','_')}

records={}
for date,(page,alt) in PAGES.items():
    r=get('https://en.wikipedia.org/api/rest_v1/page/summary/'+page,timeout=30)
    if r.status_code!=200:
        print('FAIL summary',date,page,r.status_code);continue
    data=r.json(); src=(data.get('thumbnail') or {}).get('source') or (data.get('originalimage') or {}).get('source')
    if not src:
        print('FAIL image',date,page);continue
    # Use the thumbnail size returned by the REST API; Wikimedia permits only
    # generated sizes on its allowlist and rejects arbitrary width rewrites.
    raw=get(src,timeout=45);raw.raise_for_status()
    try:
        im=Image.open(io.BytesIO(raw.content)).convert('RGB');im.thumbnail((960,720),Image.Resampling.LANCZOS)
        out=OUT/f'{date}-{page.lower().replace("_","-")}.webp';im.save(out,'WEBP',quality=84,method=6)
    except Exception as exc:
        print('FAIL decode',date,page,exc);continue
    fname=filename_from_url(src)
    try:
        meta=metadata(fname) if fname else {'credit':'Wikimedia/Wikipedia','commons':data.get('content_urls',{}).get('desktop',{}).get('page','')}
    except Exception as exc:
        print('WARN metadata',date,page,exc)
        meta={'credit':'Wikimedia/Wikipedia · see image source','commons':data.get('content_urls',{}).get('desktop',{}).get('page','')}
    records[date]={'image':str(out.relative_to(ROOT)).replace('\\','/'),'imageAlt':alt,'imageCredit':meta['credit'],'imageUrl':meta.get('commons') or data.get('content_urls',{}).get('desktop',{}).get('page',''),'wikiPage':data.get('content_urls',{}).get('desktop',{}).get('page','')}
    print('OK',date,page,out.stat().st_size,records[date]['imageCredit'])
    time.sleep(.08)
(OUT/'attribution.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
print('saved',len(records),'of',len(PAGES))
