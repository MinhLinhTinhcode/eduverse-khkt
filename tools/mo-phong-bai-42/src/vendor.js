/* Tệp thư viện riêng: three.js r170 (MIT) và hai phần mở rộng dùng trong mô hình */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
window.THREE = Object.assign({}, THREE, { OrbitControls, RoomEnvironment });
