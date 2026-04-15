import fitz
import json
import re

doc = fitz.open(r"C:\DavidePV\Projects\_OceanofPDF.com_Dungeons_and_Dragons_Players_Handbook_2024_-_Wizards_of_the_Coast (2).pdf")

toc = doc.get_toc()

# Build subclass info from TOC
subclass_data = {
    "Barbarian": {
        "flavor": "Primal Path",
        "subs": ["Path of the Berserker", "Path of the Wild Heart", "Path of the World Tree", "Path of the Zealot"]
    },
    "Bard": {
        "flavor": "Bard College",
        "subs": ["College of Dance", "College of Glamour", "College of Lore", "College of Valor"]
    },
    "Cleric": {
        "flavor": "Divine Domain",
        "subs": ["Life Domain", "Light Domain", "Trickery Domain", "War Domain"]
    },
    "Druid": {
        "flavor": "Druid Circle",
        "subs": ["Circle of the Land", "Circle of the Moon", "Circle of the Sea", "Circle of the Stars"]
    },
    "Fighter": {
        "flavor": "Martial Archetype",
        "subs": ["Battle Master", "Champion", "Eldritch Knight", "Psi Warrior"]
    },
    "Monk": {
        "flavor": "Monastic Tradition",
        "subs": ["Warrior of Mercy", "Warrior of Shadow", "Warrior of the Elements", "Warrior of the Open Hand"]
    },
    "Paladin": {
        "flavor": "Sacred Oath",
        "subs": ["Oath of Devotion", "Oath of Glory", "Oath of the Ancients", "Oath of Vengeance"]
    },
    "Ranger": {
        "flavor": "Ranger Archetype",
        "subs": ["Beast Master", "Fey Wanderer", "Gloom Stalker", "Hunter"]
    },
    "Rogue": {
        "flavor": "Roguish Archetype",
        "subs": ["Arcane Trickster", "Assassin", "Soulknife", "Thief"]
    },
    "Sorcerer": {
        "flavor": "Sorcerous Origin",
        "subs": ["Aberrant Sorcery", "Clockwork Sorcery", "Draconic Sorcery", "Wild Magic Sorcery"]
    },
    "Warlock": {
        "flavor": "Otherworldly Patron",
        "subs": ["Archfey Patron", "Celestial Patron", "Fiend Patron", "Great Old One Patron"]
    },
    "Wizard": {
        "flavor": "Arcane Tradition",
        "subs": ["Abjurer", "Diviner", "Evoker", "Illusionist"]
    },
}

# Get page numbers from TOC
sub_pages = {}
for level, title, page in toc:
    sub_pages[title] = page

# For each subclass, extract text
all_subs = []
for class_name, info in subclass_data.items():
    for sub_name in info["subs"]:
        page_num = sub_pages.get(sub_name)
        if not page_num:
            print(f"WARNING: No page for {sub_name}")
            continue

        # Find next TOC entry after this one to know where to stop
        all_toc_sorted = sorted([(t, p) for l, t, p in toc], key=lambda x: x[1])
        end_page = page_num + 2  # default
        found_self = False
        for t, p in all_toc_sorted:
            if p == page_num and t == sub_name:
                found_self = True
                continue
            if found_self and p > page_num:
                end_page = p
                break

        # Extract text
        text = ""
        for p in range(page_num - 1, min(end_page, page_num + 3)):
            text += doc[p].get_text() + "\n"

        # Find subclass section in text
        lines = text.split("\n")
        desc_lines = []
        capturing = False

        for i, line in enumerate(lines):
            stripped = line.strip()
            if not stripped:
                continue

            clean = re.sub(r'\s+', ' ', stripped).strip()

            if not capturing:
                # Match subclass name
                name_upper = sub_name.upper().replace(" ", "")
                clean_upper = clean.upper().replace(" ", "")
                if name_upper in clean_upper or sub_name in clean:
                    capturing = True
                    continue
            else:
                # Skip page headers
                if "CHAPTER 3" in stripped or re.match(r'^\d{2,3}$', stripped):
                    continue
                if "I CHARACTER CLASSES" in stripped:
                    continue

                # Check if we hit the next subclass or major section
                is_next = False
                for cn, ci in subclass_data.items():
                    for sn in ci["subs"]:
                        if sn != sub_name:
                            sn_upper = sn.upper().replace(" ", "")
                            if clean.upper().replace(" ", "") == sn_upper:
                                is_next = True
                                break
                    if is_next:
                        break

                # Also check for spell list headers or class names
                if clean.startswith("Spell List") or clean.endswith("Spell List"):
                    is_next = True

                if is_next:
                    break

                desc_lines.append(stripped)

        description = " ".join(desc_lines)
        description = re.sub(r'\s+', ' ', description).strip()
        description = description.replace("- ", "")

        if not description:
            description = f"See Player's Handbook 2024, page {page_num}"

        # Limit to reasonable length (some might capture too much)
        if len(description) > 5000:
            description = description[:5000] + "..."

        index = re.sub(r'[^a-z0-9]+', '-', sub_name.lower()).strip('-')

        all_subs.append({
            "name": sub_name,
            "index": index,
            "className": class_name,
            "subclassFlavor": info["flavor"],
            "description": description,
        })

# Write
output = r"C:\DavidePV\Projects\CharacterSheet\public\compendium\subclasses.json"
with open(output, "w", encoding="utf-8") as f:
    json.dump(all_subs, f, indent=2, ensure_ascii=False)

print(f"Wrote {len(all_subs)} subclasses")
for sc in all_subs:
    print(f"  {sc['className']:12s} -> {sc['name']:30s} ({len(sc['description']):4d} chars)")

# Count per class
from collections import Counter
counts = Counter(sc["className"] for sc in all_subs)
print(f"\nPer class: {dict(counts)}")
