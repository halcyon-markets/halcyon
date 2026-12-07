"""Hyperliquid vault list for the Earn page.

Hyperliquid publishes every vault in one 14 MB file. The app gets a short list of the open,
trader-run ones with real money in them; each vault's numbers are read live once it is opened.
build.py calls refresh(); the daily deploy runs `python3 vaults.py site/vaults.json` on its own.
"""
import json, subprocess, sys, time

URL = 'https://stats-data.hyperliquid.xyz/Mainnet/vaults'


def refresh(out, min_tvl=50000, limit=80):
    raw = subprocess.run(['curl', '-s', '-m', '90', URL], capture_output=True, text=True).stdout
    allv = json.loads(raw)
    assert isinstance(allv, list) and len(allv) > 100, 'unexpected answer from Hyperliquid'
    keep = []
    for v in allv:
        s = v['summary']
        if s['isClosed'] or s['relationship']['type'] != 'normal' or float(s['tvl']) < min_tvl:
            continue
        pm = dict(v.get('pnls') or []).get('month') or []
        keep.append({'n': s['name'][:60], 'a': s['vaultAddress'].lower(), 'l': s['leader'].lower(), 'tvl': round(float(s['tvl'])),
                     'apr': round(float(v.get('apr') or 0), 4), 'c': s.get('createTimeMillis') or 0, 'pm': [round(float(x)) for x in pm][-12:]})
    keep.sort(key=lambda x: -x['tvl'])
    with open(out, 'w') as f:
        json.dump({'at': int(time.time() * 1000), 'v': keep[:limit]}, f, separators=(',', ':'))
    return len(keep[:limit])


if __name__ == '__main__':
    print('vaults:', refresh(sys.argv[1] if len(sys.argv) > 1 else 'vaults.json'))
