"""Smoke tests for the loader stub so CI is green from the first commit."""

import re
from pathlib import Path

import __init__ as pack


def test_web_directory_exported():
    assert pack.WEB_DIRECTORY == "./web/dist"


def test_node_mappings_exported():
    assert isinstance(pack.NODE_CLASS_MAPPINGS, dict)
    assert isinstance(pack.NODE_DISPLAY_NAME_MAPPINGS, dict)


def test_frontend_dependency_is_a_floor_not_a_pin():
    """comfyui-frontend-package belongs to ComfyUI; ``==`` would downgrade the host's copy."""
    pyproject = (Path(pack.__file__).parent / "pyproject.toml").read_text(encoding="utf-8")
    specs = re.findall(r'^\s*"comfyui-frontend-package([^"]*)",', pyproject, re.MULTILINE)
    assert specs == [">=1.40.0"]
