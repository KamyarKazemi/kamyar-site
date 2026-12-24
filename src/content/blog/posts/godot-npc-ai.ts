import type { Post } from '../types';

// The code here is cut from public/blog/godot-npc-ai/small_mind.gd, which was run and tested in Godot 4.7.2. Change both together.
// The numbers are from the NPC Minds repository, its tests and the voiceover of the NPC Minds video.
const at = '/blog/godot-npc-ai';
const repo = 'https://github.com/KamyarKazemi/npc-minds';
const video = 'https://www.youtube.com/watch?v=3dc9WOKcGBA';

export const godotNpcAi: Post = {
  slug: 'godot-npc-ai',
  lang: 'en',
  title: 'Godot NPC AI that remembers and gossips, without an LLM',
  description: 'Build Godot 4 NPCs that see, remember, forget, decide and gossip, in plain GDScript with no AI model. Tested code to paste, and a free add-on.',
  tag: 'Games',
  date: '2026-12-24',
  cover: { src: `${at}/cover.webp`, alt: 'A dark crowd of paper figures with glowing red eyes, under the words: they know.', width: 1280, height: 720 },
  reel: video,
  blocks: [
    { p: 'Tariq steals a loaf of bread. The Baker gets in his face. So Tariq walks over to his friend Leila and tells her *the Baker picked a fight with him*. He leaves out the bread. She wasn’t there, she likes him, and she believes it.' },
    { p: 'I didn’t write that scene. I set up two things: the theft, and that Leila is his friend. The rest came out of NPC Minds, my free add-on for Godot 4. This is one recorded run, picked because the story comes out clean. In others the news takes another route, or never gets round.' },
    { video: `${at}/demo.mp4`, poster: `${at}/demo.webp`, alt: 'Tariq steals from the Baker’s stall, the Baker confronts him, and Tariq walks to Leila and says: You know what the Baker did? The Baker got in my face! I’m not letting that go.', width: 800, height: 450, cap: 'Recorded from the example scene, 13 seconds, no sound. Simple shapes, real decisions.' },
    { p: 'There is no AI model inside these characters. No chatbot, no API key, nothing online. It is plain GDScript: memories, a few personality numbers, and a score for every choice. Below we build a small version you can paste into your own project. Then I show what the full add-on does on top.', note: ['TO BE CLEAR', 'I’m not a professional game designer. I designed how these people should behave, and used AI to help me write and test the code.'] },

    { h: 'Do you need a language model for NPC AI?' },
    { p: 'Only if you want characters who can talk about anything. A language model is good at that, but in a game it comes with problems:' },
    { list: [
      'It can say anything, including something that breaks your story.',
      'It is slow. At 60 FPS a frame lasts about 16.7 milliseconds. A model often needs a good part of a second just to start answering.',
      'Run it on the player’s machine and it fights the game for the same hardware. Run it online and it costs money, and stops working without a connection.',
    ] },
    { p: 'If what you want is people who *notice things, hold grudges and talk behind your back*, you don’t need one. You need five steps: notice, judge, fade, decide, gossip.' },

    { h: 'What you need' },
    { p: `Godot 4, a 3D scene, and NPCs that are a CharacterBody3D. I tested this in Godot 4.7.2. Keep walls on collision layer 1 and people on any other layer, or they will block each other’s view. Download [small_mind.gd](${at}/small_mind.gd), or build it from the pieces below, and add it as a child node called SmallMind under each NPC.` },
    { file: 'small_mind.gd · the start', code: `class_name SmallMind
extends Node

@export_range(0, 1) var temper := 0.5        # how fast it gets angry
@export_range(0, 1) var fearfulness := 0.5   # how easily it is scared
@export_range(0, 1) var credulity := 0.5     # how easily it believes what it is told

static var next_id := 1
var memories: Array[Dictionary] = []
@onready var body: Node3D = get_parent()

func _ready() -> void:
	add_to_group("minds")` },

    { h: '1. Notice: who saw it?' },
    { p: 'In many games a theft flips one switch, and the whole town knows, even people who were miles away. Here you only say what happened. *Every mind works out for itself* whether it noticed.' },
    { file: 'small_mind.gd · notice', code: `static func report(who: Node3D, did: String, victim: Node3D, harm: float, threat: float) -> void:
	var deed := {"id": next_id, "who": who, "did": did, "victim": victim, "harm": harm, "threat": threat}
	next_id += 1
	who.get_tree().call_group("minds", "witness", deed)

func can_see(point: Vector3) -> bool:
	var to := point - body.global_position
	if to.length() > 18.0 or (-body.global_basis.z).angle_to(to) > deg_to_rad(70.0):
		return false
	var eyes := body.global_position + Vector3.UP * 1.6
	var ray := PhysicsRayQueryParameters3D.create(eyes, point + Vector3.UP * 1.2, 1)
	return body.get_world_3d().direct_space_state.intersect_ray(ray).is_empty()` },
    { p: 'Three questions: is it within 18 metres, is it in front of me, and is there a wall in the way? The ray is the expensive part, and it only runs when somebody actually does something.' },
    { img: `${at}/notice.webp`, alt: 'A drawn market: a thief hides an orange behind the stall while a second person’s field of view, a dashed cone, falls on them', width: 1360, height: 678, cap: 'In range, in front, nothing in the way. From my video about NPC Minds, where the bread is an orange.' },

    { h: '2. Judge: what does it mean to me?' },
    { p: 'The same theft should not feel the same to everybody. The deed says what happened, as numbers. Each mind turns those numbers into its own feelings, and keeps them as a memory.' },
    { file: 'small_mind.gd · judge', code: `func witness(deed: Dictionary) -> void:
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
	})` },
    { p: 'Look at the first two lines. A mind *never stores its own deeds*. That small rule is why Tariq leaves out the bread later.' },

    { h: '3. Fade: let them forget' },
    { p: 'An NPC who hates you forever over one insult feels broken, and so does one who forgets as you walk away. So every memory has a half-life: after that many seconds, half of the feeling is gone.' },
    { file: 'small_mind.gd · fade', code: `func now() -> float:
	return Time.get_ticks_msec() / 1000.0

func left(memory: Dictionary) -> float:
	return memory.belief * pow(0.5, (now() - memory.learned) / memory.half_life)

func feel(who: Node3D, feeling: String) -> float:
	var total := 0.0
	for m in memories:
		if m.who == who:
			total += m[feeling] * left(m)
	return clampf(total, 0.0, 1.0)` },
    { p: 'Notice that there is no “angry” switch anywhere. How somebody feels about you is just the sum of what they remember, right now. In the full add-on, serious things fade slower and fear fades faster than dislike. When Tariq robs the Baker there, the Baker still feels half of it 56 minutes later.' },
    { img: `${at}/fade.webp`, alt: 'Three paper photos on a washing line under a drawn sun: greeting has bleached almost white, insult is starting to fade, theft is still dark', width: 1360, height: 678, cap: 'Greetings go in minutes. A theft stays.' },

    { h: '4. Decide: utility AI in a few lines' },
    { p: 'Utility AI sounds complicated and isn’t. Give every possible action a score for how much sense it makes right now, and do the one with the highest score. It is how you pick lunch.' },
    { file: 'small_mind.gd · decide', code: `func decide(who: Node3D) -> String:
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
	return best` },
    { p: '“Carry on” always has the same score, so anything else has to be worth stopping for. In my test, a hot-tempered NPC confronts the thief. *The same theft* makes a frightened one keep away. To add an action, add a line.' },
    { fig: 'scores', cap: 'FIG. 1 — Real scores from the full add-on: the Fruit Seller in my market, robbed at 0 seconds. Confront wins for almost six seconds, then carrying on wins again. Nobody told him to calm down.' },

    { h: '5. Gossip: tell a friend, badly' },
    { p: 'Now the fun part. An NPC looks through its memories for the thing that bothers it most and the listener doesn’t know yet. The listener decides how far to believe it.' },
    { file: 'small_mind.gd · gossip', code: `func gossip_with(listener: SmallMind) -> void:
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
	memories.append(m)` },
    { p: 'So why does Tariq leave out the bread? Nothing in the code tells him to lie. He has no memory of doing anything wrong. The only thing on his mind is a baker who shouted at him, so that is the story he tells. *The lie is just what he remembers*.' },

    { h: 'Put it in your game' },
    { p: 'Report what people do, from anywhere. The two numbers are how harmful and how threatening it was, from 0 to 1.' },
    { file: 'when it happens', code: `SmallMind.report(tariq, "stole bread from", baker, 0.7, 0.3)
SmallMind.report(baker, "shouted at", tariq, 0.5, 0.4)
tariq.get_node("SmallMind").gossip_with(leila.get_node("SmallMind"))` },
    { p: 'Then let each NPC think four times a second instead of every frame. The random start spreads a crowd out, so they don’t all think on the same frame.' },
    { file: 'npc.gd', code: `extends CharacterBody3D

@export var player: Node3D
var doing := "carry on"
var think_in := randf() * 0.25

func _physics_process(delta: float) -> void:
	think_in -= delta
	if think_in <= 0.0:
		think_in = 0.25
		doing = $SmallMind.decide(player)
	# move, turn and speak here, depending on what it is doing` },
    { p: 'This is the mind, not the body. Walking, animation and the lines they say are up to you.' },

    { h: 'What the full add-on does on top' },
    { p: `[NPC Minds](${repo}) is the same five steps, taken further. It is free under the MIT licence, so you can use it in anything, including a paid game. How it works and how it got made is in [my video about it](${video}).` },
    { list: [
      'Seven personality numbers instead of three, and four feelings: affinity, trust, respect and fear.',
      'NPCs hear things they can’t see, walk around, stop, and talk in groups of up to four.',
      'Friendships and rivalries, apologies they can refuse, and rumours that get more believable from a second person.',
      'Nobody gossips about somebody who can hear them. Walk up, and they talk about something else.',
      'Saving, your own deeds and lines in JSON, and a panel that shows what is going on in a head.',
    ] },
    { img: `${at}/inspector.webp`, alt: 'The NPC Minds example in Godot. A panel beside the scene lists Leila’s personality, the score of each action, what she feels about the Baker and Tariq, and one memory: the Baker picked a fight with Tariq, told by Tariq, believes it', width: 1152, height: 648, cap: 'Inside Leila’s head. One memory, told by Tariq, and she believes it.' },
    { p: 'And the theft is still one line:' },
    { file: 'NPC Minds', code: 'Social.report(&"steal", tariq, baker, Vector3.INF, {"what": "a loaf of bread"})' },

    { h: 'Is it fast enough?' },
    { p: 'For a couple of dozen people, easily. In my market scene with 27 people, one decision takes about 26 microseconds. Everybody deciding four times a second adds up to about *a twentieth of a millisecond per frame*.' },
    { p: 'It does not scale for free. Each person looks at everybody around them, so twice the crowd costs about four times the thinking. At 100 people the decisions still take under a millisecond a frame, but the whole market, with everybody walking, talking and trading, no longer fits in 60 FPS. At 200 it takes around 50 milliseconds a frame. A busy street works. A whole city doesn’t, yet.' },

    { h: 'What it can’t do' },
    { list: [
      'It works in 3D only, and its lines are in English.',
      'NPCs choose who to confront, but they don’t decide to steal. Your game starts that.',
      'It is a prototype. If you look closely, people react a little too cleanly, and you can feel the numbers.',
    ] },
    { p: 'The rule I kept coming back to while designing it is worth taking with you, whatever you build: if somebody says something, *it has to come from something they actually know*.' },
    { p: `The code is [on GitHub](${repo}). If you build something with it, I genuinely want to see it.` },
  ],
};
