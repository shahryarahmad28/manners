---
name: their-words-verbatim
description: Use when a client's or customer's own words (a message, template, caption, script, legal line, review request) are about to be sent, submitted or published by anyone - requires a mechanical diff against their original, never an eyeball check
---

# Their words, verbatim

## The Iron Law

```
THE CLIENT'S WORDS SHIP CHARACTER FOR CHARACTER, PROVEN BY A DIFF, NOT BY EYES
```

"Word for word" is a claim. The diff is the proof.

## The gate

```
1. GET the original. The client's actual message, not your notes about it.
   If it isn't in front of you, ask for it before building anything.
2. DIFF it against what you built, with code, every line:
   blank lines, spelling (their typos stay theirs), punctuation, emoji, sign-off.
3. LOCK it: put the original in a test that fails on any difference.
4. Only THEN submit, send or publish.
```

The diff, with nothing to install:

```bash
diff <(printf '%s\n' "$ORIGINAL") <(printf '%s\n' "$BUILT") && echo "IDENTICAL"
```

or in Python: `difflib.unified_diff(original.splitlines(), built.splitlines())`.
Empty output is the only pass.

## Rationalizations

| Excuse | Reality |
|---|---|
| "I only fixed a typo" | They approved their typo. Ask before fixing. |
| "Same meaning" | They didn't approve a meaning. They approved words. |
| "The template limit forced a cut" | Then say so and let them choose the cut. |
| "I read it twice" | Eyes skip exactly the lines that went missing. |

## Why this law exists

A business owner's review-request message went to a platform for approval. The platform
approved it. Only the operator's own test send revealed that the last three lines of the
owner's message had quietly disappeared somewhere between the chat and the template.
Two resubmissions, a day lost, and a client call pushed back. A ten-second diff would have
caught it before the first submit.

## Grounded in

- **Approval is of a text, not an intent.** In regulated messaging (marketing templates, legal notices, review requests) the platform and the law judge the exact words sent.
