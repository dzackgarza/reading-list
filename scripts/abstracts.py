import json
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ids, works = json.load(sys.stdin)
abstracts = {}
for start in range(0, len(ids), 50):
    if start:
        time.sleep(3)
    batch = ids[start:start + 50]
    query = urllib.parse.urlencode({"id_list": ",".join(batch), "max_results": 50}, safe="/,")
    with urllib.request.urlopen(f"https://export.arxiv.org/api/query?{query}", timeout=30) as response:
        entries = ET.parse(response).findall("{*}entry")
    for entry in entries:
        identifier = entry.findtext("{*}id").split("/abs/")[-1]
        for key in (identifier, identifier.rsplit("v", 1)[0]):
            if key in batch:
                abstracts[key] = entry.findtext("{*}summary").strip()
    missing = set(batch) - abstracts.keys()
    if missing:
        raise ValueError(f"No arXiv metadata for {sorted(missing)}")

for work in works:
    url = f"https://api.openalex.org/works/{work}?select=abstract_inverted_index"
    with urllib.request.urlopen(url, timeout=30) as response:
        index = json.load(response)["abstract_inverted_index"]
    words = sorted((position, word) for word, positions in index.items() for position in positions)
    abstracts[work] = " ".join(word for _, word in words)

json.dump(abstracts, sys.stdout)
