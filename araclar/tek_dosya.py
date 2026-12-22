"""Videoyu sayfanın içine gömer: python3 araclar/tek_dosya.py cikti.html"""
import base64, pathlib, sys
kok = pathlib.Path(__file__).resolve().parent.parent
sayfa = (kok / 'index.html').read_text(encoding='utf-8')
veri = base64.b64encode((kok / 'sayac.mp4').read_bytes()).decode()
isaret = '\n<script>\n{\n'
assert sayfa.count(isaret) == 1
pathlib.Path(sys.argv[1]).write_text(sayfa.replace(isaret, f'\n<script type="text/plain" id="v64">{veri}</script>{isaret}'), encoding='utf-8')
