import fitz
import json
import re

doc = fitz.open(r"C:\DavidePV\Projects\_OceanofPDF.com_Dungeons_and_Dragons_Players_Handbook_2024_-_Wizards_of_the_Coast (2).pdf")

# Extract pages 198-210 (0-indexed)
text = ""
for i in range(198, 210):
    text += doc[i].get_text() + "\n"

# The feat list table from page 198 gives us the mapping
feat_categories = {
    "Ability Score Improvement": "general",
    "Actor": "general",
    "Alert": "origin",
    "Archery": "fighting-style",
    "Athlete": "general",
    "Blind Fighting": "fighting-style",
    "Boon of Combat Prowess": "epic-boon",
    "Boon of Dimensional Travel": "epic-boon",
    "Boon of Energy Resistance": "epic-boon",
    "Boon of Fate": "epic-boon",
    "Boon of Fortitude": "epic-boon",
    "Boon of Irresistible Offense": "epic-boon",
    "Boon of Recovery": "epic-boon",
    "Boon of Skill": "epic-boon",
    "Boon of Speed": "epic-boon",
    "Boon of Spell Recall": "epic-boon",
    "Boon of the Night Spirit": "epic-boon",
    "Boon of Truesight": "epic-boon",
    "Charger": "general",
    "Chef": "general",
    "Crafter": "origin",
    "Crossbow Expert": "general",
    "Crusher": "general",
    "Defense": "fighting-style",
    "Defensive Duelist": "general",
    "Dual Wielder": "general",
    "Dueling": "fighting-style",
    "Durable": "general",
    "Elemental Adept": "general",
    "Fey-Touched": "general",
    "Grappler": "general",
    "Great Weapon Fighting": "fighting-style",
    "Great Weapon Master": "general",
    "Healer": "origin",
    "Heavily Armored": "general",
    "Inspiring Leader": "general",
    "Interception": "fighting-style",
    "Keen Mind": "general",
    "Lightly Armored": "general",
    "Lucky": "origin",
    "Mage Slayer": "general",
    "Magic Initiate": "origin",
    "Martial Weapon Training": "general",
    "Medium Armor Master": "general",
    "Moderately Armored": "general",
    "Mounted Combatant": "general",
    "Musician": "origin",
    "Observant": "general",
    "Piercer": "general",
    "Poisoner": "general",
    "Polearm Master": "general",
    "Protection": "fighting-style",
    "Resilient": "general",
    "Ritual Caster": "general",
    "Savage Attacker": "origin",
    "Sentinel": "general",
    "Shadow-Touched": "general",
    "Sharpshooter": "general",
    "Shield Master": "general",
    "Skill Expert": "general",
    "Skilled": "origin",
    "Skulker": "general",
    "Slasher": "general",
    "Speedy": "general",
    "Spell Sniper": "general",
    "Tavern Brawler": "origin",
    "Telekinetic": "general",
    "Telepathic": "general",
    "Thrown Weapon Fighting": "fighting-style",
    "Tough": "origin",
    "Two-Weapon Fighting": "fighting-style",
    "Unarmed Fighting": "fighting-style",
    "War Caster": "general",
    "Weapon Master": "general",
}

repeatables = {"Ability Score Improvement", "Elemental Adept"}

prereqs = {
    # Origin feats
    "Alert": "None",
    "Crafter": "None",
    "Healer": "None",
    "Lucky": "None",
    "Magic Initiate": "None",
    "Musician": "None",
    "Savage Attacker": "None",
    "Skilled": "None",
    "Tavern Brawler": "None",
    "Tough": "None",
    # General feats
    "Ability Score Improvement": "Level 4+",
    "Actor": "Level 4+, Charisma 13+",
    "Athlete": "Level 4+, Strength or Dexterity 13+",
    "Charger": "Level 4+, Strength or Dexterity 13+",
    "Chef": "Level 4+",
    "Crossbow Expert": "Level 4+, Dexterity 13+",
    "Crusher": "Level 4+",
    "Defensive Duelist": "Level 4+, Dexterity 13+",
    "Dual Wielder": "Level 4+",
    "Durable": "Level 4+",
    "Elemental Adept": "Level 4+, Spellcasting or Pact Magic feature",
    "Fey-Touched": "Level 4+",
    "Grappler": "Level 4+, Strength or Dexterity 13+",
    "Great Weapon Master": "Level 4+, Strength 13+",
    "Heavily Armored": "Level 4+, Medium Armor Training",
    "Inspiring Leader": "Level 4+, Wisdom or Charisma 13+",
    "Keen Mind": "Level 4+, Intelligence 13+",
    "Lightly Armored": "Level 4+",
    "Mage Slayer": "Level 4+",
    "Martial Weapon Training": "Level 4+",
    "Medium Armor Master": "Level 4+, Medium Armor Training",
    "Moderately Armored": "Level 4+, Light Armor Training",
    "Mounted Combatant": "Level 4+",
    "Observant": "Level 4+, Intelligence or Wisdom 13+",
    "Piercer": "Level 4+",
    "Poisoner": "Level 4+",
    "Polearm Master": "Level 4+, Strength or Dexterity 13+",
    "Resilient": "Level 4+",
    "Ritual Caster": "Level 4+, Intelligence or Wisdom 13+",
    "Sentinel": "Level 4+",
    "Shadow-Touched": "Level 4+",
    "Sharpshooter": "Level 4+, Dexterity 13+",
    "Shield Master": "Level 4+, Shield Training",
    "Skill Expert": "Level 4+",
    "Skulker": "Level 4+, Dexterity 13+",
    "Slasher": "Level 4+",
    "Speedy": "Level 4+, Dexterity or Constitution 13+",
    "Spell Sniper": "Level 4+, Spellcasting or Pact Magic feature",
    "Telekinetic": "Level 4+",
    "Telepathic": "Level 4+",
    "War Caster": "Level 4+, Spellcasting or Pact Magic feature",
    "Weapon Master": "Level 4+",
    # Fighting styles
    "Archery": "Fighting Style feature",
    "Blind Fighting": "Fighting Style feature",
    "Defense": "Fighting Style feature",
    "Dueling": "Fighting Style feature",
    "Great Weapon Fighting": "Fighting Style feature",
    "Interception": "Fighting Style feature",
    "Protection": "Fighting Style feature",
    "Thrown Weapon Fighting": "Fighting Style feature",
    "Two-Weapon Fighting": "Fighting Style feature",
    "Unarmed Fighting": "Fighting Style feature",
    # Epic boons
    "Boon of Combat Prowess": "Level 19+",
    "Boon of Dimensional Travel": "Level 19+",
    "Boon of Energy Resistance": "Level 19+",
    "Boon of Fate": "Level 19+",
    "Boon of Fortitude": "Level 19+",
    "Boon of Irresistible Offense": "Level 19+",
    "Boon of Recovery": "Level 19+",
    "Boon of Skill": "Level 19+",
    "Boon of Speed": "Level 19+",
    "Boon of Spell Recall": "Level 19+",
    "Boon of the Night Spirit": "Level 19+",
    "Boon of Truesight": "Level 19+",
}

# Now extract actual descriptions from the text
# Read each section page by page for better quality
all_text = ""
for i in range(198, 210):
    page = doc[i]
    blocks = page.get_text("dict")["blocks"]
    for block in blocks:
        if "lines" not in block:
            continue
        for line in block["lines"]:
            line_text = ""
            for span in line["spans"]:
                line_text += span["text"]
            all_text += line_text + "\n"
    all_text += "\n---PAGE---\n"

with open("scripts/feats_structured.txt", "w", encoding="utf-8") as f:
    f.write(all_text)

print(f"Extracted {len(all_text)} chars of structured text")
print(f"Known feats: {len(feat_categories)}")

# Now let's use a simpler approach: read page by page and extract feat blocks
# based on the TOC we already have
toc = doc.get_toc()
feat_pages = {}
for level, title, page in toc:
    if page >= 199 and page <= 210:
        feat_pages[title] = page

print(f"\nFeat TOC entries: {len(feat_pages)}")
for name, page in feat_pages.items():
    print(f"  {name} -> p.{page}")

# Build feats from TOC + page text extraction
feats = []
feat_names_sorted = sorted(feat_pages.items(), key=lambda x: x[1])

for idx, (name, start_page) in enumerate(feat_names_sorted):
    # Skip section headers
    if name in ["Origin Feats (Level 1+)", "General Feats (Level 4+)",
                 "Fighting Style Feats (Fighting Style Feature)", "Epic Boon Feats (Level 19+)"]:
        continue

    # Determine end page
    if idx + 1 < len(feat_names_sorted):
        end_page = feat_names_sorted[idx + 1][1]
    else:
        end_page = start_page + 1

    # Extract text from pages (0-indexed)
    feat_text = ""
    for p in range(start_page - 1, min(end_page, 211)):
        page_text = doc[p].get_text()
        feat_text += page_text + "\n"

    # Find the feat description within the text
    # Look for the feat name and grab text until the next feat or section
    clean_name = name.replace("(", r"\(").replace(")", r"\)")

    # Get category
    cat = feat_categories.get(name, "general")
    prereq = prereqs.get(name, "Level 4+")
    repeatable = name in repeatables

    # For description, try to extract from the page
    page_obj = doc[start_page - 1]
    page_text = page_obj.get_text()

    # Try to find the feat block
    desc = ""
    lines = page_text.split("\n")
    capturing = False
    for i, line in enumerate(lines):
        stripped = line.strip()
        if not capturing and name in stripped and len(stripped) < len(name) + 20:
            capturing = True
            continue
        if capturing:
            # Stop at next feat header or page artifacts
            if stripped in feat_categories and stripped != name and len(stripped) > 3:
                break
            if stripped.startswith("ORIGIN FEATS") or stripped.startswith("GENERAL FEATS") or \
               stripped.startswith("FIGHTING STYLE FEATS") or stripped.startswith("EPIC BOON FEATS"):
                break
            if stripped.startswith("CHAPTER "):
                break
            if stripped == "---PAGE---":
                break
            desc += stripped + " "

    desc = desc.strip()
    # Clean up common artifacts
    desc = re.sub(r'\s+', ' ', desc)
    desc = desc.replace(" ,", ",").replace(" .", ".")

    if not desc:
        desc = f"See Player's Handbook 2024, page {start_page}"

    feats.append({
        "name": name,
        "description": desc,
        "type": cat,
        "prerequisites": prereq,
        "repeatable": repeatable
    })

# Write output
output_path = r"C:\DavidePV\Projects\CharacterSheet\public\compendium\feats.json"
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(feats, f, indent=2, ensure_ascii=False)

print(f"\nWrote {len(feats)} feats to feats.json")
for feat in feats:
    print(f"  [{feat['type']}] {feat['name']} ({len(feat['description'])} chars)")
