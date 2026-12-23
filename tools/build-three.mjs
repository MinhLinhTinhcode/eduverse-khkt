/* Dựng lại js/vendor/three-lite.js (bản rút gọn Three.js, giấy phép MIT) chỉ gồm các lớp mà js/model3d.js dùng.
   Cách chạy (cần mạng tới npm):
     mkdir /tmp/three && cd /tmp/three && npm init -y && npm i three@0.170.0 esbuild@0.24.0
     node /đường/dẫn/repo/tools/build-three.mjs /tmp/three /đường/dẫn/repo/js/vendor/three-lite.js
   Thêm lớp mới: sửa danh sách NAMES bên dưới. */
import fs from 'fs'; import path from 'path';
const [,, dir, out] = process.argv;
const NAMES = 'WebGLRenderer Scene PerspectiveCamera Group Mesh MeshStandardMaterial MeshBasicMaterial LineBasicMaterial LineDashedMaterial BoxGeometry SphereGeometry CylinderGeometry TorusGeometry TubeGeometry CatmullRomCurve3 Vector3 Vector2 Quaternion Color AmbientLight DirectionalLight BufferGeometry Float32BufferAttribute Line LineSegments Raycaster MathUtils ConeGeometry Object3D Sprite SpriteMaterial CanvasTexture'.split(' ');
fs.writeFileSync(path.join(dir, 'entry.js'), 'export { ' + NAMES.join(', ') + " } from 'three';\n");
const { build } = await import(path.join(dir, 'node_modules/esbuild/lib/main.js'));
await build({ entryPoints: [path.join(dir, 'entry.js')], bundle: true, format: 'esm', minify: true, legalComments: 'inline', outfile: out });
console.log('ok', out, fs.statSync(out).size, 'byte');
