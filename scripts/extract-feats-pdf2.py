import fitz
import json
import re

doc = fitz.open(r"C:\DavidePV\Projects\_OceanofPDF.com_Dungeons_and_Dragons_Players_Handbook_2024_-_Wizards_of_the_Coast (2).pdf")

# Known feats with metadata
feat_meta = {
    "Alert": ("origin", "None", False),
    "Crafter": ("origin", "None", False),
    "Healer": ("origin", "None", False),
    "Lucky": ("origin", "None", False),
    "Magic Initiate": ("origin", "None", True),
    "Musician": ("origin", "None", False),
    "Savage Attacker": ("origin", "None", False),
    "Skilled": ("origin", "None", True),
    "Tavern Brawler": ("origin", "None", False),
    "Tough": ("origin", "None", False),
    "Ability Score Improvement": ("general", "Level 4+", True),
    "Actor": ("general", "Level 4+, Charisma 13+", False),
    "Athlete": ("general", "Level 4+, Strength or Dexterity 13+", False),
    "Charger": ("general", "Level 4+, Strength or Dexterity 13+", False),
    "Chef": ("general", "Level 4+", False),
    "Crossbow Expert": ("general", "Level 4+, Dexterity 13+", False),
    "Crusher": ("general", "Level 4+", False),
    "Defensive Duelist": ("general", "Level 4+, Dexterity 13+", False),
    "Dual Wielder": ("general", "Level 4+", False),
    "Durable": ("general", "Level 4+", False),
    "Elemental Adept": ("general", "Level 4+, Spellcasting or Pact Magic feature", True),
    "Fey-Touched": ("general", "Level 4+", False),
    "Grappler": ("general", "Level 4+, Strength or Dexterity 13+", False),
    "Great Weapon Master": ("general", "Level 4+, Strength 13+", False),
    "Heavily Armored": ("general", "Level 4+, Medium Armor Training", False),
    "Inspiring Leader": ("general", "Level 4+, Wisdom or Charisma 13+", False),
    "Keen Mind": ("general", "Level 4+, Intelligence 13+", False),
    "Lightly Armored": ("general", "Level 4+", False),
    "Mage Slayer": ("general", "Level 4+", False),
    "Martial Weapon Training": ("general", "Level 4+", False),
    "Medium Armor Master": ("general", "Level 4+, Medium Armor Training", False),
    "Moderately Armored": ("general", "Level 4+, Light Armor Training", False),
    "Mounted Combatant": ("general", "Level 4+", False),
    "Observant": ("general", "Level 4+, Intelligence or Wisdom 13+", False),
    "Piercer": ("general", "Level 4+", False),
    "Poisoner": ("general", "Level 4+", False),
    "Polearm Master": ("general", "Level 4+, Strength or Dexterity 13+", False),
    "Resilient": ("general", "Level 4+", False),
    "Ritual Caster": ("general", "Level 4+, Intelligence or Wisdom 13+", False),
    "Sentinel": ("general", "Level 4+", False),
    "Shadow-Touched": ("general", "Level 4+", False),
    "Sharpshooter": ("general", "Level 4+, Dexterity 13+", False),
    "Shield Master": ("general", "Level 4+, Shield Training", False),
    "Skill Expert": ("general", "Level 4+", False),
    "Skulker": ("general", "Level 4+, Dexterity 13+", False),
    "Slasher": ("general", "Level 4+", False),
    "Speedy": ("general", "Level 4+, Dexterity or Constitution 13+", False),
    "Spell Sniper": ("general", "Level 4+, Spellcasting or Pact Magic feature", False),
    "Telekinetic": ("general", "Level 4+", False),
    "Telepathic": ("general", "Level 4+", False),
    "War Caster": ("general", "Level 4+, Spellcasting or Pact Magic feature", False),
    "Weapon Master": ("general", "Level 4+", False),
    "Archery": ("fighting-style", "Fighting Style feature", False),
    "Blind Fighting": ("fighting-style", "Fighting Style feature", False),
    "Defense": ("fighting-style", "Fighting Style feature", False),
    "Dueling": ("fighting-style", "Fighting Style feature", False),
    "Great Weapon Fighting": ("fighting-style", "Fighting Style feature", False),
    "Interception": ("fighting-style", "Fighting Style feature", False),
    "Protection": ("fighting-style", "Fighting Style feature", False),
    "Thrown Weapon Fighting": ("fighting-style", "Fighting Style feature", False),
    "Two-Weapon Fighting": ("fighting-style", "Fighting Style feature", False),
    "Unarmed Fighting": ("fighting-style", "Fighting Style feature", False),
    "Boon of Combat Prowess": ("epic-boon", "Level 19+", False),
    "Boon of Dimensional Travel": ("epic-boon", "Level 19+", False),
    "Boon of Energy Resistance": ("epic-boon", "Level 19+", False),
    "Boon of Fate": ("epic-boon", "Level 19+", False),
    "Boon of Fortitude": ("epic-boon", "Level 19+", False),
    "Boon of Irresistible Offense": ("epic-boon", "Level 19+", False),
    "Boon of Recovery": ("epic-boon", "Level 19+", False),
    "Boon of Skill": ("epic-boon", "Level 19+", False),
    "Boon of Speed": ("epic-boon", "Level 19+", False),
    "Boon of Spell Recall": ("epic-boon", "Level 19+", False),
    "Boon of the Night Spirit": ("epic-boon", "Level 19+", False),
    "Boon of Truesight": ("epic-boon", "Level 19+", False),
}

# Use TOC to get page numbers
toc = doc.get_toc()
feat_toc = {}
for level, title, page in toc:
    if title in feat_meta:
        feat_toc[title] = page

# Sort by page then by order in toc
feat_order = sorted(feat_toc.items(), key=lambda x: x[1])

# Extract full text per page range
def get_page_text(start_page, end_page):
    text = ""
    for p in range(start_page - 1, end_page):
        text += doc[p].get_text() + "\n"
    return text

feats = []
for idx, (name, page) in enumerate(feat_order):
    # End page: next feat's page or page+1
    if idx + 1 < len(feat_order):
        end_page = feat_order[idx + 1][1]
    else:
        end_page = page + 1

    # Get text from this page
    page_text = doc[page - 1].get_text()
    lines = page_text.split("\n")

    # Find feat start: look for the feat name (may have spaces or caps)
    desc_lines = []
    capturing = False
    skip_header = True

    for i, line in enumerate(lines):
        stripped = line.strip()
        if not stripped:
            continue

        # Detect feat header - name appears in various forms
        clean_line = re.sub(r'\s+', ' ', stripped).strip()

        if not capturing:
            # Match feat name (case insensitive, allow extra spaces)
            name_pattern = re.sub(r'[\s-]+', r'[\\s-]*', re.escape(name))
            if re.match(name_pattern, clean_line, re.IGNORECASE):
                capturing = True
                continue
            # Also try uppercase version
            if clean_line.upper().replace(" ", "") == name.upper().replace(" ", ""):
                capturing = True
                continue
        else:
            # Skip the category line like "Origin Feat", "General Feat", etc.
            if skip_header and ("Feat" in stripped and len(stripped) < 30):
                skip_header = False
                continue
            skip_header = False

            # Stop conditions
            if stripped.startswith("CHAPTER "):
                break
            # Check if this line is the start of the NEXT feat
            is_next_feat = False
            for other_name in feat_meta:
                if other_name == name:
                    continue
                other_pattern = re.sub(r'[\s-]+', r'[\\s-]*', re.escape(other_name))
                if re.match(other_pattern + r'$', clean_line, re.IGNORECASE):
                    is_next_feat = True
                    break
                if clean_line.upper().replace(" ", "") == other_name.upper().replace(" ", ""):
                    is_next_feat = True
                    break
            if is_next_feat:
                break
            # Skip page headers/footers
            if "FEATS" in stripped and "CHAPTER" in stripped:
                continue
            if re.match(r'^\d{3}$', stripped):
                continue

            desc_lines.append(stripped)

    # If we got nothing from same page, try getting from next page too if same page number
    if not desc_lines and end_page > page:
        next_page_text = doc[page].get_text()  # page is 1-indexed, so doc[page] is next page
        lines2 = next_page_text.split("\n")
        capturing2 = False
        for line in lines2:
            stripped = line.strip()
            if not stripped:
                continue
            clean_line = re.sub(r'\s+', ' ', stripped).strip()
            if not capturing2:
                name_pattern = re.sub(r'[\s-]+', r'[\\s-]*', re.escape(name))
                if re.match(name_pattern, clean_line, re.IGNORECASE):
                    capturing2 = True
                    continue
            else:
                if "Feat" in stripped and len(stripped) < 30:
                    continue
                desc_lines.append(stripped)

    description = " ".join(desc_lines)
    description = re.sub(r'\s+', ' ', description).strip()
    # Fix common OCR issues
    description = description.replace("- ", "").replace("  ", " ")

    if not description:
        description = f"See Player's Handbook 2024, page {page}"

    cat, prereq, repeatable = feat_meta[name]
    feats.append({
        "name": name,
        "description": description,
        "type": cat,
        "prerequisites": prereq,
        "repeatable": repeatable
    })

# Write
output = r"C:\DavidePV\Projects\CharacterSheet\public\compendium\feats.json"
with open(output, "w", encoding="utf-8") as f:
    json.dump(feats, f, indent=2, ensure_ascii=False)

print(f"Wrote {len(feats)} feats")
for feat in feats:
    desc_len = len(feat["description"])
    status = "OK" if desc_len > 50 else "SHORT"
    print(f"  [{feat['type']:15s}] {feat['name']:30s} {desc_len:4d} chars  {status}")

# Count by type
from collections import Counter
types = Counter(f["type"] for f in feats)
print(f"\nBy type: {dict(types)}")
print(f"With descriptions > 50 chars: {sum(1 for f in feats if len(f['description']) > 50)}/{len(feats)}")
