# Project Rules — QR Scan Event Log API

## Validation
- `qr_code` is required and must match `QR-` followed by 6 alphanumerics.
- `event_type` is required and must be one of `IN`, `OUT`, `MOVE`.
- `location` is required, non-empty, max 20 chars.
- `scanned_by` is required, non-empty, max 50 chars.
- `page`/`limit` query params must be positive integers; `limit` max 100.

## API responses
- Success: `{ "success": true, "data": <payload> }`
- Error: `{ "success": false, "error": "<message>" }`

## Code style
- Use camelCase for all JS variables and function names.
- Wrap DB and I/O calls in try/catch; never leak stack traces to clients.
- No secrets or credentials committed to the repo.
