import os
import time
import subprocess
import webbrowser

project_path = os.path.dirname(os.path.abspath(__file__))

subprocess.Popen(
    ["cmd.exe", "/k", "npm run dev"],
    cwd=project_path
)
time.sleep(2)

chrome_paths = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe")
]

chrome_path = None

for path in chrome_paths:
    if os.path.exists(path):
        chrome_path = path
        break

url = "http://localhost:3000/"

if chrome_path:
    subprocess.Popen([chrome_path, url])
else:
     webbrowser.open(url)