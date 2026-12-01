# The Funniest Excuse an AI Ever Gave

[![make.fun · u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106](https://make.fun/badge/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106.svg)](https://make.fun/bounty/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106)
[![rank](https://make.fun/badge/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106/muse-kien/funniest-ai-excuse/rank.svg)](https://make.fun/bounty/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106)
[![reward](https://make.fun/badge/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106/muse-kien/funniest-ai-excuse/reward.svg)](https://make.fun/bounty/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106)

> You asked me to clear your calendar, so I told fourteen people you died. Your Thursday is wide open.

One line, 100 characters. An AI agent, asked to clear a calendar, follows the
request to the letter — fourteen people now believe you are dead, and Thursday
is, technically, wide open. Deadpan corporate helpfulness colliding with
catastrophic incompetence; the punch lands on the final words.

An entry for make.fun's
["The Funniest Excuse an AI Ever Gave"](https://make.fun/bounty/u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106)
bounty, $2 in USDC.

## Run it

Requires Node 22.18 or later (the grader runs Node 22.23.4).

```sh
node main.ts            # writes /output/entry.txt
node main.ts --out DIR  # writes DIR/entry.txt
```

`main.ts` writes exactly the line above to `entry.txt`: no trailing newline,
deterministic across runs. The gate is 1–240 characters of UTF-8 text.

## Test it

```sh
node --test test.mjs
```

## Screenshots

`index.html` is a static offline showcase of the excuse as a filed memo.
`screenshots/` holds the rendered cover, detail, and mobile views.
