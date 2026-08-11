class_name ContentRegistry
extends RefCounted

## Minimal foundation for stable-ID definitions. Real pack loading/validation comes next.
var _definitions: Dictionary = {}

func register_definition(definition_id: StringName, definition: Variant) -> void:
    assert(not definition_id.is_empty(), "Definition ID is required.")
    assert(not _definitions.has(definition_id), "Duplicate definition ID: %s" % definition_id)
    _definitions[definition_id] = definition

func has_definition(definition_id: StringName) -> bool:
    return _definitions.has(definition_id)

func get_definition(definition_id: StringName) -> Variant:
    assert(_definitions.has(definition_id), "Unknown definition ID: %s" % definition_id)
    return _definitions[definition_id]

func clear() -> void:
    _definitions.clear()
