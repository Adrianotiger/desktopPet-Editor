import os
import re
import requests

body = os.environ["ISSUE_BODY"]

# Find all URLS on GitHub
urls = re.findall(
    r'https://github\.com/user-attachments/[^\s")>]+',
    body
)

# Fall back to the signed Supabase links used by the submission form.
if not urls:
    urls = re.findall(
        r'https://jurrsvjhvldxcbtrvdrf\.supabase\.co/storage/v1/object/sign/issue_files/[^\s")>]+',
        body
    )

# Temp folder
target_dir = "submission"
os.makedirs(target_dir, exist_ok=True)

for url in urls:
    clean_url = (url.split("?", 1)[0].rsplit("/", 1)[-1]).lower()
    
    if "animations" in clean_url:
        filename = "animations.xml"
    elif "readme" in clean_url:
        filename = "README.md"
    elif "icon" in clean_url:
        filename = "icon.png"
    elif "assets" in url:
        filename = "icon.png"
    else:
        filename = clean_url

    filepath = os.path.join(target_dir, filename)

    print(f"Downloading {url}")
    response = requests.get(url, allow_redirects=True)
    response.raise_for_status()

    with open(filepath, "wb") as f:
        f.write(response.content)

    print(f"Saved {filepath}")

print("\nDownloaded files:")
for file in os.listdir(target_dir):
    print(f"- {file}")

files = {file.lower() for file in os.listdir(target_dir)}
found = {
    "readme": "readme.md" in files,
    "icon": "icon.png" in files,
    "animations": "animations.xml" in files,
}

with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
    for name, exists in found.items():
        output.write(f"{name}={str(exists).lower()}\n")
