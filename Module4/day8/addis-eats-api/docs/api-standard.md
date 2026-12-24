# Addis Eats API Error Contract

Every error response uses the following five fields:

```json
{
  "statusCode": 400,
  "message": "Validation error",
  "path": "/api/v1/orders",
  "timestamp": "2026-12-24T09:44:46.626Z",
  "requestId": null
}
```

- `statusCode` is the HTTP status.
- `message` contains a client-safe validation or domain message.
- `path` is the request URL.
- `timestamp` is an ISO 8601 UTC timestamp.
- `requestId` comes from `x-request-id`, or is `null` when it is not supplied.

Unexpected server errors are returned as `Internal server error` and logged on the server without exposing internals to the client.
