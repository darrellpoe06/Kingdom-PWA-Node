# DR-2318 — A yes on a form is a signature, and is kept like one

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-0936 (papers signed in the app), DR-2275 (a signature rests on a reading)

## Context

Darrell: "people understand just submitting them within saying yes, or check mark of saying yes, is like a signature, and that is something that is described specifically... Or unless we need to do an actual signature... hold them accountable to it, and it's something that we can use in court when it's time."

## What was measured

| What a person sends | Before |
| --- | --- |
| A lease or other paper | A real signature already: read to the end, typed legal name, two agreements, the exact version's fingerprint |
| Rental application, and what is added to it | Send. No words about what Send meant, and no copy that a later change could not touch |
| Tenant form, and "is this still right?" | The same |
| A worker's yes, price and day | The same |

The law, read 2026-12-24: a signature is a symbol or process adopted with intent to sign (15 USC 7006(5); 815 ILCS 333/2); it counts (333/7); it is tied to a person by anything that shows it was their act (333/9); the signer must be able to keep it (333/8); it is not shut out of evidence for being electronic (333/13).

## Impact

"I never agreed to that" had no answer but our word.

## Decision

1. **A box above Send says it is a signature** (where one press was always enough, the press says it), by name, in plain words: it counts as signed by hand, what I wrote is true as far as I know, where I said yes I agree. Send does not go without it.
2. **What is kept (0379), in the same step as the form:** the words, the name, an exact copy with its fingerprint, both clocks, the login if there was one. Nobody edits or deletes one, us included.
3. **The signer gets a copy** and may use paper instead, free. Both are what the law asks for, and they are fair.
4. **We never sign for someone.** A form we fill in for them has no signature, and says so. Each adult signs only for themselves.
5. **See their signature** is on the application, the home and the job, to read, save or print.
6. **Papers keep the full signature.** A lease is never a box on a form.
7. **Not served this way:** a notice of default or eviction. 15 USC 7003(b)(2)(B) leaves those out; they are served as Illinois requires, whatever the app also shows.
8. This proves what was sent, under which words, when, and from where. It does not promise what a judge decides. Counsel reads the wording before it is leaned on.

## Verification

- `0379-form-signatures-smoke.sql`: applicant with no login, tenant, worker, owner, another landlord, a stranger; a later change leaves the signed copy alone; the owner cannot change, remove or make one up.
- `a-yes-is-a-signature-and-they-are-told.test.jsx`, and the tenant and job tests: nothing goes unsigned.
- Forms sent before today have no signature, and say so. Re-review 2027-01-14 with counsel's reading.
