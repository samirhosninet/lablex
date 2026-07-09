import ast
import os
import sys

# Banned terms list for user-facing UI and client-facing API/report text.
BANNED_TERMS = [
    "OVERALL WINNER",
    "Winner:",
    "find the winner",
    "Adapter Manifest",
    "Result Schema Manifest",
    "local://",
    "/tmp/",
    "tmp/",
    "Audit Trails",
    "Raw action",
    "Resource ID",
    "Actor ID",
    "Actor / Service",
    "Run Configuration",
    "Lock Configuration",
    "Compatibility Violations",
    "Preflight connection checks",
    "immutable snapshots",
    "internal local evidence paths",
    "RunSpec",
    "Create Run",
    "Launch Run",
    "Execution History",
    "Run Detail",
    "Run Specifier",
    "Component Definition JSON",
    "Component Definition (JSON)",
    "Evaluation Plan ID",
    "Evidence Ingested",
    "executed run parameters",
    "Run Configured",
    "Runs Configured",
    "Launching Run",
    "Launch New Run",
    "No Runs Launched",
    "Start First Run",
    "Back to Run Details",
    "Single Run Evaluation Report",
    "Start Evaluation Arena",
    "Start Evaluation",
    "Run Evaluation",
    "Execute Evaluation",
    "Launch Runner",
    "Review Setup & Start Session",
    "External Evaluation Source",
    "Score Scoreboard",
    "scorecard",
    "scorecards",
    "verified and immutable",
    "platform verification",
    "benchmark completed",
    "Verified Evidence",
    "Verified Result",
    "Verified Rank",
    "Session A Improved",
    "Session B Improved",
    "Baseline Improved",
    "Target Improved",
    "Winner Engine",
    "LLM Judge",
    "LLM judge",
    "scored by LabLex",
    "LabLex decided",
    "Execution Report",
    "official score",
    "official score verified",
    "official ranking",
    "official ranking verified",
    "internal scorer",
    "API token",
    "credential",
    "official support",
    "built-in integration",
    "native integration",
    "platform automation",
    "submit to platform",
    "run benchmark",
    "execute challenge",
    "scoring engine",
    "winner determined",
    "model judged by LabLex",
    "platform validated",
    "external platform executed",
    "platform submission completed",
    "evidence ingested automatically",
    "Run Report",
    "audit actions",
    "raw actor",
    "raw resource",
]

# Broad terms are checked only in user/client-facing surfaces, not arbitrary backend internals.
CONTEXTUAL_BANNED_TERMS = [
    "database",
    "ingestion",
]

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

UI_PATHS_TO_SCAN = [
    os.path.join(PROJECT_ROOT, "frontend", "src", "pages"),
    os.path.join(PROJECT_ROOT, "frontend", "src", "components"),
    os.path.join(PROJECT_ROOT, "backend", "src", "core", "report.py"),
]

API_MESSAGE_FILES = [
    os.path.join(PROJECT_ROOT, "backend", "src", "api", "runspecs.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "api", "runs.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "api", "audit.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "api", "comparisons.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "api", "health.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "core", "quotas.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "core", "tasks.py"),
    os.path.join(PROJECT_ROOT, "backend", "src", "models", "evaluation.py"),
]

IDENTIFIER_EXCEPTIONS = [
    "composedRunSpecId",
    "setComposedRunSpecId",
    "runspecId",
    "runspec_id",
    "runspecs/",
    "runspecData",
    "setRunspecData",
    "runspec_components",
    "setRunspec",
    "const [runspec",
    "runspec?.",
    "RunSpec(Base)",
    "relationship(\"RunSpec\"",
    "listens_for(RunSpec",
    "from src.models.evaluation import",
    "db.query(RunSpec)",
    "RunSpec.id",
    "RunSpec.tenant_id",
]


def is_identifier_only_exception(term, line):
    if term != "RunSpec":
        return False
    return any(exception in line for exception in IDENTIFIER_EXCEPTIONS)


def term_matches(term, line):
    if is_identifier_only_exception(term, line):
        return False
    if term == "Winner:":
        return "Winner:" in line
    if term.lower() == "overall winner":
        disclaimer = "does not calculate model hierarchies, global rankings, global scores, or declare overall winners"
        if disclaimer in line.lower() or disclaimer.replace("overall winners", "overall winner") in line.lower():
            return False
    return term.lower() in line.lower()


def scan_text_file(file_path, terms):
    issues = []
    try:
        with open(file_path, "r", encoding="utf-8-sig") as f:
            lines = f.readlines()
        for line_num, line in enumerate(lines, 1):
            for term in terms:
                if term_matches(term, line):
                    issues.append((line_num, term, line.strip()))
    except Exception as e:
        print(f"Error reading file {file_path}: {e}")
    return issues


def get_source_segment(lines, node):
    if hasattr(node, "lineno") and 1 <= node.lineno <= len(lines):
        return lines[node.lineno - 1].strip()
    return ""


def string_value(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    if isinstance(node, ast.JoinedStr):
        parts = []
        for value in node.values:
            if isinstance(value, ast.Constant) and isinstance(value.value, str):
                parts.append(value.value)
        return "".join(parts)
    return None


def client_facing_string_nodes(tree):
    for node in ast.walk(tree):
        if isinstance(node, ast.keyword) and node.arg == "message":
            value = string_value(node.value)
            if value is not None:
                yield node.value, value
        elif isinstance(node, ast.Dict):
            # API response dictionaries can expose terminology through keys as well as values.
            for key, value_node in zip(node.keys, node.values):
                key_value = string_value(key)
                if key_value is not None:
                    yield key, key_value
                value = string_value(value_node)
                if value is not None:
                    yield value_node, value
        elif isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Attribute) and target.attr == "error_message":
                    value = string_value(node.value)
                    if value is not None:
                        yield node.value, value


def scan_api_messages(file_path):
    issues = []
    try:
        with open(file_path, "r", encoding="utf-8-sig") as f:
            source = f.read()
        lines = source.splitlines()
        tree = ast.parse(source, filename=file_path)
        for node, value in client_facing_string_nodes(tree):
            for term in BANNED_TERMS + CONTEXTUAL_BANNED_TERMS:
                if term_matches(term, value):
                    issues.append((getattr(node, "lineno", 0), term, get_source_segment(lines, node)))
    except Exception as e:
        print(f"Error parsing file {file_path}: {e}")
    return issues


def main():
    print("Starting Banned Terms Sweep...")
    all_issues = {}
    ui_terms = BANNED_TERMS + CONTEXTUAL_BANNED_TERMS

    for path in UI_PATHS_TO_SCAN:
        if not os.path.exists(path):
            continue
        if os.path.isfile(path):
            file_issues = scan_text_file(path, ui_terms)
            if file_issues:
                all_issues[path] = file_issues
        elif os.path.isdir(path):
            for root, dirs, files in os.walk(path):
                for file in files:
                    if file.endswith((".ts", ".tsx", ".js", ".jsx", ".css", ".html", ".py")):
                        file_path = os.path.join(root, file)
                        file_issues = scan_text_file(file_path, ui_terms)
                        if file_issues:
                            all_issues[file_path] = file_issues

    for file_path in API_MESSAGE_FILES:
        if os.path.exists(file_path):
            file_issues = scan_api_messages(file_path)
            if file_issues:
                all_issues[file_path] = file_issues

    if all_issues:
        print("\n[ERROR] Banned terms found in user-facing or client-facing surfaces:")
        for file_path, issues in all_issues.items():
            print(f"\nFile: {file_path}")
            for line_num, term, line_content in issues:
                safe_content = line_content.encode('ascii', errors='replace').decode('ascii')
                print(f"  Line {line_num}: Found '{term}' in: {safe_content}")
        sys.exit(1)

    print("\n[SUCCESS] No banned terms found in user-facing or client-facing surfaces.")
    sys.exit(0)


if __name__ == "__main__":
    main()
