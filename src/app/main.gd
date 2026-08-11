extends Node

const SimulationClock = preload("res://src/sim/simulation_clock.gd")

var clock: SimulationClock

func _ready() -> void:
    clock = SimulationClock.new()
    print("City Steps foundation loaded. Day %d, %02d:%02d" % [clock.day, clock.hour, clock.minute])
