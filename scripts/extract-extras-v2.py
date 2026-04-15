import fitz
import json
import re
import os

doc = fitz.open(r"C:\DavidePV\Projects\_OceanofPDF.com_Dungeons_and_Dragons_Players_Handbook_2024_-_Wizards_of_the_Coast (2).pdf")
out_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'compendium')

def get_text(start_page, end_page):
    """Get text from pages (1-indexed)"""
    text = ""
    for p in range(start_page - 1, end_page):
        text += doc[p].get_text() + "\n"
    return text

def extract_section(text, name):
    """Extract text for a named section from raw text"""
    lines = text.split("\n")
    desc_lines = []
    capturing = False
    for line in lines:
        s = line.strip()
        if not s:
            continue
        clean = re.sub(r'\s+', ' ', s)
        if not capturing:
            name_norm = name.upper().replace(" ", "")
            clean_norm = clean.upper().replace(" ", "")
            if name_norm in clean_norm and len(clean) < len(name) + 30:
                capturing = True
                continue
        else:
            if re.match(r'^\d{2,3}$', s):
                continue
            if "CHAPTER" in s:
                continue
            if "I CHARACTER CLASSES" in s:
                continue
            desc_lines.append(s)
    return " ".join(desc_lines).strip()

# ─── 1. CLASS SPELL LISTS ───
# Instead of parsing messy PDF, cross-reference spells.json with known class lists
print("=== Building Class Spell Lists from spells.json ===")

spells = json.load(open(os.path.join(out_dir, 'spells.json'), encoding='utf-8'))

# The dnd-data spells have the class info embedded in description text
# e.g. "Evocation Cantrip (Sorcerer, Wizard)" at the start
class_spell_lists = {c: [] for c in ["Bard", "Cleric", "Druid", "Paladin", "Ranger", "Sorcerer", "Warlock", "Wizard"]}

for spell in spells:
    desc = spell["description"]
    # Match pattern like "(Bard, Cleric, Sorcerer)" at the start of description
    class_match = re.search(r'\(([A-Za-z,\s]+)\)', desc[:150])
    if class_match:
        class_str = class_match.group(1)
        for cls in class_spell_lists:
            if cls in class_str:
                class_spell_lists[cls].append(spell["name"])

for cls, slist in class_spell_lists.items():
    print(f"  {cls}: {len(slist)} spells")

with open(os.path.join(out_dir, 'class-spell-lists.json'), 'w', encoding='utf-8') as f:
    json.dump(class_spell_lists, f, indent=2, ensure_ascii=False)

# ─── 2. ELDRITCH INVOCATIONS ───
print("\n=== Extracting Eldritch Invocations ===")

# Known 2024 PHB invocations
invocation_names = [
    "Agonizing Blast", "Armor of Shadows", "Ascendant Step", "Beast Speech",
    "Beguiling Influence", "Bond of the Talisman", "Book of Ancient Secrets",
    "Chains of Carceri", "Cloak of Flies", "Devil's Sight", "Devouring Blade",
    "Dreadful Word", "Eldritch Mind", "Eldritch Smite", "Eldritch Spear",
    "Fiendish Vigor", "Gaze of Two Minds", "Gift of the Depths",
    "Gift of the Ever-Living Ones", "Gift of the Protectors", "Grasp of Hadar",
    "Improved Pact Weapon", "Investment of the Chain Master", "Lance of Lethargy",
    "Lessons of the First Ones", "Lifedrinker", "Mask of Many Faces",
    "Master of Myriad Forms", "Minions of Chaos", "Misty Visions",
    "One with Shadows", "Otherworldly Leap", "Pact of the Blade",
    "Pact of the Chain", "Pact of the Tome", "Repelling Blast",
    "Shroud of Shadow", "Sign of Ill Omen", "Thief of Five Fates",
    "Thirsting Blade", "Tomb of Levistus", "Trickster's Escape",
    "Undying Servitude", "Visions of Distant Realms", "Whispers of the Grave",
    "Witch Sight",
]

inv_text = get_text(154, 157)
invocations = []

for name in invocation_names:
    desc = extract_section(inv_text, name)
    if not desc or len(desc) < 10:
        desc = f"See Player's Handbook 2024, p.154-156"

    # Try to extract prerequisite
    prereq = "None"
    prereq_match = re.search(r'Prerequisite:?\s*(.+?)(?:\.\s|$)', desc[:200])
    if prereq_match:
        prereq = prereq_match.group(1).strip()

    invocations.append({
        "name": name,
        "description": desc[:2000],
        "prerequisites": prereq,
        "className": "Warlock"
    })

print(f"  {len(invocations)} invocations")
for inv in invocations:
    status = "OK" if len(inv["description"]) > 50 else "SHORT"
    print(f"    {inv['name']:35s} {len(inv['description']):4d} chars  {status}")

with open(os.path.join(out_dir, 'invocations.json'), 'w', encoding='utf-8') as f:
    json.dump(invocations, f, indent=2, ensure_ascii=False)

# ─── 3. BATTLE MASTER MANEUVERS ───
print("\n=== Extracting Battle Master Maneuvers ===")

maneuver_names = [
    "Ambush", "Bait and Switch", "Commander's Strike", "Commanding Presence",
    "Disarming Attack", "Distracting Strike", "Evasive Footwork",
    "Feinting Attack", "Goading Attack", "Lunging Attack", "Maneuvering Attack",
    "Menacing Attack", "Parry", "Precision Attack", "Pushing Attack",
    "Rally", "Riposte", "Sweeping Attack", "Tactical Assessment", "Trip Attack",
]

man_text = get_text(93, 95)
maneuvers = []

for name in maneuver_names:
    desc = extract_section(man_text, name)
    if not desc or len(desc) < 10:
        desc = f"See Player's Handbook 2024, p.93-94"
    maneuvers.append({
        "name": name,
        "description": desc[:1000],
        "className": "Fighter",
        "subclassName": "Battle Master"
    })

print(f"  {len(maneuvers)} maneuvers")
for m in maneuvers:
    status = "OK" if len(m["description"]) > 30 else "SHORT"
    print(f"    {m['name']:25s} {len(m['description']):4d} chars  {status}")

with open(os.path.join(out_dir, 'maneuvers.json'), 'w', encoding='utf-8') as f:
    json.dump(maneuvers, f, indent=2, ensure_ascii=False)

# ─── 4. METAMAGIC OPTIONS ───
print("\n=== Extracting Metamagic Options ===")

metamagic_names = [
    "Careful Spell", "Distant Spell", "Empowered Spell", "Extended Spell",
    "Heightened Spell", "Quickened Spell", "Seeking Spell", "Subtle Spell",
    "Transmuted Spell", "Twinned Spell",
]

meta_text = get_text(140, 142)
metamagic = []

for name in metamagic_names:
    desc = extract_section(meta_text, name)
    if not desc or len(desc) < 10:
        desc = f"See Player's Handbook 2024, p.140-141"
    metamagic.append({
        "name": name,
        "description": desc[:1000],
        "className": "Sorcerer"
    })

print(f"  {len(metamagic)} metamagic options")
for m in metamagic:
    status = "OK" if len(m["description"]) > 30 else "SHORT"
    print(f"    {m['name']:20s} {len(m['description']):4d} chars  {status}")

with open(os.path.join(out_dir, 'metamagic.json'), 'w', encoding='utf-8') as f:
    json.dump(metamagic, f, indent=2, ensure_ascii=False)

# ─── 5. WILD MAGIC SURGE TABLE ───
print("\n=== Extracting Wild Magic Surge Table ===")

surge_text = get_text(149, 151)
surge_entries = []
lines = surge_text.split("\n")

current_roll = None
current_effect = []

for line in lines:
    s = line.strip()
    if not s:
        continue
    # Match roll ranges: "01-02", "03-04", etc.
    m = re.match(r'^(\d{2})\s*[-–]\s*(\d{2})\s+(.*)', s)
    if m:
        if current_roll and current_effect:
            surge_entries.append({"roll": current_roll, "effect": " ".join(current_effect)})
        current_roll = f"{m.group(1)}-{m.group(2)}"
        current_effect = [m.group(3)] if m.group(3) else []
    elif current_roll:
        if re.match(r'^\d{2,3}$', s) or "CHAPTER" in s or "CHARACTER CLASS" in s:
            continue
        if "WILD MAGIC SURGE" in s.upper():
            continue
        current_effect.append(s)

if current_roll and current_effect:
    surge_entries.append({"roll": current_roll, "effect": " ".join(current_effect)})

print(f"  {len(surge_entries)} surge entries")

with open(os.path.join(out_dir, 'wild-magic-surge.json'), 'w', encoding='utf-8') as f:
    json.dump(surge_entries, f, indent=2, ensure_ascii=False)

# ─── 6. TRINKETS TABLE ───
print("\n=== Extracting Trinkets Table ===")

trinkets_text = get_text(45, 48)
trinkets = []
lines = trinkets_text.split("\n")

current_num = None
current_desc = []

for line in lines:
    s = line.strip()
    if not s:
        continue
    # Match trinket number at start
    m = re.match(r'^(\d{1,2})\s+(.*)', s)
    if m:
        num = int(m.group(1))
        if 1 <= num <= 100:
            if current_num is not None and current_desc:
                trinkets.append({"roll": current_num, "item": " ".join(current_desc)})
            current_num = num
            rest = m.group(2).strip()
            current_desc = [rest] if rest else []
            continue
    if current_num is not None:
        if "CHAPTER" in s or "CREATING A CHARACTER" in s or re.match(r'^\d{2,3}$', s):
            continue
        if s.startswith("TRINKETS") or s.startswith("ldlOO") or s.startswith("Trinket"):
            continue
        current_desc.append(s)

if current_num is not None and current_desc:
    trinkets.append({"roll": current_num, "item": " ".join(current_desc)})

print(f"  {len(trinkets)} trinkets")

with open(os.path.join(out_dir, 'trinkets.json'), 'w', encoding='utf-8') as f:
    json.dump(trinkets, f, indent=2, ensure_ascii=False)

# ─── 7. MULTICLASSING ───
print("\n=== Writing Multiclassing Prerequisites ===")

multiclass = {
    "Barbarian": {"prerequisites": "Strength 13+", "proficiencies_gained": "Shields, Simple Weapons, Martial Weapons"},
    "Bard": {"prerequisites": "Charisma 13+", "proficiencies_gained": "Light Armor, one Skill, one Musical Instrument"},
    "Cleric": {"prerequisites": "Wisdom 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields"},
    "Druid": {"prerequisites": "Wisdom 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields"},
    "Fighter": {"prerequisites": "Strength 13+ or Dexterity 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons"},
    "Monk": {"prerequisites": "Dexterity 13+ and Wisdom 13+", "proficiencies_gained": "Simple Weapons, Martial Weapons (Light)"},
    "Paladin": {"prerequisites": "Strength 13+ and Charisma 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons"},
    "Ranger": {"prerequisites": "Dexterity 13+ and Wisdom 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons, one Skill"},
    "Rogue": {"prerequisites": "Dexterity 13+", "proficiencies_gained": "Light Armor, one Skill, Thieves' Tools"},
    "Sorcerer": {"prerequisites": "Charisma 13+", "proficiencies_gained": "None"},
    "Warlock": {"prerequisites": "Charisma 13+", "proficiencies_gained": "Light Armor, Simple Weapons"},
    "Wizard": {"prerequisites": "Intelligence 13+", "proficiencies_gained": "None"},
}

with open(os.path.join(out_dir, 'multiclassing.json'), 'w', encoding='utf-8') as f:
    json.dump(multiclass, f, indent=2, ensure_ascii=False)
print(f"  12 classes")

# ─── SUMMARY ───
print("\n=== FINAL SUMMARY ===")
files = ['class-spell-lists.json', 'invocations.json', 'maneuvers.json',
         'metamagic.json', 'wild-magic-surge.json', 'trinkets.json', 'multiclassing.json']
for fn in files:
    path = os.path.join(out_dir, fn)
    size = os.path.getsize(path)
    data = json.load(open(path, encoding='utf-8'))
    if isinstance(data, list):
        print(f"  {fn:30s} {len(data):4d} entries  {size/1024:.1f} KB")
    elif isinstance(data, dict):
        total = sum(len(v) if isinstance(v, list) else 1 for v in data.values())
        print(f"  {fn:30s} {total:4d} entries  {size/1024:.1f} KB")
