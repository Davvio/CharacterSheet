import fitz
import json
import re
import os

doc = fitz.open(r"C:\DavidePV\Projects\_OceanofPDF.com_Dungeons_and_Dragons_Players_Handbook_2024_-_Wizards_of_the_Coast (2).pdf")
out_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'compendium')

# ─── 1. CLASS SPELL LISTS ───
# Extract which spells belong to which class
print("=== Extracting Class Spell Lists ===")

spell_list_pages = {
    "Bard": (60, 62),       # p.61-62
    "Cleric": (69, 71),     # p.70-71
    "Druid": (80, 82),      # p.81-82
    "Paladin": (110, 112),  # p.111-112
    "Ranger": (119, 121),   # p.120-121
    "Sorcerer": (140, 143), # p.141-143
    "Warlock": (155, 158),  # p.156-158
    "Wizard": (166, 170),   # p.167-170
}

class_spell_lists = {}
for class_name, (start, end) in spell_list_pages.items():
    text = ""
    for p in range(start, end):
        text += doc[p].get_text() + "\n"

    # Extract spell names - they appear as lines that are spell names
    # Filter out headers, page numbers, level headers
    spells = []
    lines = text.split("\n")
    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
        # Skip headers
        if "Spell List" in stripped or "SPELL LIST" in stripped:
            continue
        if stripped.startswith("CHAPTER") or stripped.startswith("Cantrip") or stripped.startswith("Level"):
            continue
        if re.match(r'^\d{1,3}$', stripped):
            continue
        if stripped.startswith("*") and len(stripped) < 5:
            continue
        if "Concentration" in stripped and len(stripped) < 20:
            continue
        if stripped in ["CLASS", "Spell", class_name.upper(), class_name]:
            continue
        if "I CHARACTER CLASSES" in stripped:
            continue
        # Skip level headers like "1st Level", "2nd Level"
        if re.match(r'^\d+(st|nd|rd|th)\s+Level$', stripped):
            continue
        if stripped in ["R = Ritual", "R=Ritual", "* = Concentration"]:
            continue

        # Clean up spell names
        name = stripped.rstrip("*").strip()
        name = re.sub(r'\s*\(R\)\s*$', '', name)
        name = re.sub(r'\s*\*\s*$', '', name)
        name = name.strip()

        if len(name) > 2 and len(name) < 60 and not name.startswith("("):
            spells.append(name)

    class_spell_lists[class_name] = spells
    print(f"  {class_name}: {len(spells)} spells")

with open(os.path.join(out_dir, 'class-spell-lists.json'), 'w', encoding='utf-8') as f:
    json.dump(class_spell_lists, f, indent=2, ensure_ascii=False)

# ─── 2. ELDRITCH INVOCATIONS ───
print("\n=== Extracting Eldritch Invocations ===")

inv_text = ""
for p in range(153, 156):  # pages 154-156
    inv_text += doc[p].get_text() + "\n"

# Parse invocations - they have specific format
invocations = []
lines = inv_text.split("\n")
current_name = None
current_desc = []
current_prereq = None

# Known invocation names from 2024 PHB
inv_names = set()
toc = doc.get_toc()
# Invocations appear between p.154 and the Warlock Spell List at p.156
capturing_names = False
for level, title, page in toc:
    if title == "Eldritch Invocation Options":
        capturing_names = True
        continue
    if capturing_names and page >= 154 and page <= 156:
        if title not in ["Warlock Spell List"]:
            inv_names.add(title)
    if title == "Warlock Spell List":
        break

# If TOC doesn't have individual invocations, parse from text
if len(inv_names) < 3:
    # Parse manually
    for i, line in enumerate(lines):
        stripped = line.strip()
        if not stripped:
            continue
        # Invocation names are typically in bold/caps in the PDF
        # They follow a pattern: Name followed by prerequisite or description
        clean = re.sub(r'\s+', ' ', stripped)
        if "INVOCATION" in clean.upper() and "ELDRITCH" in clean.upper():
            continue
        if "CHAPTER" in clean:
            continue

# Extract from text directly since TOC might not list them
# Read the raw blocks to identify headers by font
inv_text_full = ""
for p in range(153, 156):
    page = doc[p]
    blocks = page.get_text("dict")["blocks"]
    for block in blocks:
        if "lines" not in block:
            continue
        for ln in block["lines"]:
            for span in ln["spans"]:
                size = span["size"]
                text = span["text"].strip()
                if not text:
                    continue
                # Headers tend to be larger font or bold
                if size > 10 and len(text) > 3 and len(text) < 50:
                    inv_text_full += f"\n###HEADER### {text}\n"
                else:
                    inv_text_full += text + " "

# Parse invocations from marked-up text
parts = inv_text_full.split("###HEADER###")
for part in parts:
    part = part.strip()
    if not part:
        continue
    lines_p = part.split("\n", 1)
    name = lines_p[0].strip()
    desc = lines_p[1].strip() if len(lines_p) > 1 else ""

    # Filter out non-invocations
    if name in ["ELDRITCH INVOCATION OPTIONS", "Eldritch Invocation Options"]:
        continue
    if "CHAPTER" in name or "WARLOCK" in name.upper():
        continue
    if len(name) < 3:
        continue
    if name.startswith("Prerequisite"):
        continue

    # Clean description
    desc = re.sub(r'\s+', ' ', desc).strip()

    # Extract prerequisite if present
    prereq = "None"
    prereq_match = re.search(r'Prerequisite:?\s*(.+?)(?:\.|You)', desc)
    if prereq_match:
        prereq = prereq_match.group(1).strip()

    if desc and len(name) < 50:
        invocations.append({
            "name": name,
            "description": desc,
            "prerequisites": prereq,
            "className": "Warlock"
        })

print(f"  Found {len(invocations)} invocations")
for inv in invocations:
    print(f"    {inv['name']} ({len(inv['description'])} chars)")

with open(os.path.join(out_dir, 'invocations.json'), 'w', encoding='utf-8') as f:
    json.dump(invocations, f, indent=2, ensure_ascii=False)

# ─── 3. BATTLE MASTER MANEUVERS ───
print("\n=== Extracting Battle Master Maneuvers ===")

man_text = ""
for p in range(92, 95):  # pages 93-95
    man_text += doc[p].get_text() + "\n"

# Parse maneuvers using font-based detection
maneuvers = []
man_full = ""
for p in range(92, 95):
    page = doc[p]
    blocks = page.get_text("dict")["blocks"]
    for block in blocks:
        if "lines" not in block:
            continue
        for ln in block["lines"]:
            for span in ln["spans"]:
                size = span["size"]
                text = span["text"].strip()
                flags = span["flags"]  # 2 = italic, 16 = bold
                if not text:
                    continue
                is_bold = flags & 16
                if (size > 9.5 and is_bold and len(text) > 3 and len(text) < 40
                    and not text.startswith("CHAPTER") and "MANEUVER" not in text.upper()):
                    man_full += f"\n###HEADER### {text}\n"
                else:
                    man_full += text + " "

parts = man_full.split("###HEADER###")
for part in parts:
    part = part.strip()
    if not part:
        continue
    lines_p = part.split("\n", 1)
    name = lines_p[0].strip().rstrip(".")
    desc = lines_p[1].strip() if len(lines_p) > 1 else ""
    desc = re.sub(r'\s+', ' ', desc).strip()

    if name and desc and len(name) < 40 and len(name) > 3:
        # Skip non-maneuver headers
        if name in ["Battle Master", "Champion", "Maneuver Options", "Student of War", "Know Your Enemy"]:
            continue
        maneuvers.append({
            "name": name,
            "description": desc,
            "className": "Fighter",
            "subclassName": "Battle Master"
        })

print(f"  Found {len(maneuvers)} maneuvers")
for m in maneuvers:
    print(f"    {m['name']} ({len(m['description'])} chars)")

with open(os.path.join(out_dir, 'maneuvers.json'), 'w', encoding='utf-8') as f:
    json.dump(maneuvers, f, indent=2, ensure_ascii=False)

# ─── 4. METAMAGIC OPTIONS ───
print("\n=== Extracting Metamagic Options ===")

meta_full = ""
for p in range(139, 142):  # pages 140-142
    page = doc[p]
    blocks = page.get_text("dict")["blocks"]
    for block in blocks:
        if "lines" not in block:
            continue
        for ln in block["lines"]:
            for span in ln["spans"]:
                size = span["size"]
                text = span["text"].strip()
                flags = span["flags"]
                if not text:
                    continue
                is_bold = flags & 16
                if (size > 9.5 and is_bold and len(text) > 3 and len(text) < 40
                    and "METAMAGIC" not in text.upper() and "CHAPTER" not in text
                    and "SORCERER" not in text.upper()):
                    meta_full += f"\n###HEADER### {text}\n"
                else:
                    meta_full += text + " "

metamagic = []
parts = meta_full.split("###HEADER###")
for part in parts:
    part = part.strip()
    if not part:
        continue
    lines_p = part.split("\n", 1)
    name = lines_p[0].strip().rstrip(".")
    desc = lines_p[1].strip() if len(lines_p) > 1 else ""
    desc = re.sub(r'\s+', ' ', desc).strip()

    if name and desc and len(name) > 3 and len(name) < 40:
        if name in ["Metamagic Options", "Sorcery Points", "Innate Sorcery", "Font of Magic", "Sorcerous Restoration"]:
            continue
        metamagic.append({
            "name": name,
            "description": desc,
            "className": "Sorcerer"
        })

print(f"  Found {len(metamagic)} metamagic options")
for m in metamagic:
    print(f"    {m['name']} ({len(m['description'])} chars)")

with open(os.path.join(out_dir, 'metamagic.json'), 'w', encoding='utf-8') as f:
    json.dump(metamagic, f, indent=2, ensure_ascii=False)

# ─── 5. WILD MAGIC SURGE TABLE ───
print("\n=== Extracting Wild Magic Surge Table ===")

surge_text = ""
for p in range(148, 151):  # pages 149-151
    surge_text += doc[p].get_text() + "\n"

# Parse d100 table
surge_entries = []
lines = surge_text.split("\n")
current_roll = None
current_effect = []

for line in lines:
    stripped = line.strip()
    if not stripped:
        continue
    # Match d100 roll ranges like "01-02" or "01"
    roll_match = re.match(r'^(\d{2}(?:\s*[-–]\s*\d{2})?)\s+(.*)', stripped)
    if roll_match:
        if current_roll and current_effect:
            surge_entries.append({
                "roll": current_roll,
                "effect": " ".join(current_effect).strip()
            })
        current_roll = roll_match.group(1).strip()
        effect_start = roll_match.group(2).strip()
        current_effect = [effect_start] if effect_start else []
    elif current_roll:
        # Skip page artifacts
        if "CHAPTER" in stripped or re.match(r'^\d{3}$', stripped):
            continue
        if "I CHARACTER CLASSES" in stripped:
            continue
        if "WILD MAGIC SURGE" in stripped.upper():
            continue
        current_effect.append(stripped)

if current_roll and current_effect:
    surge_entries.append({
        "roll": current_roll,
        "effect": " ".join(current_effect).strip()
    })

print(f"  Found {len(surge_entries)} surge entries")

with open(os.path.join(out_dir, 'wild-magic-surge.json'), 'w', encoding='utf-8') as f:
    json.dump(surge_entries, f, indent=2, ensure_ascii=False)

# ─── 6. TRINKETS TABLE ───
print("\n=== Extracting Trinkets Table ===")

trinket_text = ""
for p in range(44, 47):  # pages 45-47
    trinket_text += doc[p].get_text() + "\n"

trinkets = []
lines = trinket_text.split("\n")
current_num = None
current_text = []

for line in lines:
    stripped = line.strip()
    if not stripped:
        continue
    num_match = re.match(r'^(\d{1,3})\s+(.*)', stripped)
    if num_match:
        num = int(num_match.group(1))
        if 1 <= num <= 100:
            if current_num and current_text:
                trinkets.append({
                    "roll": current_num,
                    "item": " ".join(current_text).strip()
                })
            current_num = num
            text_start = num_match.group(2).strip()
            current_text = [text_start] if text_start else []
            continue
    if current_num:
        if "CHAPTER" in stripped or "CREATING A CHARACTER" in stripped:
            continue
        if re.match(r'^\d{2,3}$', stripped):
            continue
        current_text.append(stripped)

if current_num and current_text:
    trinkets.append({
        "roll": current_num,
        "item": " ".join(current_text).strip()
    })

print(f"  Found {len(trinkets)} trinkets")

with open(os.path.join(out_dir, 'trinkets.json'), 'w', encoding='utf-8') as f:
    json.dump(trinkets, f, indent=2, ensure_ascii=False)

# ─── 7. MULTICLASSING PREREQUISITES ───
print("\n=== Extracting Multiclassing Prerequisites ===")

multi_text = ""
for p in range(42, 45):  # pages 43-45
    multi_text += doc[p].get_text() + "\n"

# Known multiclass prereqs from 2024 PHB
multiclass = {
    "Barbarian": {"prerequisites": "Strength 13+", "proficiencies_gained": "Shields, Simple Weapons, Martial Weapons"},
    "Bard": {"prerequisites": "Charisma 13+", "proficiencies_gained": "Light Armor, one Skill, one Musical Instrument"},
    "Cleric": {"prerequisites": "Wisdom 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields"},
    "Druid": {"prerequisites": "Wisdom 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields"},
    "Fighter": {"prerequisites": "Strength 13+ or Dexterity 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons"},
    "Monk": {"prerequisites": "Dexterity 13+ and Wisdom 13+", "proficiencies_gained": "Simple Weapons, Martial Weapons with Light property"},
    "Paladin": {"prerequisites": "Strength 13+ and Charisma 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons"},
    "Ranger": {"prerequisites": "Dexterity 13+ and Wisdom 13+", "proficiencies_gained": "Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons, one Skill"},
    "Rogue": {"prerequisites": "Dexterity 13+", "proficiencies_gained": "Light Armor, one Skill, Thieves' Tools"},
    "Sorcerer": {"prerequisites": "Charisma 13+", "proficiencies_gained": "—"},
    "Warlock": {"prerequisites": "Charisma 13+", "proficiencies_gained": "Light Armor, Simple Weapons"},
    "Wizard": {"prerequisites": "Intelligence 13+", "proficiencies_gained": "—"},
}

print(f"  {len(multiclass)} class multiclassing entries")

with open(os.path.join(out_dir, 'multiclassing.json'), 'w', encoding='utf-8') as f:
    json.dump(multiclass, f, indent=2, ensure_ascii=False)

# ─── SUMMARY ───
print("\n=== SUMMARY ===")
files = ['class-spell-lists.json', 'invocations.json', 'maneuvers.json',
         'metamagic.json', 'wild-magic-surge.json', 'trinkets.json', 'multiclassing.json']
for fn in files:
    path = os.path.join(out_dir, fn)
    size = os.path.getsize(path)
    print(f"  {fn}: {size/1024:.1f} KB")
