from __future__ import annotations

import ast
import re
from pathlib import Path

from src.core import arena_readiness
from src.main import app
from src.models.evaluation import ArenaRecord, EvidenceRequirement, ExpectedResultField
from src.schemas import arena_records
from src.api.auth import LoginResponse


PROJECT_ROOT = Path(__file__).resolve().parents[2]


def phrase(*parts: str) -> str:
    return " ".join(parts)


def identifier(*parts: str) -> str:
    return "_".join(parts)


def read_project_text(path: str) -> str:
    return (PROJECT_ROOT / path).read_text(encoding="utf-8-sig")


def arena_surface_paths() -> list[str]:
    return [
        "backend/src/api/arena_records.py",
        "backend/src/api/runspecs.py",
        "backend/src/core/arena_readiness.py",
        "backend/src/schemas/arena_records.py",
        "frontend/src/pages/audit/index.tsx",
        "frontend/src/pages/runs/create.tsx",
        "frontend/src/pages/runs/[id].tsx",
        "frontend/src/pages/runs/arena/create.tsx",
        "frontend/src/pages/runs/arena/[id].tsx",
        "frontend/src/pages/runs/arena/readiness.tsx",
        "frontend/src/pages/runs/arena/select.tsx",
        "frontend/src/services/api.ts",
    ]


def arena_surface_text() -> str:
    return "\n".join(read_project_text(path) for path in arena_surface_paths())


def forbidden_arena_field_names() -> set[str]:
    return {
        identifier("source", "manifest", "id"),
        identifier("connector", "id"),
        identifier("adapter", "id"),
        identifier("runner", "id"),
        identifier("endpoint", "url"),
        identifier("webhook", "url"),
        identifier("api", "token"),
        "".join(("cred", "ential")),
        identifier("cred", "ential_status"),
        identifier("platform", "submission", "id"),
        identifier("official", "score"),
        identifier("official", "score_verified"),
        identifier("official", "ranking"),
        identifier("native", "integration_enabled"),
        identifier("model", "invocation_config"),
        identifier("judge", "prompt"),
        identifier("scoring", "formula"),
        identifier("scoring", "engine"),
        identifier("winner", "engine"),
        identifier("execution", "command"),
        identifier("docker", "command"),
        identifier("submission", "command"),
        identifier("platform", "api_status"),
        identifier("leaderboard", "validation_status"),
    }


def forbidden_external_action_phrases() -> list[str]:
    return [
        phrase("external", "platform", "executed"),
        phrase("official", "score", "verified"),
        phrase("platform", "submission", "completed"),
        phrase("model", "judged"),
        phrase("winner", "determined"),
        phrase("benchmark", "completed"),
        phrase("connector", "executed"),
        phrase("adapter", "configured"),
        phrase("runner", "launched"),
        phrase("endpoint", "connected"),
        phrase("evidence", "ingested", "automatically"),
        phrase("run", "benchmark"),
        phrase("submit", "to", "platform"),
        phrase("execute", "challenge"),
        phrase("llm", "judge"),
        phrase("scoring", "engine"),
        phrase("platform", "validated"),
    ]


def forbidden_platform_roots() -> list[str]:
    return [
        "Kaggle",
        "ARC",
        "Inspect",
        "Promptfoo",
        "LangSmith",
        "DeepEval",
        phrase("OpenAI", "Evals"),
        "CodeCombat",
        "OpenAI",
        "Anthropic",
        "Google",
        "chess",
    ]


def contains_platform_root(text: str, root: str) -> bool:
    if " " in root:
        return root.casefold() in text.casefold()
    pattern = re.compile(rf"(?<![a-zA-Z0-9_]){re.escape(root)}(?![a-zA-Z0-9_])", re.IGNORECASE)
    for match in pattern.finditer(text):
        if root == "Inspect" and inspect_match_is_allowed(text, match.start(), match.end()):
            continue
        return True
    return False


def inspect_match_is_allowed(text: str, start: int, end: int) -> bool:
    folded = text.casefold()
    for allowed in (
        "inspect details",
        "inspect tenant governance activity",
    ):
        offset = folded.find(allowed)
        while offset != -1:
            if offset <= start and end <= offset + len(allowed):
                return True
            offset = folded.find(allowed, offset + 1)
    return False


def contains_forbidden_phrase(text: str, phrase_text: str) -> bool:
    return phrase_text.casefold() in text.casefold()


def is_forbidden_platform_route(route_path: str) -> bool:
    route = route_path.casefold()
    forbidden_roots = [
        "/kaggle",
        "/arc",
        "/inspect",
        "/promptfoo",
        "/langsmith",
        "/deepeval",
        "/codecombat",
        "/chess",
    ]
    return any(
        route.startswith(f"/api/v1{root}") or route.startswith(root)
        for root in forbidden_roots
    )


def schema_field_names(schema_class) -> set[str]:
    return set(schema_class.model_fields.keys())


def test_arena_models_and_schemas_do_not_expose_forbidden_fields():
    blocked = forbidden_arena_field_names()
    model_names = set()
    for model in (ArenaRecord, EvidenceRequirement, ExpectedResultField):
        model_names.update(model.__table__.columns.keys())
        model_names.update(name.casefold() for name in dir(model))

    schema_names = set()
    for schema_class in (
        arena_records.ArenaRecordCreate,
        arena_records.ArenaRecordUpdate,
        arena_records.ArenaRecordRead,
        arena_records.ArenaRecordSummary,
        arena_records.ArenaReadinessRead,
        arena_records.EvidenceRequirementCreate,
        arena_records.EvidenceRequirementRead,
        arena_records.ExpectedResultFieldCreate,
        arena_records.ExpectedResultFieldRead,
    ):
        schema_names.update(schema_field_names(schema_class))

    assert blocked.isdisjoint(model_names)
    assert blocked.isdisjoint(schema_names)


def test_arena_production_surfaces_do_not_reference_forbidden_fields_or_roots():
    rendered = arena_surface_text()
    rendered_folded = rendered.casefold()
    for field_name in forbidden_arena_field_names():
        assert field_name.casefold() not in rendered_folded
    for root in forbidden_platform_roots():
        assert not contains_platform_root(rendered, root)


def test_arena_and_governance_copy_does_not_claim_external_actions():
    rendered = arena_surface_text()
    for phrase_text in forbidden_external_action_phrases():
        assert not contains_forbidden_phrase(rendered, phrase_text)


def test_production_routes_do_not_add_platform_specific_roots():
    route_paths = {route.path.casefold() for route in app.routes if hasattr(route, "path")}
    for route_path in route_paths:
        assert not is_forbidden_platform_route(route_path)


def test_arena_enums_remain_platform_neutral():
    enum_values = set()
    enum_values.update(arena_records.ArenaType.__args__)
    enum_values.update(arena_records.EvidenceType.__args__)
    enum_values.update(arena_records.ExpectedResultValueType.__args__)
    enum_values.update(arena_records.MetricDirection.__args__)
    enum_values.update(arena_records.ArenaStatus.__args__)
    enum_values.update(arena_records.ArenaVisibility.__args__)

    rendered = " ".join(enum_values).casefold()
    for root in forbidden_platform_roots():
        assert not contains_platform_root(rendered, root)



def test_platform_root_matching_is_case_insensitive_without_inspect_false_positive():
    assert contains_platform_root("kaggle", "Kaggle")
    assert contains_platform_root("KAGGLE", "Kaggle")
    assert contains_platform_root("promptfoo", "Promptfoo")
    assert contains_platform_root("PROMPTFOO", "Promptfoo")
    assert contains_platform_root("openai", "OpenAI")
    assert contains_platform_root("OPENAI", "OpenAI")
    assert contains_platform_root("codecombat", "CodeCombat")
    assert contains_platform_root("CHESS", "chess")

    assert not contains_platform_root("inspect details", "Inspect")
    assert not contains_platform_root("Inspect tenant governance activity", "Inspect")
    assert contains_platform_root("Inspect platform integration", "Inspect")
    assert contains_platform_root("inspect details and Inspect platform integration", "Inspect")


def test_platform_route_matching_is_case_insensitive():
    assert is_forbidden_platform_route("/kaggle")
    assert is_forbidden_platform_route("/api/v1/kaggle")
    assert is_forbidden_platform_route("/api/v1/KAGGLE")
    assert is_forbidden_platform_route("/api/v1/inspect")
    assert not is_forbidden_platform_route("/api/v1/arena-records")


def test_external_action_phrase_matching_is_case_insensitive():
    assert contains_forbidden_phrase("Official Score Verified", phrase("official", "score", "verified"))
    assert contains_forbidden_phrase("EXTERNAL PLATFORM EXECUTED", phrase("external", "platform", "executed"))
    assert contains_forbidden_phrase("Winner Determined", phrase("winner", "determined"))
    assert contains_forbidden_phrase("Endpoint Connected", phrase("endpoint", "connected"))
    assert contains_forbidden_phrase(
        "Evidence Ingested Automatically",
        phrase("evidence", "ingested", "automatically"),
    )

def test_readiness_outputs_remain_metadata_only_copy():
    readiness_strings = [
        value
        for name, value in vars(arena_readiness).items()
        if name.startswith(("BLOCKER_", "WARNING_", "INFO_")) and isinstance(value, str)
    ]
    rendered = " ".join(readiness_strings).casefold()
    forbidden = [
        "executable",
        "runnable",
        phrase("benchmark", "ready", "to", "run"),
        phrase("platform", "validated"),
        phrase("official", "verification"),
        phrase("endpoint", "connected"),
        phrase("".join(("cred", "ential")), "valid"),
        phrase("model", "evaluation", "started"),
    ]
    for phrase_text in forbidden:
        assert phrase_text not in rendered


def test_login_response_schema_does_not_expose_tenant_identifier():
    assert "tenant_id" not in LoginResponse.model_fields

def test_backend_tests_do_not_bypass_zero_warning_gate():
    tests_root = PROJECT_ROOT / "backend" / "tests"
    forbidden_skip_patterns = [
        ".".join(("pytest", "mark", "skip")),
        ".".join(("pytest", "skip(")),
        "".join(("filter", "warnings")),
        "::".join(("ignore", "warning")),
        " ".join(("-w", "ignore")),
    ]
    for path in tests_root.glob("test_*.py"):
        source = path.read_text(encoding="utf-8-sig").casefold()
        for pattern in forbidden_skip_patterns:
            assert pattern not in source


def test_verify_banned_terms_covers_required_external_first_terms():
    source = read_project_text("backend/tests/verify_banned_terms.py")
    tree = ast.parse(source)
    banned_terms: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id in {
                    "BANNED_TERMS",
                    "CONTEXTUAL_BANNED_TERMS",
                }:
                    value = ast.literal_eval(node.value)
                    banned_terms.update(term.casefold() for term in value)

    expected_exact_terms = {
        "runspec",
        phrase("api", "token"),
        phrase("official", "score", "verified"),
        phrase("official", "ranking", "verified"),
        phrase("llm", "judge"),
        phrase("scoring", "engine"),
        phrase("winner", "determined"),
        phrase("model", "judged", "by", "lablex"),
        phrase("platform", "validated"),
        phrase("external", "platform", "executed"),
        phrase("platform", "submission", "completed"),
        phrase("evidence", "ingested", "automatically"),
    }
    assert expected_exact_terms.issubset(banned_terms)
    assert any("component definition" in term for term in banned_terms)
