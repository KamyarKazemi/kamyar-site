class_name SmallMind
extends Node
## A small NPC mind for Godot 4: it notices, remembers, forgets, decides and gossips. No AI model.
## Add it as a child of each NPC's CharacterBody3D. Keep walls on collision layer 1 and people off it.

@export_range(0, 1) var temper := 0.5        # how fast it gets angry
@export_range(0, 1) var fearfulness := 0.5   # how easily it is scared
@export_range(0, 1) var credulity := 0.5     # how easily it believes what it is told

static var next_id := 1
var memories: Array[Dictionary] = []
@onready var body: Node3D = get_parent()

func _ready() -> void:
	add_to_group("minds")

## Call this when somebody does something. Every mind works out for itself whether it noticed.
static func report(who: Node3D, did: String, victim: Node3D, harm: float, threat: float) -> void:
	var deed := {"id": next_id, "who": who, "did": did, "victim": victim, "harm": harm, "threat": threat}
	next_id += 1
	who.get_tree().call_group("minds", "witness", deed)

func can_see(point: Vector3) -> bool:
	var to := point - body.global_position
	if to.length() > 18.0 or (-body.global_basis.z).angle_to(to) > deg_to_rad(70.0):
		return false
	var eyes := body.global_position + Vector3.UP * 1.6
	var ray := PhysicsRayQueryParameters3D.create(eyes, point + Vector3.UP * 1.2, 1)
	return body.get_world_3d().direct_space_state.intersect_ray(ray).is_empty()

func witness(deed: Dictionary) -> void:
	if deed.who == body:
		return                                   # nobody holds a grudge against themselves
	var mine: bool = deed.victim == body
	var place: Node3D = deed.victim if deed.victim else deed.who
	if not mine and not can_see(place.global_position):
		return
	memories = memories.filter(func(m: Dictionary) -> bool: return left(m) > 0.02)   # let go of old news
	var share := 1.0 if mine else 0.4            # what happens to me weighs more
	memories.append({
		"id": deed.id, "who": deed.who, "did": deed.did, "victim": deed.victim, "belief": 1.0,
		"dislike": deed.harm * share,
		"fear": deed.threat * share * lerpf(0.3, 1.2, fearfulness),
		"learned": now(), "half_life": 600.0 if mine else 120.0,
	})

func now() -> float:
	return Time.get_ticks_msec() / 1000.0

func left(memory: Dictionary) -> float:
	return memory.belief * pow(0.5, (now() - memory.learned) / memory.half_life)

func feel(who: Node3D, feeling: String) -> float:
	var total := 0.0
	for m in memories:
		if m.who == who:
			total += m[feeling] * left(m)
	return clampf(total, 0.0, 1.0)

func decide(who: Node3D) -> String:
	var near := 1.0 - smoothstep(2.0, 10.0, body.global_position.distance_to(who.global_position))
	var dislike := feel(who, "dislike")
	var fear := feel(who, "fear")
	var scores := {
		"carry on": 0.35,
		"confront": near * dislike * lerpf(0.4, 1.3, temper) * (1.0 - fear * 0.6),
		"avoid": near * (fear * 0.9 + dislike * 0.45),
	}
	var best := "carry on"
	for act: String in scores:
		if scores[act] > scores[best]:
			best = act
	return best

func gossip_with(listener: SmallMind) -> void:
	var news := {}
	for m in memories:
		var known := listener.memories.any(func(x: Dictionary) -> bool: return x.id == m.id)
		if known or m.who == listener.body:
			continue
		if news.is_empty() or m.dislike * left(m) > news.dislike * left(news):
			news = m                             # the thing that bothers me most
	if not news.is_empty():
		listener.hear(news, body)

func hear(news: Dictionary, teller: Node3D) -> void:
	var m := news.duplicate()
	m.belief = clampf(news.belief * (0.3 + credulity * 0.7) - feel(teller, "dislike"), 0.0, 1.0)
	m.learned = now()
	m.half_life = 300.0
	memories.append(m)
