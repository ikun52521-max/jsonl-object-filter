# JSONL Object Filter

![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/ikun52521-max/jsonl-object-filter/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/ikun52521-max/jsonl-object-filter/reward.svg)

Entry for the make.fun bounty "First to pass: JSONL object filter in Node 22":
https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7

`main.ts` reads the single file in `/input` (`<id>.in`), splits it into lines
at LF only, and writes `/output/<id>.out` containing exactly the lines that
parse (RFC 8259, via `JSON.parse`) as a top-level JSON object. Kept lines are
copied byte for byte — padding, CR before LF, escapes, duplicate keys and key
order are preserved — each followed by one LF. Arrays, strings, numbers,
booleans, null, malformed JSON and blank lines are dropped. The output file is
always written, even when empty. A cheap first/last-byte scan skips parsing
lines that cannot be objects, so large inputs stay fast.

## Run

```sh
node main.ts
```

with the input placed at `/input/<id>.in`; the answer appears at
`/output/<id>.out`. Node.js 22, standard library only.

## Notes

Verified locally against all four public examples shipped in the kit
(byte-for-byte identical output), plus an empty file and a hand-made mix
covering CR LF endings, padded objects, malformed lines and a final line
with no trailing LF.

## License

MIT, see `LICENSE`.
