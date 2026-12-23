
from collections import deque
from threading import Lock
from time import monotonic

from fastapi import HTTPException, Request


class RateLimiter:

    def __init__(self):
        self.requests = {}
        self.lock = Lock()
        self.max_keys = 10000

    def check(self, key, limit, window):

        now = monotonic()

        with self.lock:

            expired = [
                k for k, (timestamps, seconds)
                in self.requests.items()
                if not timestamps
                or now - timestamps[-1] >= seconds
            ]

            for k in expired:
                del self.requests[k]

            if key not in self.requests:

                if len(self.requests) >= self.max_keys:
                    raise HTTPException(
                        status_code=429,
                        detail="Server request limit reached",
                        headers={"Retry-After": "60"}
                    )

                self.requests[key] = (deque(), window)

            timestamps, _ = self.requests[key]

            while (
                timestamps
                and now - timestamps[0] >= window
            ):
                timestamps.popleft()

            if len(timestamps) >= limit:

                retry_after = max(
                    1,
                    int(window - (now - timestamps[0])) + 1
                )

                raise HTTPException(
                    status_code=429,
                    detail="Too many requests. Try again later.",
                    headers={
                        "Retry-After": str(retry_after)
                    }
                )

            timestamps.append(now)


limiter = RateLimiter()


def enforce_rate_limit(
    request: Request,
    action: str,
    limit: int,
    window: int
):

    client_ip = (
        request.client.host
        if request.client
        else "unknown"
    )

    limiter.check(
        key=(action, client_ip),
        limit=limit,
        window=window
    )
