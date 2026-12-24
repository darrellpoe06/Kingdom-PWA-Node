# DR-2275: Every paper keeps who opened it, and a signature rests on a reading

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-0936 (signing), DR-0350 (attestation), DR-2276 (the documents)
- **re-review:** 2027-01-06

## Context

Darrell: *"Do we have it so that each one will be able to prove that they actually, read it, or at least they signed it... they had the opportunity at least to read it, and that we can have that as a record every single time they do it?"* and *"All documents..."*

## What was measured

Signing worked: typed name, two agreements, exact version, server time. Nothing recorded a paper being opened, so "I have read it" could be ticked unread. A PDF was shown in a frame that phones leave blank. A paper went to one tenant at a time.

## Impact

A signature could be answered with "I never saw it", and nothing here could show otherwise.

## Decision

1. `property_document_reads` (0360) keeps a row every time a tenant or the family opens a paper, signed or not: who, exact version, when, how long, whether they reached the end.
2. The database refuses a tenant's signature until that person has opened that version and reached its end. The signature keeps the reading.
3. PDFs are drawn as pages, so a phone shows them.
4. Each paper has **Its record**, to save or hand over.
5. **Send to every tenant** gives each their own copy to sign.

The record shows opening, extent and agreement. It never claims a person understood.

## Verification

`0360-document-reading-smoke.sql` on PostgreSQL 16, and `every-paper-keeps-its-reading.test.jsx`. Not yet used by a signed-in tenant.
