import time
import logging
import redis
from typing import Tuple, Dict, List
from src.core.config import settings
from src.core.errors import LabLexException

logger = logging.getLogger(__name__)

# Redis Client
try:
    redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=1.0)
except Exception as e:
    redis_client = None
    logger.warning(f"Could not connect to Redis for circuit breaker: {e}")

class CircuitBreaker:
    """
    Stateful distributed circuit breaker for LabLex external tools.
    States: closed, open, half-open
    Transitions:
      - closed -> open: 5 consecutive failures within 5 minutes (300 seconds)
      - open -> half-open: after 60-second cooldown
      - half-open -> closed: if probe request succeeds
      - half-open -> open: if probe request fails
    """
    
    # Fallback memory stores if Redis is unavailable
    _local_state: Dict[str, str] = {}
    _local_failures: Dict[str, List[float]] = {}
    _local_last_change: Dict[str, float] = {}

    @classmethod
    def _get_redis_client(cls):
        global redis_client
        if redis_client is None:
            try:
                redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=1.0)
            except Exception:
                pass
        return redis_client

    @classmethod
    def get_state(cls, tool_id: str) -> str:
        client = cls._get_redis_client()
        now = time.time()
        
        state_key = f"circuit_breaker:{tool_id}:state"
        time_key = f"circuit_breaker:{tool_id}:last_state_change"

        state = "closed"
        last_change = 0.0

        if client:
            try:
                val = client.get(state_key)
                if val:
                    state = val
                last_change_str = client.get(time_key)
                last_change = float(last_change_str) if last_change_str else 0.0
            except Exception as e:
                logger.warning(f"Redis get failed in circuit breaker: {e}. Falling back to memory.")
                client = None
        
        if not client:
            state = cls._local_state.get(tool_id, "closed")
            last_change = cls._local_last_change.get(tool_id, 0.0)

        if state == "open":
            cooldown = 60.0
            if now - last_change >= cooldown:
                # Transition open -> half-open
                state = "half-open"
                cls._set_state(tool_id, "half-open")
                logger.info(f"Circuit breaker for tool '{tool_id}' transitioned to half-open.")
                
        return state

    @classmethod
    def _set_state(cls, tool_id: str, state: str):
        client = cls._get_redis_client()
        now = time.time()
        
        state_key = f"circuit_breaker:{tool_id}:state"
        time_key = f"circuit_breaker:{tool_id}:last_state_change"

        if client:
            try:
                client.set(state_key, state)
                client.set(time_key, str(now))
                return
            except Exception as e:
                logger.warning(f"Redis set failed in circuit breaker: {e}. Falling back to memory.")
                client = None
                
        cls._local_state[tool_id] = state
        cls._local_last_change[tool_id] = now

    @classmethod
    def record_success(cls, tool_id: str):
        state = cls.get_state(tool_id)
        
        # Reset failures list
        client = cls._get_redis_client()
        fail_key = f"circuit_breaker:{tool_id}:failures"
        
        if client:
            try:
                client.delete(fail_key)
            except Exception as e:
                logger.warning(f"Redis delete failed in circuit breaker: {e}. Falling back to memory.")
                client = None
                
        if not client:
            cls._local_failures.pop(tool_id, None)

        if state == "half-open" or state == "open":
            cls._set_state(tool_id, "closed")
            logger.info(f"Circuit breaker for tool '{tool_id}' closed successfully after probe request succeeded.")

    @classmethod
    def record_failure(cls, tool_id: str):
        state = cls.get_state(tool_id)
        now = time.time()
        
        if state == "half-open":
            # half-open -> open (failure on probe)
            cls._set_state(tool_id, "open")
            logger.warning(f"Circuit breaker for tool '{tool_id}' opened again after probe request failed.")
            return

        # Closed state: record failure and check threshold (5 failures in 5 mins)
        client = cls._get_redis_client()
        fail_key = f"circuit_breaker:{tool_id}:failures"
        
        failures = []
        if client:
            try:
                # Add to list and keep 5m window
                client.rpush(fail_key, str(now))
                # Set expire on list (5 minutes)
                client.expire(fail_key, 300)
                
                # Fetch all failures
                all_fails = client.lrange(fail_key, 0, -1)
                failures = [float(f) for f in all_fails]
            except Exception as e:
                logger.warning(f"Redis failure recording failed: {e}. Falling back to memory.")
                client = None

        if not client:
            if tool_id not in cls._local_failures:
                cls._local_failures[tool_id] = []
            cls._local_failures[tool_id].append(now)
            failures = cls._local_failures[tool_id]

        # Filter out failures older than 5 minutes (300 seconds)
        cutoff = now - 300.0
        valid_failures = [f for f in failures if f >= cutoff]

        # Update lists with filtered failures
        if client:
            try:
                # Clean the list in Redis by removing outdated elements
                client.delete(fail_key)
                if valid_failures:
                    client.rpush(fail_key, *[str(f) for f in valid_failures])
                    client.expire(fail_key, 300)
            except Exception:
                pass
        else:
            cls._local_failures[tool_id] = valid_failures

        if len(valid_failures) >= 5:
            # Transition closed -> open
            cls._set_state(tool_id, "open")
            logger.error(f"Circuit breaker for tool '{tool_id}' opened due to 5 consecutive failures in 5 minutes.")

    @classmethod
    def check_circuit(cls, tool_id: str):
        state = cls.get_state(tool_id)
        if state == "open":
            # Calculate remaining cooldown seconds
            client = cls._get_redis_client()
            time_key = f"circuit_breaker:{tool_id}:last_state_change"
            last_change = 0.0
            if client:
                try:
                    last_change_str = client.get(time_key)
                    last_change = float(last_change_str) if last_change_str else 0.0
                except Exception:
                    client = None
            if not client:
                last_change = cls._local_last_change.get(tool_id, 0.0)

            elapsed = time.time() - last_change
            retry_after = max(1, int(60.0 - elapsed))
            
            raise LabLexException(
                code="TOOL_CIRCUIT_OPEN",
                message="External tool is temporarily unavailable due to repeated failures.",
                status_code=503,
                details={
                    "retryable": True,
                    "retry_after_seconds": retry_after
                }
            )
