class_name RegionRuntime
extends RefCounted

## Runtime-facing region identity/coordinate anchor. Geodata ingestion belongs in Region Builder.
var region_id: StringName
var origin_latitude: float
var origin_longitude: float
var projected_crs: String

func _init(id: StringName = &"", origin_lat: float = 0.0, origin_lon: float = 0.0, crs: String = "") -> void:
    region_id = id
    origin_latitude = origin_lat
    origin_longitude = origin_lon
    projected_crs = crs

func is_configured() -> bool:
    return not region_id.is_empty()
