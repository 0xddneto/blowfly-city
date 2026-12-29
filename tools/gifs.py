# Junta os quadros de tools/gifs.mjs em GIFs pequenos. Uso: py -3.12 tools/gifs.py <pasta de quadros>
import sys, glob, os
from PIL import Image
d = sys.argv[1]; T = 144; total = 0
for g in sorted({os.path.basename(f)[:-7] for f in glob.glob(d + '/*-[0-9][0-9].png')}):
    q = [Image.open(f).convert('RGB').resize((T, T), Image.LANCZOS) for f in sorted(glob.glob(f'{d}/{g}-[0-9][0-9].png'))]
    # Uma paleta só para o GIF inteiro: as cores não piscam entre quadros e o arquivo fica menor.
    f = Image.new('RGB', (T * len(q), T)); [f.paste(x, (i * T, 0)) for i, x in enumerate(q)]; p = f.quantize(80, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    r = [x.quantize(palette=p, dither=Image.Dither.NONE) for x in q]; o = f'assets/gifs/{g}.gif'; r[0].save(o, save_all=True, append_images=r[1:], duration=70, loop=0, optimize=True); n = os.path.getsize(o); total += n; print(g, n // 1024, 'KB')
print('total', total // 1024, 'KB')
