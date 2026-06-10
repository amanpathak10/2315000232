# Stage 1

## REST API design

- Base URL: `/`
- Authentication: Backend uses `EVAL_LOG_TOKEN` for evaluation services; client accesses server which proxies to evaluation API.

## Notification endpoints

- `GET /notifications` — list notifications. Query: `page`, `limit`, `type`.
- `GET /notifications/priority` — top N priority. Query: `top`, `type`.
- `GET /notifications/filter` — alias for `/notifications` with `type` filter.
- `GET /notifications/:id` — single notification by id.

## Request headers
- `Authorization: Bearer <token>` — internal evaluation service only; backend attaches when calling evaluation API.
- `Content-Type: application/json` — for POST/PUT if used in future.

## Request bodies
- GET endpoints use query parameters; no bodies required in Stage 1.

## Response bodies
- List: `{ total, page, limit, items: [ ...notification ] }`
- Priority: `{ total, top, items: [ { ...notification, priorityScore } ] }`

## Error responses
- `400` — bad request
- `404` — not found
- `500` — internal server error

## Authentication strategy

- Backend holds `EVAL_LOG_TOKEN` and `EVAL_API_URL` in env. Frontend talks to backend; backend authenticates to evaluation services.

## Real-time notification architecture

- Option 1: Server-Sent Events (SSE) — lightweight, one-way stream from server to clients. Good for simple live updates and easier to scale.
- Option 2: WebSocket — full duplex, supports richer interactions like acknowledgements and presence. Requires sticky sessions or pub/sub for multi-node.

# Stage 2

## Database selection reasoning

- PostgreSQL chosen for relational integrity, rich indexing, partitioning, and mature tooling. Good with structured notifications and joins with `students`.

## Tables

- `students` (id PK, name, email, createdAt)
- `notifications` (id PK, studentId FK, type, title, message, isRead boolean, createdAt timestamptz, metadata jsonb)

## Relationships

- `notifications.studentId` -> `students.id` (many notifications per student)

## Notification schema

- id: bigserial PK
- studentId: bigint FK
- type: text
- title: text
- message: text
- isRead: boolean
- createdAt: timestamptz
- metadata: jsonb

## SQL queries for Stage 1 APIs

- List notifications (paginated):
  ```sql
  SELECT * FROM notifications
  WHERE ($1::text IS NULL OR type = $1)
  ORDER BY createdAt DESC
  LIMIT $2 OFFSET $3;
  ```

- Get by id:
  ```sql
  SELECT * FROM notifications WHERE id = $1;
  ```

- Top N priority (simple): calculate score in query using CASE weights and recency decay.

# Scaling considerations

- Use partitioning by range on `createdAt` (monthly) for large tables.
- Use read replicas for read-heavy endpoints.

# Partitioning strategy

- Time-range partitioning per month, and move older partitions to slower storage.

# Archival strategy

- Archive partitions older than 1 year to cold storage and keep references in a summary table.

# Stage 3

Query:

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt DESC;
```

### Why it becomes slow

- Full table scans when `studentID` or `isRead` are not indexed; on large tables scanning many rows is expensive.

### Index strategy

- Create composite index on `(studentID, isRead, createdAt DESC)` to support the query.

### Composite index recommendation

- `CREATE INDEX idx_notifications_student_unread_createdat ON notifications(studentID, isRead, createdAt DESC);`

### Expected complexity

- With index: O(log N) to find matching rows + O(k) to read k results. Without index: O(N).

### Why indexing every column is bad

- Indexes cost storage and slow down writes; having many indexes increases write amplification and maintenance overhead.

### SQL: Find students who received placement notifications in last 7 days

```sql
SELECT DISTINCT studentId FROM notifications
WHERE type = 'placement' AND createdAt >= now() - interval '7 days';
```

# Stage 4

## Redis caching

- Use Redis to cache frequently read queries (e.g., top N priority results) with short TTLs. Pros: reduced DB load, low latency. Cons: cache invalidation complexity.

## Pagination

- Use keyset pagination for large offsets to maintain performance; avoid OFFSET for deep pages.

## Infinite scrolling

- Use keyset (cursor) pagination with `createdAt` or `id` cursor to fetch next pages.

## Read replicas

- Use read replicas for offloading reads. Ensure replicas are slightly lagged — acceptable for notifications.

## Materialized views

- Precompute heavy aggregates (e.g., unread counts) and refresh on schedule or incremental updates.

## WebSockets vs Polling

- WebSockets: real-time push, lower latency, more complex to scale (requires pub/sub). Polling: simpler but wastes resources and adds latency.

# Stage 5

## Shortcomings of sequential notify_all

- Sequential single-threaded sends are slow and fragile: a single failure blocks progress and throughput is low.

## Scalable architecture

- Use a message queue (RabbitMQ / SQS / Kafka) to enqueue notification jobs.
- Worker pool consumes jobs concurrently.
- Implement retry with exponential backoff and dead-letter queue for permanently failing messages.

### Pseudocode

```
for each student in target_list:
  enqueue(queue, { studentId, payload })

worker():
  while job = dequeue(queue):
    try:
      sendNotification(job)
      ack(job)
    catch TemporaryError:
      if job.retries < MAX: requeue with backoff
      else moveToDeadLetter(job)
```

## Reliability, idempotency, failure recovery

- Ensure idempotency by storing `notification_send_id` and checking before sending.
- Use transactional outbox pattern to guarantee DB and queue consistency.

# Stage 6

Java implementation that maintains top 10 unread notifications using a min-heap (priority queue). Complexity O(n log 10).

See `stage6/PriorityNotifications.java` for code.
