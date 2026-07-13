# Firestore Security Specification - Centro Educativo Juan Pablo Duarte

## 1. Data Invariants
- Only predefined keys can exist in the `liceo_data` collection.
- Documents under `/liceo_data/{key}` must conform strictly to the container schema containing only a single field: `value`.
- Direct collection listing and document deletions are strictly forbidden to prevent complete data scraping or accidental deletion.

## 2. The "Dirty Dozen" Payloads (Exploit Scenarios)
The following payloads/requests represent unauthorized or structural tampering attempts which must return `PERMISSION_DENIED`:

1. **Junk Key Injection**: Attempting to create a document with an arbitrary key name (e.g., `/liceo_data/malicious_key`).
2. **Shadow Field Injection**: Creating a document with extra properties beyond `value` (e.g., `value` + `ghost_field`).
3. **Empty Payload**: Creating or updating a document with an empty map `{}`.
4. **Missing Value Field**: Creating a document without the required `value` field.
5. **Collection List Sweep**: Attempting a query to list all documents in `liceo_data` (e.g., scraping the entire database in one request).
6. **Malicious Deletion**: Trying to delete the `users` config document (`DELETE /liceo_data/users`).
7. **Ad-hoc Subcollection Injection**: Writing to arbitrary subcollections (e.g., `/liceo_data/users/passwords/admin`).
8. **Invalid Path Navigation**: Attempting to access parent paths or global documents outside `liceo_data`.
9. **Junk Character ID Attack**: Injecting 1MB strings or dangerous characters as the document ID.
10. **Tampering with auditLogs**: Trying to delete or clear the `auditLogs` document.
11. **Direct Read on suggestions**: Trying to fetch the `suggestions` document directly from the frontend (though here handled by proxy, blocked client-side).
12. **Modifying Config with Extra Keys**: Setting multiple root-level fields in `/liceo_data/config` without nesting under `value`.

## 3. Test Runner Design
A test runner (`firestore.rules.test.ts`) would assert that:
- Direct client-side calls fail with `PERMISSION_DENIED` for unauthorized keys.
- Direct list calls on `/liceo_data` fail.
- Direct delete calls fail.
- Writes without the single `value` key fail.
