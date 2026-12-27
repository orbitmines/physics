# Test 2 on the linear propagator: §10.38/10.42's B4 geometry (EVEN24 64x48x4, x open, y and z periodic, wall x 16-17, three slits
# of width 2 with centres 3 apart), a beam lit on both +x ways of plane x 2 every tick with phase e^{-i w t}; read the band x 24-28
# per y, summed over x and z, demodulated (a e^{i w t}) and averaged over the last 40 of 160 ticks. Also two slits (A, C) 6 apart.
import sys, json, numpy as np
from sim import Prop
NX, NY, NZ, T, T0 = 64, 48, 4, 160, 120
SL = {'A': [20, 21], 'B': [23, 24], 'C': [26, 27]}
def run(proto, turn, opened, w):
    wall = np.zeros((NX, NY, NZ), bool); wall[16:18] = True
    for s in opened:
        for y in SL[s]: wall[16:18, y] = False
    p = Prop(proto, turn, (NX, NY, NZ), wall=wall, periodic=(1, 2)); acc = np.zeros(NY, complex)
    for t in range(T):
        p.A[6, 2] += np.exp(-1j * w * t); p.A[7, 2] += np.exp(-1j * w * t)
        p.step()
        if t >= T0: acc += p.A.sum(0)[24:29].sum((0, 2)) * np.exp(1j * w * (t + 1))
    return acc / (T - T0), abs(p.A.sum(0)[24:29].sum()), abs(p.A.sum(0)[2:6].sum())
if __name__ == '__main__':
  out = {}
  cases = [c.split(':') for c in sys.argv[1].split(',')]
  for proto, turn, w in cases:
      w = float(w); R = {}
      for o in ['A', 'B', 'C', 'AB', 'BC', 'AC', 'ABC']: R[o], band, src = run(proto, turn, o, w)
      q = {o: abs(R[o]) ** 2 for o in R}
      I2 = q['AB'] - q['A'] - q['B']; I2ac = q['AC'] - q['A'] - q['C']
      I3 = q['ABC'] - q['AB'] - q['BC'] - q['AC'] + q['A'] + q['B'] + q['C']
      sgn = np.sign(I2[14:35]); flips = int((np.diff(sgn) != 0).sum())
      pk = q['ABC'].max()
      print(f'{proto} {turn} w {w:.3f}: band/source {band/src:.3g} | max|I2(AB)|/peak(AB) {abs(I2).max()/q["AB"].max():.3g}, sign flips of I2(AB) over y 14-34: {flips}; I2(AC)/peak {abs(I2ac).max()/q["AC"].max():.3g} flips {int((np.diff(np.sign(I2ac[14:35]))!=0).sum())} | max|I3|/peak(ABC) {abs(I3).max()/pk:.2e} | ABC profile minima {int(((q["ABC"][15:33] < q["ABC"][14:32]) & (q["ABC"][15:33] < q["ABC"][16:34])).sum())}', flush=True)
      out[f'{proto} {turn} {w}'] = {o: [[float(z.real), float(z.imag)] for z in R[o]] for o in R}
  json.dump(out, open(f'slits_{sys.argv[2] if len(sys.argv) > 2 else "x"}.json', 'w'))
  