import os
import subprocess


project_path = os.path.dirname(os.path.abspath(__file__))

subprocess.Popen(
    ["cmd.exe", "/k", "npm install"],
    cwd=project_path
)