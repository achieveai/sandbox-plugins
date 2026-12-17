"""Create the synthetic example as a fresh app. Refuses every existing destination."""
from pathlib import Path
import argparse, json, re, shutil

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('app_id')
name=parser.parse_args().app_id
if not re.fullmatch(r'[a-zA-Z0-9_-]{1,64}',name): parser.error('Invalid app ID')
base=Path('mini-web-apps'); base.mkdir(exist_ok=True)
if base.is_symlink(): parser.error('Refusing symlinked app root')
dest=base/name
if dest.is_symlink() or dest.exists(): parser.error('Choose a fresh ID; nothing was overwritten')
source=Path(__file__).resolve().parents[1]/'assets'/'demo'
shutil.copytree(source,dest,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
(dest/'app.py').chmod(0o755)
(dest/'mini-web-app.json').write_text(json.dumps({'id':name,'name':'Dashboard series · Builder lab','entry':'app.py','runtime':'python3'},ensure_ascii=False)+'\n',encoding='utf8')
print(dest)
