#!/usr/bin/env python3
"""Read-only collision check. Run from an extracted staging directory before copying."""
import argparse, json
from pathlib import Path

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('destination',type=Path,help='Existing mini-apps plugin root (not skills/)')
target=parser.parse_args().destination.resolve()
source=Path(__file__).resolve().parents[3]
if source==target: parser.error('Extract to a different folder before checking')
manifest=target/'.claude-plugin/plugin.json'
if not manifest.is_file() or json.loads(manifest.read_text(encoding='utf8'))['name']!='mini-apps':
    parser.error('Destination must be the existing mini-apps plugin')
for rel in ('skills','commands','skills/dashboard-series','commands/dashboard-builder.md'):
    path=target/rel
    if path.is_symlink() or (path.exists() and (rel not in ('skills','commands') or not path.is_dir())):
        parser.error(f'Conflict: {path}. Stop and review; no files changed.')
    if path.parent.is_dir() and any(p.name.casefold()==path.name.casefold() and p.name!=path.name for p in path.parent.iterdir()):
        parser.error('Case-sensitive name conflict: '+rel)
if not (source/'commands/dashboard-builder.md').is_file():parser.error('Missing staged command')
print('No name collisions. Merge skills/dashboard-series/ and commands/dashboard-builder.md. Keep all existing directories and files.')
