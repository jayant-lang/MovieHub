import re, json

with open(r'C:\Users\Jayant Tyagi\.gemini\antigravity-ide\brain\11080323-49a7-4387-af5c-95cea2c167bd\.system_generated\steps\1061\content.md', 'r', encoding='utf-8') as f:
    text = f.read()

scripts = re.findall(r'src="([^"]+)"', text)
print(f"Total scripts found: {len(scripts)}")
for s in scripts:
    if 'chunk' in s:
        print("Script chunk:", s)
