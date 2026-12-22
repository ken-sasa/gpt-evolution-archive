"""Check the deposited snapshot. Optional --build regenerates site/collection.js."""
from pathlib import Path
from collections import Counter
from datetime import datetime
import csv
import hashlib
import json
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'


def require(cond, what):
    if not cond:
        raise ValueError(what)


def table(name):
    with (DATA / name).open(encoding='utf8', newline='') as f:
        return list(csv.DictReader(f))


def questions():
    qs = table('questions.csv')
    ids = [prefix + f'{n:02d}' for prefix in 'PH' for n in range(1, 15)]
    require([q['question_id'] for q in qs] == ids, 'Question order')
    require(len({q['input_sha256'] for q in qs}) == 28, 'Duplicate input')
    for q in qs:
        require(re.fullmatch('[0-9a-f]{64}', q['input_sha256']), 'Input digest')
        require(q['question_ja'].strip(), 'Question missing')
    return qs


def verify():
    for line in (ROOT / 'SHA256SUMS').read_text('utf8').splitlines():
        expected, name = line.split('  ', 1)
        require(hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == expected, name)
    qs = questions()
    records = [json.loads(s) for s in (DATA / 'records.jsonl').read_text('utf8').splitlines()]
    index = table('index.csv')
    require(len(index) == len(records) == len({r['record_id'] for r in records}) == 280, 'Record IDs')
    require(len({r['model_id'] for r in records}) == 17, 'Models')
    require(Counter(r['kind'] for r in records) == {'response':154, 'observation':70, 'conclusion':56}, 'Kinds')
    require([r['record_id'] for r in records if r['retry']] == ['P13-gpt-6-luna'], 'Retry')
    require(Counter(r['finish'] for r in records if 'continuation' in r) == {'timeout':3, 'length':1}, 'Continuations')
    for ix, r in zip(index, records):
        rid = r['record_id']
        require(rid == r['question_id']+'-'+r['model_id'], rid)
        for key, v in ix.items():
            raw = int('continuation' in r) if key == 'has_continuation' else r[key]
            require(v == ('' if raw is None else str(raw)), rid+' '+key)
        require('generation' not in r and 'usage' not in r, rid)
        if r['recorded_at']:
            require(datetime.fromisoformat(r['recorded_at'].replace('Z','+00:00')).tzinfo, rid)
        if r['kind'] == 'response':
            require(r['answer_ja'].strip() and r['answer_en'].strip() and r['translator'], rid)
            require(len(r['answer_en'].split()) == r['words_en'], rid+' words')
            require((r['finish'] in ('length', 'timeout')) == ('continuation' in r), rid)
            if 'continuation' in r:
                c = r['continuation']
                require(c['finish']=='stop' and c['model']==r['model_path'] and c['en'] and c['ja'], rid)
        else:
            require(not {'answer_en','answer_ja','continuation'}.intersection(r), rid)
            require(r[r['kind']+'_ja'] and r['source_url'].startswith('https://'), rid)
            if r['kind']=='conclusion':
                require(isinstance(r['helm_index'],int) and r['helm_index'] >= 0, rid)
    models = {}
    for q in qs:
        name = q['question_id']
        rows = [r for r in records if r['question_id']==name]
        prefix = name[0]
        ids = [r['model_id'] for r in rows]
        require(len(set(ids)) == (13 if prefix=='P' else 7), name)
        require(models.setdefault(prefix,ids)==ids, name)
        expected = {'response':8,'observation':5} if prefix=='P' else {'response':3,'conclusion':4}
        require(Counter(r['kind'] for r in rows)==expected, name)
    matches = [r for r in records if r['question_id']=='P10' and r['words_en']==50]
    require(len(matches)==8,'P10 count')
    print('OK | 28 questions | 17 model IDs | 280 records | 154 original responses | P10: 8/13 at 50 words')
    return qs, records


def build(qs, records):
    sets = [[], []]
    for q in qs:
        code = q['question_id']
        h = int(code.startswith('H'))
        item = dict(title=q['title_ja'],cat=q['category_ja'],index=int(code[1:]),ja=q['question_ja'])
        if h:
            item['ref'] = q['reference_ja']
        item['rows'] = []
        for r in records:
            if r['question_id'] != code:
                continue
            row = dict(id=r['model_id'],name=r['model_name'],year=r['model_year'],words=r['words_en'])
            if r['kind']=='observation':
                row['note'] = r['observation_ja']
            elif r['kind']=='conclusion':
                row.update(outcome=r['conclusion_ja'],at=r['recorded_at'],raw=r['source_url'],idx=r['helm_index'],
                           model=r['model_path'],max=r['max_tokens'],temp=r['temperature'])
            else:
                row.update(en=r['answer_en'],ja=r['answer_ja'],model=r['model_path'],at=r['recorded_at'],
                           translator=r['translator'],max=r['max_tokens'],finish=r['finish'],again=r['retry'])
                if 'continuation' in r:
                    row['more'] = r['continuation']
            item['rows'].append(row)
        sets[h].append(item)
    js = json.dumps(sets,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    path = ROOT / 'site/collection.js'
    path.parent.mkdir(exist_ok=True)
    path.write_bytes(('const collection='+js+';\n').encode('utf8'))
    print('Built site/collection.js')


if __name__ == '__main__':
    result = verify()
    if '--build' in sys.argv:
        build(*result)
