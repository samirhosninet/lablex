import os
import time
import json
import shlex
import shutil
import signal
import tempfile
import subprocess
from typing import Dict, Any
from src.adapters.base import BaseAdapter

class CliAdapter(BaseAdapter):
    """
    CLI execution adapter for LabLex.
    Spawns subprocesses to run external command-line adapter executions.
    Enforces workspace isolation, timeout policies, and captures output logs.
    """

    def execute(self, runspec_snapshot: dict, target_snapshot: dict) -> dict:
        tool_snap = runspec_snapshot.get("snapshots", {}).get("external_tool", {})
        adapter_snap = runspec_snapshot.get("snapshots", {}).get("adapter", {})

        # Determine CLI command to run (priority: tool manifest, fallback: adapter)
        command = tool_snap.get("command") or adapter_snap.get("command")
        if not command:
            raise ValueError("No command specified in external_tool or adapter snapshot.")

        if isinstance(command, str):
            args = shlex.split(command)
        else:
            args = list(command)

        # 1. Create isolated temporary workspace
        temp_dir = tempfile.mkdtemp(prefix="lablex_run_")

        # Write runspec and target snapshots to file in workspace in case tool needs it
        runspec_path = os.path.join(temp_dir, "runspec.json")
        with open(runspec_path, "w", encoding="utf-8") as f:
            json.dump({"runspec": runspec_snapshot, "target": target_snapshot}, f, indent=2)

        # 2. Process arguments replacing placeholders
        output_file_path = os.path.join(temp_dir, "raw_result.json")
        processed_args = []
        for arg in args:
            if isinstance(arg, str):
                arg = arg.replace("{workspace}", temp_dir)
                arg = arg.replace("{output_file}", output_file_path)
                arg = arg.replace("{runspec_json}", runspec_path)
            processed_args.append(arg)

        # 3. Process timeout configuration (default to 600s = 10m)
        timeout = float(tool_snap.get("timeout") or adapter_snap.get("timeout") or 600)

        stdout_path = os.path.join(temp_dir, "stdout.log")
        stderr_path = os.path.join(temp_dir, "stderr.log")

        start_time = time.time()
        terminated_by_timeout = False

        with open(stdout_path, "w", encoding="utf-8") as stdout_file, \
             open(stderr_path, "w", encoding="utf-8") as stderr_file:
            
            # Start process
            process = subprocess.Popen(
                processed_args,
                stdout=stdout_file,
                stderr=stderr_file,
                cwd=temp_dir,
                env={**os.environ, "LABLEX_WORKSPACE": temp_dir}
            )

            # Polling wait loop
            while process.poll() is None:
                if time.time() - start_time > timeout:
                    terminated_by_timeout = True
                    break
                time.sleep(0.2)

            if terminated_by_timeout:
                # Timeout policy: Terminate (SIGTERM) -> wait 5s -> Kill (SIGKILL)
                try:
                    process.terminate()
                    grace_start = time.time()
                    while process.poll() is None:
                        if time.time() - grace_start > 5.0:
                            break
                        time.sleep(0.2)

                    if process.poll() is None:
                        process.kill()
                except Exception:
                    pass
                raise TimeoutError(f"CLI adapter execution run timed out after {timeout} seconds.")

        # 4. Check result and exit status
        return_code = process.returncode
        if return_code != 0:
            stderr_content = ""
            try:
                with open(stderr_path, "r", encoding="utf-8") as err_f:
                    stderr_content = err_f.read()
            except Exception:
                pass
            raise RuntimeError(f"CLI process failed with exit code {return_code}. Stderr: {stderr_content}")

        # 5. Extract results
        results = {}
        if os.path.exists(output_file_path):
            try:
                with open(output_file_path, "r", encoding="utf-8") as res_f:
                    results = json.load(res_f)
            except Exception as e:
                raise ValueError(f"Failed to parse tool JSON output file: {e}")
        else:
            # Fallback to reading stdout as JSON, or as raw string logs
            stdout_content = ""
            try:
                with open(stdout_path, "r", encoding="utf-8") as out_f:
                    stdout_content = out_f.read()
                results = json.loads(stdout_content)
            except Exception:
                results = {
                    "status": "completed",
                    "raw_stdout": stdout_content
                }

        # 6. Clean up temporary directory workspace
        try:
            shutil.rmtree(temp_dir)
        except Exception:
            pass

        return results
