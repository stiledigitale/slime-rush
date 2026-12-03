#!/usr/bin/env python3
"""Prepara l'app Android: costruisce la pagina del gioco, scrive gli ID (AdMob, Play Games), icone e splash, poi sincronizza Capacitor.
    python3 prepare.py        (poi: cd android && ./gradlew bundleRelease)
"""
import json, os, subprocess, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
cfg = json.load(open(os.path.join(ROOT, 'android-config.json')))
subprocess.check_call([sys.executable, os.path.join(ROOT, 'build.py'), 'android'])
www = os.path.join(HERE, 'www'); shutil.rmtree(www, ignore_errors=True); os.makedirs(www)
shutil.copy(os.path.join(ROOT, 'dist', 'android', 'index.html'), www)
res = os.path.join(HERE, 'android', 'app', 'src', 'main', 'res')
open(os.path.join(res, 'values', 'config_ids.xml'), 'w').write(f'''<?xml version="1.0" encoding="utf-8"?>
<!-- Generato da prepare.py da android-config.json: non modificare a mano -->
<resources>
    <string name="admob_app_id" translatable="false">{cfg["admob"]["appId"]}</string>
    <string name="game_services_project_id" translatable="false">{cfg["playGames"]["appId"]}</string>
</resources>
''')
subprocess.check_call(['npx', 'cap', 'sync', 'android'], cwd=HERE)
print('pronto: cd android && ./gradlew bundleRelease')
