import json
w = json.load(open('words.json'))
for x in w:
    if x['w'] == 'sacrifice,': x['w'] = 'sacrifice'      # la voix dit « Le sacrifice n'est pas l'acte »
    if x['w'] == 'La' and 6.3 < x['s'] < 6.5: x['s'] = 6.80
json.dump(w, open('words.json', 'w'), ensure_ascii=False, indent=0)
