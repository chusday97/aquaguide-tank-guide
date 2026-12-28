#!/usr/bin/env python3
import importlib.util
from pathlib import Path

script_path = Path(__file__).resolve().parent / "add_feeding_profiles_to_fish_data.py"
spec = importlib.util.spec_from_file_location("feeding_builder", script_path)
module = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(module)

shrimp = module.fallback_profile({
    "name": "大和藻虾",
    "category": "虾螺蟹",
    "temperament": "Peaceful",
    "size": "Small",
})
assert shrimp["dietType"] != "Autotroph"
assert shrimp["feedingType"] != "光合作用"

plant = module.fallback_profile({
    "name": "绿藻球",
    "category": "水草",
    "temperament": "",
    "size": "",
})
assert plant["dietType"] == "Autotroph"
assert plant["feedingType"] == "光合作用"

print("feeding fallback life-type priority PASS: shrimp/snail/crab classification outranks incidental plant-keyword matches")
