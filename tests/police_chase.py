"""Police appear only at the start and after a stumble. Run once from the project folder."""
import pathlib, re, shutil, sys

page, test = pathlib.Path('index.html'), pathlib.Path('tests/phase0.py')
if not page.is_file() or not test.is_file():
    sys.exit('Run this from the project folder (needs index.html and tests/phase0.py).')

def load(path):
    text = path.read_bytes().decode('utf-8')
    return text.replace('\r\n', '\n'), '\r\n' in text

def change(text, old, new, count=1):
    found = text.count(old)
    if found != count:
        sys.exit(f'Expected {count} match(es) for {old!r}, found {found}. Nothing changed.')
    return text.replace(old, new)

html, html_crlf = load(page)
if 'run.chase' in html:
    sys.exit('The police chase is already applied. Nothing changed.')
tests, test_crlf = load(test)

# new run state: a short intro chase, then nothing until a stumble
html = change(html, 'banner:3,gap:4,', 'banner:3,chase:0,intro:3,')

# stumbling: first one brings the officer, a second one while he is there ends the run
html = change(html, "run.gap-=1.8;run.safe=1;if(run.gap>1.2){", "run.safe=1;if(run.chase<=0){run.chase=10;run.intro=0;")

# officer movement: run up when chasing, otherwise fall back out of view
html = change(html, "if(!cop.visible){cop.visible=true;cop.position.set(hero.position.x,0,14)}",
              "const chasing=run.chase>0||run.intro>0;if(!cop.visible&&chasing){cop.visible=true;cop.position.set(hero.position.x,0,12)}")
html = change(html, " run.gap=Math.min(4.2,run.gap+dt*.08);\n", "")
html = change(html, "cop.position.z+=(5.15+(Math.min(run.gap,4.1)-4)*.35-cop.position.z)*Math.min(1,dt*4);",
              "cop.position.z+=((run.chase>0?4.5:chasing?5.15:14)-cop.position.z)*Math.min(1,dt*(chasing?4:1.5));if(!chasing&&cop.position.z>12)cop.visible=false;")
html = change(html, "for(const k of['magnet','boost','shield','safe','banner'])", "for(const k of['magnet','boost','shield','safe','banner','chase','intro'])")
html = change(html, "if(!o.hit)run.gap=Math.min(4.2,run.gap+.15);", "")

# speed boost shakes him off at once
html = change(html, "if(t=='boost')run.safe=6;", "if(t=='boost'){run.safe=6;run.chase=run.intro=0}")

# tests: the old ones assume he is always behind the runner
tests = change(tests, 'run.gap=2;', 'run.chase=5;')
tests = change(tests, 'for(let i=0;i<1900;i++){', 'for(let i=0;i<1900;i++){run.chase=9;')
tests = change(tests, 'cop.position.z-5.15)<.3', 'cop.position.z-4.5)<.3')
new_test = '''    'police chase': """()=>{
        go();step(300);const gone=!cop.visible;
        obstacle('barrier',1,-8);step(90);const came=cop.visible&&run.chase>0&&state=='play';
        step(700);const left=!cop.visible;
        obstacle('barrier',1,-8);step(90);obstacle('barrier',1,-8);step(200);const caught=run.cause=='caught';
        go();obstacle('barrier',1,-8);step(90);run.boost=0;item('boost',1,-4);step(150);const shaken=!cop.visible;
        return{gone,came,left,caught,shaken}
    }""",

'''
mark = re.search(r"^[ \t]*'collisions':", tests, flags=re.M)
if not mark:
    sys.exit("Could not find the 'collisions' test. Nothing changed.")
tests = tests[:mark.start()] + new_test + tests[mark.start():]

shutil.copy(page, 'index.before-chase.html')
for path, text, crlf in ((page, html, html_crlf), (test, tests, test_crlf)):
    path.write_bytes((text.replace('\n', '\r\n') if crlf else text).encode('utf-8'))
print('Done. Updated index.html and tests/phase0.py. Backup: index.before-chase.html')