# Tính hình dạng phân tử bằng RDKit (ETKDG + MMFF94) rồi ghi src/geo.js. Chạy: python3 geo.py   (cần: pip install rdkit)
# Đánh số theo ánh xạ nguyên tử trong SMILES. Đặt C1 ở gốc, C1→C2 theo trục x; nhóm chức nằm ở đầu bên phải, trong mặt phẳng xy.
import json, numpy as np
from rdkit import Chem, rdBase
from rdkit.Chem import AllChem
CHAT = {'ethylene': ('[CH2:1]=[CH2:2]', None), 'ethanol': ('[CH3:1][CH2:2][OH:3]', 3), 'acetic': ('[CH3:1][C:2](=[O:4])[OH:3]', 3), 'water': ('[OH2:1]', None), 'oxygen': ('[O:1]=[O:2]', None)}
out = {}
for ten, (smi, up) in CHAT.items():
    m = Chem.AddHs(Chem.MolFromSmiles(smi)); ids = AllChem.EmbedMultipleConfs(m, 30, randomSeed=7)
    r = AllChem.MMFFOptimizeMoleculeConfs(m, maxIters=2000); k = int(np.argmin([e for _, e in r]))
    P = m.GetConformer(ids[k]).GetPositions(); mp = {a.GetAtomMapNum(): a.GetIdx() for a in m.GetAtoms() if a.GetAtomMapNum()}
    o = P[mp[1]]; P = P - o
    if ten == 'water': h = [a.GetIdx() for a in m.GetAtoms() if a.GetSymbol() == 'H']; x = P[h[0]] + P[h[1]]; y = P[h[0]] - P[h[1]]
    else:
        x = P[mp[2]]; y = P[mp[up]] if up else next((P[a.GetIdx()] for a in m.GetAtoms() if a.GetSymbol() == 'H'), np.array([0.3, 1, 0.2]))
    x = x / np.linalg.norm(x); y = y - x * (y @ x); y /= np.linalg.norm(y); R = np.stack([x, y, np.cross(x, y)]); P = P @ R.T
    order = [mp[i] for i in sorted(mp)] + sorted((a.GetIdx() for a in m.GetAtoms() if a.GetSymbol() == 'H'), key=lambda i: (P[i][0], P[i][1], P[i][2]))
    out[ten] = {'el': [m.GetAtomWithIdx(i).GetSymbol() for i in order], 'p': [[round(float(v), 4) + 0.0 for v in P[i]] for i in order],
      'bonds': [[order.index(b.GetBeginAtomIdx()), order.index(b.GetEndAtomIdx()), int(b.GetBondTypeAsDouble())] for b in m.GetBonds()]}
open('src/geo.js', 'w').write('/* Toạ độ (Å) do geo.py tính bằng RDKit %s, ETKDG + MMFF94. Không sửa tay. */\nexport const GEO = %s;\n' % (rdBase.rdkitVersion, json.dumps(out)))
for k, v in out.items(): print(k, list(zip(range(9), v['el'], v['p'])), v['bonds'])
