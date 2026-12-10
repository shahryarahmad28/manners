---
name: rehearse-as-the-customer
description: Use before saying "ready", "go ahead" or "it works" for anything a client or customer will see or do - a signup, payment, login, scan, demo, link, button, form or live call - requires an end-to-end run as the customer, not as the admin
---

# Rehearse as the customer

## The Iron Law

```
NO "READY" UNTIL IT HAS RUN END TO END AS THE CUSTOMER WOULD RUN IT
```

An admin, owner or developer account skips the restrictions the customer will hit.
A rehearsal as the admin proves nothing about what the customer sees.

## The gate

```
1. WHO is the customer? Their kind of account, device, app, country, browser.
2. RUN the real path as them: no admin role, fresh browser or incognito, their device.
3. TAP every button and link. Write down what opens, which domain shows,
   how many steps to the goal.
4. REPEAT after any change, including changes on a platform you don't control.
5. WRITE what was NOT tested, and say it in the go-ahead in one line.
6. GIVE a stop point: what to do if a step fails live, so nobody improvises in front of a client.
```

## Never

- Lead a human into an irreversible step mid-call (delete, disconnect, verify a number)
  to get past an error. Stop at the stop point instead.
- Say "everything is verified" when the outsider run didn't happen.

## Rationalizations

| Excuse | Reality |
|---|---|
| "I tested it with my account" | Your account has permissions theirs doesn't. |
| "The preview looks right" | The preview isn't the phone in the customer's hand. |
| "The platform approved it" | Approval checks policy, not that the button opens the right place. |
| "Nothing changed since last time" | The platform did. Check. |

## Why this law exists

A first client's setup call failed live. The rehearsal had used the operator's own account,
which was an admin on the platform app. The client's account hit "Feature unavailable"
because a permission was only at standard access. The go-ahead had been given. The
operator was embarrassed in front of another founder. A ten-minute incognito run as a
normal user would have caught it the day before.

## Grounded in

- **Least privilege, applied to testing:** a test run with more permissions than the real user has is a different test.
- **Usability testing practice** (Nielsen Norman Group): watch real users on real devices; a handful of sessions finds most problems.
