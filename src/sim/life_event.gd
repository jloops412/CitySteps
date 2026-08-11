class_name LifeEvent
extends RefCounted

var event_id: StringName
var game_minute: int
var event_type: StringName
var actor_ids: Array[StringName] = []
var place_id: StringName
var causes: Array[StringName] = []
var deltas: Dictionary = {}
var presentation_key: StringName
var shareability: StringName = &"normal"

func serialize() -> Dictionary:
    return {
        "event_id": String(event_id),
        "game_minute": game_minute,
        "event_type": String(event_type),
        "actor_ids": actor_ids.map(func(value: StringName) -> String: return String(value)),
        "place_id": String(place_id),
        "causes": causes.map(func(value: StringName) -> String: return String(value)),
        "deltas": deltas.duplicate(true),
        "presentation_key": String(presentation_key),
        "shareability": String(shareability)
    }
