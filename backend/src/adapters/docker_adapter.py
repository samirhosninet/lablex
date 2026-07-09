import os
import re
import time
import json
import shlex
import shutil
import tempfile
import subprocess
from typing import Dict, Any
from src.adapters.base import BaseAdapter
from src.core.config import settings

class DockerAdapter(BaseAdapter):
    """
    Docker execution adapter for LabLex.
    
    [DEV/LOCAL ONLY IMPLEMENTATION]:
    This implementation is intended solely for local development and testing. 
    Mounting /var/run/docker.sock is strictly forbidden to prevent container breakouts.
    
    [PRODUCTION DELEGATION]:
    In production environments, direct execution on the worker's shared Docker daemon
    is strictly forbidden. Execution must be delegated to isolated serverless VM container 
    runtimes (such as AWS Fargate, GCP Cloud Run, or Kubernetes Jobs with gVisor sandboxing).
    """

    def execute(self, runspec_snapshot: dict, target_snapshot: dict) -> dict:
        # 0. Reject execution if in production mode
        is_production = getattr(settings, "ENVIRONMENT", "development").lower() == "production"
        if is_production:
            raise RuntimeError(
                "Local Docker execution is rejected in production mode. "
                "Container execution must be delegated to isolated serverless VM runtimes."
            )

        tool_snap = runspec_snapshot.get("snapshots", {}).get("external_tool", {})
        adapter_snap = runspec_snapshot.get("snapshots", {}).get("adapter", {})

        # 1. Resolve configuration parameters
        image = tool_snap.get("image") or adapter_snap.get("image")
        if not image:
            raise ValueError("No Docker image specified in external_tool or adapter snapshot.")

        # Validate image format to prevent shell injection
        if not re.match(r"^[a-zA-Z0-9/_.:-]+$", image):
            raise ValueError(f"Invalid characters in Docker image name: '{image}'")

        # Validate image is in allowlist
        allowed_images = getattr(settings, "ALLOWED_DOCKER_IMAGES", [])
        if image not in allowed_images:
            raise ValueError(f"Docker image '{image}' is not in the allowed list of images.")

        command = tool_snap.get("command") or adapter_snap.get("command") or ""
        
        # Resource limits are mandatory
        cpu_limit = tool_snap.get("cpu_limit") or adapter_snap.get("cpu_limit")
        memory_limit = tool_snap.get("memory_limit") or adapter_snap.get("memory_limit")
        if not cpu_limit or not memory_limit:
            raise ValueError("CPU and memory limits are mandatory for Docker execution.")

        cpu_limit = str(cpu_limit)
        memory_limit = str(memory_limit)

        # Map memory limit format (e.g. 2Gi -> 2g, 512Mi -> 512m)
        if memory_limit.endswith("Gi"):
            docker_mem = memory_limit.replace("Gi", "g")
        elif memory_limit.endswith("Mi"):
            docker_mem = memory_limit.replace("Mi", "m")
        else:
            docker_mem = memory_limit

        # Timeout settings are mandatory
        timeout_val = tool_snap.get("timeout") or adapter_snap.get("timeout")
        if not timeout_val:
            raise ValueError("Execution timeout is mandatory for Docker execution.")
        try:
            timeout = float(timeout_val)
        except ValueError:
            raise ValueError("Execution timeout must be a valid number.")

        # 2. Create isolated temporary workspace
        temp_dir = tempfile.mkdtemp(prefix="lablex_docker_")
        try:
            # Write runspec and target snapshots to file in workspace
            runspec_path = os.path.join(temp_dir, "runspec.json")
            with open(runspec_path, "w", encoding="utf-8") as f:
                json.dump({"runspec": runspec_snapshot, "target": target_snapshot}, f, indent=2)

            output_file_path = os.path.join(temp_dir, "raw_result.json")

            # 3. Construct docker run command
            # Mounting /var/run/docker.sock is strictly forbidden to prevent container breakouts.
            # Volume mount is restricted to the temporary workspace directory.
            # Default network mode is none.
            network_mode = tool_snap.get("network_mode") or adapter_snap.get("network_mode") or "none"
            if network_mode not in ("none", "bridge"):
                network_mode = "none"

            docker_args = [
                "docker", "run", "--rm",
                "-v", f"{temp_dir}:/workspace",
                "-w", "/workspace",
                f"--cpus={cpu_limit}",
                f"--memory={docker_mem}",
                "--network", network_mode,
            ]

            # Add environment variables if specified
            env_vars = {
                **(adapter_snap.get("env") or {}),
                **(tool_snap.get("env") or {})
            }
            for k, v in env_vars.items():
                docker_args += ["-e", f"{k}={v}"]

            docker_args.append(image)

            # Process command arguments and verify no unauthorized flags/mounts are passed
            if command:
                if isinstance(command, str):
                    cmd_parts = shlex.split(command)
                else:
                    cmd_parts = list(command)

                processed_parts = []
                for part in cmd_parts:
                    if isinstance(part, str):
                        # Reject volume mount injection in user arguments
                        if any(flag in part for flag in ["-v", "--volume", "--mount", "/var/run/docker.sock"]):
                            raise ValueError("Volume mounts and docker socket mounts are strictly forbidden in user arguments.")
                        # Replace paths with paths inside the container (/workspace/...)
                        part = part.replace("{workspace}", "/workspace")
                        part = part.replace("{output_file}", "/workspace/raw_result.json")
                        part = part.replace("{runspec_json}", "/workspace/runspec.json")
                    processed_parts.append(part)
                docker_args += processed_parts


            stdout_path = os.path.join(temp_dir, "stdout.log")
            stderr_path = os.path.join(temp_dir, "stderr.log")

            start_time = time.time()
            terminated_by_timeout = False

            # 4. Spawning container execution
            with open(stdout_path, "w", encoding="utf-8") as stdout_file, \
                 open(stderr_path, "w", encoding="utf-8") as stderr_file:
                
                try:
                    process = subprocess.Popen(
                        docker_args,
                        stdout=stdout_file,
                        stderr=stderr_file,
                        cwd=temp_dir
                    )
                except FileNotFoundError:
                    raise RuntimeError("Docker CLI executable 'docker' was not found on the host system.")

                # Wait loop with timeout policy
                while process.poll() is None:
                    if time.time() - start_time > timeout:
                        terminated_by_timeout = True
                        break
                    time.sleep(0.2)

                if terminated_by_timeout:
                    # Timeout policy: SIGTERM -> grace (5s) -> SIGKILL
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
                    raise TimeoutError(f"Docker container run timed out after {timeout} seconds.")

            # 5. Check exit status
            return_code = process.returncode
            if return_code != 0:
                stderr_content = ""
                try:
                    with open(stderr_path, "r", encoding="utf-8") as err_f:
                        stderr_content = err_f.read()
                except Exception:
                    pass
                raise RuntimeError(f"Docker process failed with exit code {return_code}. Stderr: {stderr_content}")

            # 6. Extract results from output file
            results = {}
            if os.path.exists(output_file_path):
                try:
                    with open(output_file_path, "r", encoding="utf-8") as res_f:
                        results = json.load(res_f)
                except Exception as e:
                    raise ValueError(f"Failed to parse Docker container JSON output: {e}")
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

            return results
        finally:
            # 7. Clean up temporary directory workspace
            try:
                shutil.rmtree(temp_dir)
            except Exception:
                pass

        return results
