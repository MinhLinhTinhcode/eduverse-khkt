/* Thư viện dùng chung cho mọi mô hình 3D (mo-phong/chung/three.min.js): three.js r170 (MIT) và các phần mở rộng cần dùng */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
window.THREE = Object.assign({}, THREE, { OrbitControls, RoomEnvironment, RoundedBoxGeometry });
