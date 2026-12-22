"""Yüzen pencerede oynayan 8 saatlik sayaç videosunu üretir. Gerekenler: ffmpeg, numpy, Pillow, Inter Bold.
Kullanım: python3 araclar/video_uret.py cikti.mp4 [font yolu]"""
import os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, PARTS, PART = 640, 320, 4, 7200
BG, DIM, ON = (34, 54, 214), (92, 108, 232), (255, 255, 255)
FONT = sys.argv[2] if len(sys.argv) > 2 else '/usr/share/fonts/opentype/inter/Inter-Bold.otf'

def sprites(size):
    f = ImageFont.truetype(FONT, size)
    digit, colon, out = int(max(f.getlength(c) for c in '0123456789')) + 2, int(f.getlength(':')) + 4, {}
    for c in '0123456789:':
        im = Image.new('RGB', (colon if c == ':' else digit, size), BG)
        ImageDraw.Draw(im).text((im.width / 2, size / 2 - (size * .05 if c == ':' else 0)), c, font=f, fill='white', anchor='mm')
        out[c] = np.array(im)
    return out

def ticks(frame, count, color):
    for m in range(count):
        h = 26 if m % 5 == 0 else 16
        frame[H - 18 - h:H - 18, 22 + m * 10:28 + m * 10] = color

def encode(job):
    start, path = job
    big, small = sprites(200), sprites(152)
    # 12 referans kare: birler basamağı 10 saniyede bir aynı görüntüye döner, dosya dörtte bire iner
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '1', '-i', '-',
        '-an', '-threads', '1', '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '32', '-g', '300',
        '-bf', '0', '-refs', '12', '-x264-params', 'mixed-refs=1:scenecut=0', path], stdin=subprocess.PIPE)
    for t in range(start, start + PART):
        if t % 60 == 0:
            base = np.zeros((H, W, 3), np.uint8); base[:] = BG
            ticks(base, 60, DIM); ticks(base, t // 60 % 60 + 1, ON)
        h, m, s = t // 3600, t // 60 % 60, t % 60
        text, sp = (f'{h}:{m:02}:{s:02}', small) if h else (f'{m:02}:{s:02}', big)
        row = np.concatenate([sp[c] for c in text], 1)
        f, y, x = base.copy(), (H - 50 - row.shape[0]) // 2 + 4, (W - row.shape[1]) // 2
        f[y:y + row.shape[0], x:x + row.shape[1]] = row
        p.stdin.write(f.tobytes())
    p.stdin.close()
    if p.wait(): raise SystemExit('ffmpeg hata verdi')

if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as d:
        paths = [os.path.join(d, f'{i}.mp4') for i in range(PARTS)]
        with ProcessPoolExecutor(PARTS) as ex: list(ex.map(encode, [(i * PART, p) for i, p in enumerate(paths)]))
        lst = os.path.join(d, 'liste.txt')
        with open(lst, 'w') as f: f.writelines(f"file '{p}'\n" for p in paths)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', sys.argv[1]], check=True)
