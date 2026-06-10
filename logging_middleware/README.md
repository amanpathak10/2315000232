# logging_middleware

Provides a single `Log(stack, level, packageName, message, opts)` function.

Usage:

import { Log } from 'logging_middleware';
await Log('backend', 'info', 'notification_be', 'started', { endpoint: 'https://eval.example/logs', token: 'xxx' });

Notes:
- Configure `EVAL_LOG_ENDPOINT` and optional `EVAL_LOG_TOKEN` via environment variables.
- Accepts only predefined stacks, levels and packages.
