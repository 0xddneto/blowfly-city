# Baixa os sons gravados da música (Versilian Community Sample Library, CC0) e junta em assets/musica/sons.json.
# Uso: py -3.12 tools/sons.py <pasta de cache>. Precisa do ffmpeg.
import sys, os, json, base64, subprocess, urllib.request, urllib.parse
SHA = '7f9e4b50cf48d03092cbcb8091c77bc67cd81409'
B = f'https://raw.githubusercontent.com/sgossner/VCSL/{SHA}/'
I, M, A = 'Idiophones/Struck Idiophones/', 'Membranophones/Struck Membranophones/', 'Aerophones/'
L = {}  # nome: (arquivo, segundos)
for n, f, d in [('C2', 'C2_loud', 1.5), ('G2', 'G2_loud', 1.4), ('F3', 'F3_med', 1.1), ('C4', 'C4_med', .9), ('G4', 'G4_med', .8), ('F5', 'F5_med', .6), ('C6', 'C6_med', .5)]: L['mar_' + n] = (f'{I}Marimba/Marimba_hit_Outrigger_{f}_01.wav', d)
for n, r in [('A#1', 5), ('C2', 1), ('E2', 1), ('G#2', 1), ('C3', 4), ('E3', 3), ('G#3', 1), ('C4', 3), ('F4', 1), ('G#4', 2), ('C5', 1)]: L['sax_' + n] = (f'{A}Reed Aerophones/Tenor Saxophone/Staccato/BrettTenor_Staccato_Main_{n}_vl2_rr{r}.wav', .5)
for n in ['A3', 'C#4', 'E4', 'G#4', 'C5']: L['oca_' + n] = (f'{A}Edge-blown Aerophones/Ocarina, Typical/Sustains/Sus/StdOcarina_Sus_{n}.wav', 1.8)
for n, r in [('C3', 'f_rr1'), ('G#3', 'ff_rr1'), ('D4', 'ff_rr2')]: L['sino_' + n] = (f'{I}Tubular Bells 1/chimes_{n}_{r}.wav', 2.6)
L.update({
 'bumbo': (M + 'Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav', .7), 'bumbinho': (M + 'Bass Drum 1/BDrumNew_hit_v3_rr1_Sum.wav', .5), 'caixa': (M + 'Legacy Snares/OldSnare/snare_ff1.wav', .4), 'caixinha': (M + 'Legacy Snares/OldSnare/snare_mf1.wav', .3), 'aro': (M + 'Legacy Snares/OldSnare/snare_rim.wav', .3),
 'prato': (I + 'Hi-Hat Cymbal/HiHat_HitC_v3_rr1_Mid.wav', .2), 'pratinho': (I + 'Hi-Hat Cymbal/HiHat_HitC_v1_rr1_Mid.wav', .15), 'aberto': (I + 'Hi-Hat Cymbal/HiHat_HitO_rr1_Mid.wav', .45), 'choc1': (I + 'Shaker, Small/Mid_ShakerDouble_Down_rr1.wav', .25), 'choc2': (I + 'Shaker, Small/Mid_ShakerDouble_Up_rr1.wav', .2),
 'palma': (I + 'Claps/Clap_rr1.wav', .35), 'chocalho': (I + 'Tambourine 1/Tamb1_Hit_v2_rr1_Mid.wav', .4), 'vaca': (I + 'Cowbells/Cowbell1_Muted_v3_rr1_Mid.wav', .3), 'bigorna': (I + 'Anvil/Anvil_Hit1_v3_rr1_Mid.wav', .9), 'freio': (I + 'Brake Drum/BrakeDrum1_Hammer_v3_rr1_Mid.wav', .7), 'madeira': (I + 'Woodblock/wood_click_f_rr1.wav', .25),
 'explode': (I + 'Suspended Cymbal 1/susCymb1_hit_f1.wav', 2.6), 'cresce': (I + 'Suspended Cymbal 1/susCymb1_cresc_1.5s.wav', 1.7), 'flexa': (I + 'Flexatone/flexatone1.wav', 1.6),
})
c = sys.argv[1]; os.makedirs(c, exist_ok=True); o = {}; t = 0
for n, (f, d) in L.items():
    w = f'{c}/{n.replace("#", "s")}.wav'
    if not os.path.exists(w): urllib.request.urlretrieve(B + urllib.parse.quote(f), w)
    def pico(af): return float(subprocess.run(['ffmpeg', '-hide_banner', '-i', w, '-af', af + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('max_volume:')[1].split('dB')[0])
    g = -2 - pico('aformat=channel_layouts=mono')  # alguns originais são bem baixos
    corte = '' if n == 'cresce' else 'silenceremove=start_periods=1:start_threshold=-36dB:start_silence=0.002,'
    base = f'aformat=channel_layouts=mono:sample_fmts=fltp,volume={g}dB,aresample=32000,{corte}atrim=0:{d},asetpts=PTS-STARTPTS'; ini = d * .72
    m = subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-af', f'{base},afade=t=out:st={ini}:d={d - ini}', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '56k', '-f', 'mp3', '-'], capture_output=True, check=True).stdout; o[n] = base64.b64encode(m).decode(); t += len(m)
os.makedirs('assets/musica', exist_ok=True); json.dump(o, open('assets/musica/sons.json', 'w'), separators=(',', ':')); print(len(o), 'sons', t // 1024, 'KB')
