import * as THREE from 'three';
// The first passage of the shared world. Subsequent sections extend this path.
export const journeyPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.7, 26), new THREE.Vector3(0, 1.65, 16),
  new THREE.Vector3(0, 1.6, 7), new THREE.Vector3(.2, 1.6, -3),
  new THREE.Vector3(2.7, 1.8, -17), new THREE.Vector3(5.5, 2, -34),
], false, 'centripetal');
