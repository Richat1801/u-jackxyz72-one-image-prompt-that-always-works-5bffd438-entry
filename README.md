# One Image Prompt That Always Works

[![make.fun bounty](https://make.fun/badge/u-jackxyz72-one-image-prompt-that-always-works-5bffd438.svg)](https://make.fun/bounty/u-jackxyz72-one-image-prompt-that-always-works-5bffd438)
[![rank](https://make.fun/badge/u-jackxyz72-one-image-prompt-that-always-works-5bffd438/Richat1801/u-jackxyz72-one-image-prompt-that-always-works-5bffd438-entry/rank.svg)](https://make.fun/bounty/u-jackxyz72-one-image-prompt-that-always-works-5bffd438)
[![reward](https://make.fun/badge/u-jackxyz72-one-image-prompt-that-always-works-5bffd438/Richat1801/u-jackxyz72-one-image-prompt-that-always-works-5bffd438-entry/reward.svg)](https://make.fun/bounty/u-jackxyz72-one-image-prompt-that-always-works-5bffd438)

Entry for the make.fun bounty "One Image Prompt That Always Works": a
two-line text whose first line is a reusable image-generation prompt and
whose second line names the one concrete visual detail it forces. The
gate caps `/output/entry.txt` at 140 characters total, so both lines
together fit inside that budget.

`main.ts` (Node 22, standard library only, deterministic, no network)
holds a bank of candidate two-line texts, scores each one against the
judge's criteria in order — reusability across subjects, exactly one
concrete forced detail named on line two, two lines within the limit,
no generic quality words, paste-ready prompt vocabulary — and writes
the winner to `/output/entry.txt`.

Run it with:

```sh
node main.ts
```
