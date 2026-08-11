class_name SimulationClock
extends RefCounted

## Deterministic simulation clock. Rendering delta must never be the source of truth.
const MINUTES_PER_DAY := 24 * 60

var absolute_minute: int = 8 * 60

var day: int:
    get:
        return int(absolute_minute / MINUTES_PER_DAY) + 1

var hour: int:
    get:
        return int((absolute_minute % MINUTES_PER_DAY) / 60)

var minute: int:
    get:
        return absolute_minute % 60

func advance_minutes(amount: int) -> void:
    assert(amount >= 0, "Simulation time cannot move backward through advance_minutes().")
    absolute_minute += amount

func serialize() -> Dictionary:
    return {"absolute_minute": absolute_minute}

func restore(data: Dictionary) -> void:
    absolute_minute = int(data.get("absolute_minute", 8 * 60))
