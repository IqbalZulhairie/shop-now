# Login Automation Test Report

**Date:** October 19, 2026  
**Suite:** `tests/example.spec.ts`  
**Browser:** Chromium

## Latest run: configured account sign-in

**Result:** Failed

| Test case | Result | Details |
|---|---|---|
| Configured account can sign in | Failed | After the credentials were entered, the browser submitted the form with a native GET navigation to `/login` instead of reaching the customer or admin page. The expected authenticated redirect did not occur. |

The run used the configured local Supabase environment and test-only `LOGIN_TEST_EMAIL` / `LOGIN_TEST_PASSWORD` variables. Credentials are not included in this report or stored in the test source. The observed navigation suggests the client-side submit handler did not handle the submission; this result does not establish whether the account credentials are valid.

## Earlier login checks

| Test case | Result | Details |
|---|---|---|
| Login page links to registration and requires credentials | Passed | The login heading and fields were visible, the registration link pointed to `/register`, and the email field was required. |
| Login displays an authentication error | Failed | The mocked error alert did not appear; the browser navigated away from the client-side login flow instead. |

## Execution

Configured account test:

```text
npx playwright test tests/example.spec.ts --grep="configured account can sign in" --project=chromium
```

Earlier login checks:

```text
npx playwright test tests/example.spec.ts --grep=login --project=chromium
```
