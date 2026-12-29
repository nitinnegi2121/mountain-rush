"""Connects js/scenery.js to index.html. Run once from the project folder."""
import pathlib, re, shutil, sys

page = pathlib.Path('index.html')
if not page.is_file() or not pathlib.Path('js/scenery.js').is_file():
    sys.exit('Run this from the project folder (needs index.html and js/scenery.js).')
text = page.read_bytes().decode('utf-8')
if 'js/scenery.js' in text:
    sys.exit('index.html already loads js/scenery.js. Nothing changed.')
nl = '\r\n' if '\r\n' in text else '\n'

def change(old, new, count=1):
    global text
    found = len(re.findall(old, text, flags=re.S))
    if found != count:
        sys.exit(f'Expected {count} match(es) for {old!r}, found {found}. Nothing changed.')
    text = re.sub(old, lambda m: new, text, flags=re.S)

tag = '<script src="js/modes.js"></script>'
change(re.escape(tag), tag + nl + '<script src="js/scenery.js"></script>')
# old builders would override the ones in scenery.js
change(r'function build\(s,zi,tunnel,sig,v\)\{.*?(?=MODES\.rail\.build=build;)', '')
change(r'function coach\(g,c,z,engine,freight\)\{.*?(?=const passing=)', '')
# keep vertex colours (flags, waterfall) when merging
change(re.escape("[['position',3],['normal',3],['uv',2]]){"),
       "[['position',3],['normal',3],['uv',2],['color',3]]){if(n=='color'&&!p.g.some(g=>g.attributes.color))continue;")
# eight variants instead of four, and warm up every combination
change(re.escape('sig,n%4].join()'), 'sig,n%8].join()')
change(re.escape('tunnel,sig,n%4);'), 'tunnel,sig,n%8);')
change(re.escape('i<60;i++)dress(spare'), 'i<120;i++)dress(spare')

# scenery.js has no side track, but the passing train still runs on it
change(re.escape('MODES.rail.build=build;'),
       "MODES.rail.build=(s,zi,...rest)=>{build(s,zi,...rest);if(zi!=1&&zi!=2)for(const x of[-5.8,-4.6])M('box',0xb8c0c8,.1,.14,20,x,-.3,0,s)};")

shutil.copy(page, 'index.before-scenery.html')
page.write_bytes(text.encode('utf-8'))
print('Done. Backup saved as index.before-scenery.html')