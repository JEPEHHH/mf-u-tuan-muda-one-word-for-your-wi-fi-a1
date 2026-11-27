# One Word for Your Wi-Fi

A program that answers a contest by writing exactly one word to `/output/entry.txt`: a single token that
describes a home Wi-Fi connection, funny at first read and true of a router.

The word is not typed at run time — it is the first entry of a ranked shortlist in `main.ts`, and the
shortlist is the entry the contest judges.

## Rules it obeys

- Node 22.18 or later, no dependencies, no `package.json`, no network, no API key.
- Deterministic: the same build writes the same bytes every run.
- Output is UTF-8 text under 20 characters, exactly one word, followed by one newline.

## Run it

```
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

`MAKEFUN_OUTPUT_DIR` is where the output tree goes; it falls back to `/output`. Set `ENTRY_WORD` to force
another word for a quick A/B — anything longer than 20 characters or holding a space is refused on stderr
and the shortlist's own pick stands.

## Files

- `main.ts` — the whole program: the shortlist, the gate rules, the pick, the writer.
- `LICENSE` — MIT, 2026.

## Licence

MIT (see `LICENSE`), © 2026 jepehhh.
