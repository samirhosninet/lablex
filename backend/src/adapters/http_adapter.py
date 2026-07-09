import time
import httpx
from typing import Dict, Any
from src.adapters.base import BaseAdapter

class HttpAdapter(BaseAdapter):
    """
    HTTP execution adapter for LabLex.
    Sends HTTP requests to external APIs with exponential backoff retries
    for handling transient connection and server errors (502, 503, 504).
    """

    def execute(self, runspec_snapshot: dict, target_snapshot: dict) -> dict:
        tool_snap = runspec_snapshot.get("snapshots", {}).get("external_tool", {})
        adapter_snap = runspec_snapshot.get("snapshots", {}).get("adapter", {})

        # Resolve request details (priority: tool, fallback: adapter, fallback: target)
        endpoint = tool_snap.get("endpoint") or adapter_snap.get("endpoint") or target_snapshot.get("endpoint")
        if not endpoint:
            raise ValueError("No HTTP endpoint specified in external_tool, adapter, or target snapshot.")

        method = tool_snap.get("method") or adapter_snap.get("method") or "POST"
        
        headers = {
            "Content-Type": "application/json",
            **(tool_snap.get("headers") or {}),
            **(adapter_snap.get("headers") or {}),
            **(target_snapshot.get("headers") or {})
        }

        # Build payload
        payload = {
            "runspec": runspec_snapshot,
            "target": target_snapshot
        }

        # Retry configuration
        max_retries = int(adapter_snap.get("max_retries") or tool_snap.get("max_retries") or 3)
        backoff_factor = float(adapter_snap.get("backoff_factor") or tool_snap.get("backoff_factor") or 2.0)
        initial_delay = float(adapter_snap.get("initial_delay") or tool_snap.get("initial_delay") or 1.0)

        retries = 0
        delay = initial_delay

        with httpx.Client(timeout=30.0, trust_env=False) as client:
            while True:
                try:
                    response = client.request(
                        method=method,
                        url=endpoint,
                        headers=headers,
                        json=payload
                    )

                    # Transient server errors: retry
                    if response.status_code in (502, 503, 504) and retries < max_retries:
                        retries += 1
                        time.sleep(delay)
                        delay *= backoff_factor
                        continue

                    response.raise_for_status()
                    return response.json()

                except (httpx.RequestError, httpx.HTTPStatusError) as e:
                    # Network connection or transient errors: check retry eligibility
                    is_transient_status = False
                    if isinstance(e, httpx.HTTPStatusError) and e.response is not None:
                        is_transient_status = e.response.status_code in (502, 503, 504)

                    is_network_err = isinstance(e, httpx.RequestError)

                    if (is_transient_status or is_network_err) and retries < max_retries:
                        retries += 1
                        time.sleep(delay)
                        delay *= backoff_factor
                        continue
                    else:
                        raise RuntimeError(f"HTTP Adapter request failed after {retries} retries. Error: {e}")
