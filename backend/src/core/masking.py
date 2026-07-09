import re
from typing import Any

# Unified regexes for masking internal paths and references, supporting spaces in folder names
# 1. local://...
LOCAL_PATH_RE = re.compile(r"local://(?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+")
# 2. minio://...
MINIO_PATH_RE = re.compile(r"minio://(?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+")
# 3. backend/temp_storage/...
TEMP_STORAGE_RE = re.compile(r"\bbackend/temp_storage/(?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+")
# 4. /tmp/... or tmp/...
TEMP_PATH_RE = re.compile(r"(?:/tmp/(?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+|\btmp/(?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+)")
# 5. /home/..., /mnt/..., /var/...
LINUX_PATH_RE = re.compile(r"/(?:home|mnt|var)/(?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+")
# 6. Windows absolute paths: C:\..., D:\...
WINDOWS_PATH_RE = re.compile(r"[a-zA-Z]:[\\/](?:[\w\-\./\\:]| (?=[\w\-\./\\:]+[\\/]))+")

def mask_string(val: str) -> str:
    """
    Masks internal paths and references inside a single string.
    """
    if not val:
        return val
    val = LOCAL_PATH_RE.sub("[REDACTED_LOCAL_PATH]", val)
    val = MINIO_PATH_RE.sub("[REDACTED_PATH]", val)
    val = TEMP_STORAGE_RE.sub("[REDACTED_PATH]", val)
    val = TEMP_PATH_RE.sub("[REDACTED_TEMP_PATH]", val)
    val = LINUX_PATH_RE.sub("[REDACTED_PATH]", val)
    val = WINDOWS_PATH_RE.sub("[REDACTED_PATH]", val)
    return val

def mask_value(val: Any) -> Any:
    """
    Recursively scans and masks strings inside lists, dicts, tuples, sets, or nested structures.
    Also recursively masks dictionary keys if they are strings.
    """
    if isinstance(val, str):
        return mask_string(val)
    elif isinstance(val, dict):
        return {mask_value(k): mask_value(v) for k, v in val.items()}
    elif isinstance(val, list):
        return [mask_value(x) for x in val]
    elif isinstance(val, tuple):
        return tuple(mask_value(x) for x in val)
    elif isinstance(val, set):
        return {mask_value(x) for x in val}
    return val
