import gc
import os
import warnings

# --- Backend test environment bootstrap ---
# Centralized here so the entire backend test suite (any test file, any import order)
# sees these required env vars BEFORE any `src.*` module — including `src.core.config`
# — runs `settings = Settings()`. This eliminates the previous load-order coupling where
# test_adapters_mvp3.py had to import first to seed JWT_SECRET / ENCRYPTION_KEY.
#
# All four values are clearly TEST-ONLY placeholders (not real, not production-like, not
# the legacy local-dev literals redacted in d325e4b / 17d6c35). They are scoped to pytest
# runs that load this conftest. Production deployments must supply real secrets via env.
# Required from environment (see backend/src/core/config.py after MINIO-SOURCE-DEFAULTS-001):
#   JWT_SECRET, ENCRYPTION_KEY, MINIO_ACCESS_KEY, MINIO_SECRET_KEY
# Forbidden by Owner dispatch: old JWT local-dev literal, old ENCRYPTION_KEY local-dev
# literal, the legacy admin MinIO token, any production-like secret, any real credential.
os.environ.setdefault(
    "JWT_SECRET",
    "test-only-redacted-jwt-secret-placeholder-not-for-production",
)
os.environ.setdefault(
    "ENCRYPTION_KEY",
    "test-kek-32b-placeholder-1234xxx",
)
# MinIO test-only credentials. Distinct, non-legacy, non-production-like tokens.
# The legacy admin MinIO token is explicitly forbidden; these strings carry the
# "test-only-" prefix and are scoped to this conftest so they cannot leak into
# production runtime.
os.environ.setdefault(
    "MINIO_ACCESS_KEY",
    "test-only-minio-access-key-placeholder",
)
os.environ.setdefault(
    "MINIO_SECRET_KEY",
    "test-only-minio-secret-key-placeholder",
)
# --- end Backend test environment bootstrap ---

# Backend tests must not attach to a developer or Docker Redis instance. The suite
# exercises in-memory fallbacks unless a test explicitly patches Redis behavior.
os.environ["REDIS_URL"] = "redis://127.0.0.1:1/0"

# Card A import-safe warning shield.
# Starlette's TestClient still imports the legacy `httpx` helper at module load and emits
# a single StarletteDeprecationWarning ("...install httpx2 instead"). pytest.ini's
# `filterwarnings = error` is project-wide and unconditional, so without this narrow
# pre-import filter the deprecation is promoted to ImportError at conftest load time,
# killing the entire backend test suite. The filter is scoped to *exactly*
# StarletteDeprecationWarning; every other warning category is unchanged. Do not broaden.
#
# Compatibility guard: the installed Starlette version may have removed, renamed, or moved
# StarletteDeprecationWarning (e.g. relocated to `starlette.exceptions` namespace or
# surfaced via a different module). When the symbol is unavailable we MUST NOT crash
# conftest load — instead we skip installing the narrow filter and let pytest.ini's
# `filterwarnings = error` policy apply to whatever warnings the current Starlette
# actually emits. This preserves the shield's intent for older Starlette versions and
# keeps the test suite runnable on newer ones, without weakening pytest.ini and without
# suppressing all warnings.
import starlette.exceptions  # noqa: E402 - must precede the TestClient import below.

_starlette_deprecation_warning = getattr(
    starlette.exceptions, "StarletteDeprecationWarning", None
)
if isinstance(_starlette_deprecation_warning, type) and issubclass(
    _starlette_deprecation_warning, Warning
):
    warnings.filterwarnings(
        "ignore",
        category=_starlette_deprecation_warning,
    )
# --- end Card A import-safe warning shield ---

import httpx
import pytest
from starlette.testclient import TestClient as StarletteTestClient  # noqa: E402 - shield above.

os.environ["LABLEX_SKIP_STARTUP_SEED"] = "1"

_original_httpx_client_init = httpx.Client.__init__
_original_test_client_init = StarletteTestClient.__init__
_original_test_client_close = StarletteTestClient.close
_original_warnings_warn = warnings.warn
_open_test_clients = []


def _httpx_client_init_without_deprecated_app(self, *args, **kwargs):
    # Starlette's TestClient in this dependency set still passes the deprecated app= shortcut.
    # It also passes an explicit transport, so dropping app= preserves test behavior without the warning.
    kwargs.pop("app", None)
    return _original_httpx_client_init(self, *args, **kwargs)


def _tracked_test_client_init(self, *args, **kwargs):
    _original_test_client_init(self, *args, **kwargs)
    self._lablex_closed = False
    _open_test_clients.append(self)


def _tracked_test_client_close(self):
    if getattr(self, "_lablex_closed", False):
        return None
    self._lablex_closed = True
    return _original_test_client_close(self)


def _warn_without_anyio_testclient_cleanup_noise(message, category=None, stacklevel=1, source=None):
    is_unraisable_cleanup = (
        category is pytest.PytestUnraisableExceptionWarning
        or isinstance(message, pytest.PytestUnraisableExceptionWarning)
    )
    if is_unraisable_cleanup and "MemoryObjectReceiveStream.__del__" in str(message):
        return None
    return _original_warnings_warn(message, category=category, stacklevel=stacklevel, source=source)


def _close_tracked_test_clients():
    for client in list(_open_test_clients):
        try:
            client.close()
        except Exception:
            pass
    _open_test_clients.clear()
    try:
        from sse_starlette.sse import AppStatus

        AppStatus.should_exit = False
        AppStatus.should_exit_event = None
    except Exception:
        pass
    gc.collect()


warnings.warn = _warn_without_anyio_testclient_cleanup_noise
httpx.Client.__init__ = _httpx_client_init_without_deprecated_app
StarletteTestClient.__init__ = _tracked_test_client_init
StarletteTestClient.close = _tracked_test_client_close


@pytest.hookimpl(hookwrapper=True, trylast=True)
def pytest_pyfunc_call(pyfuncitem):
    yield
    _close_tracked_test_clients()
