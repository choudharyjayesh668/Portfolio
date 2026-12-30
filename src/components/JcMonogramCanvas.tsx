import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Original 7-row voxel blueprint for "JC" + single white accent cube (".")
const JC_GRID = [
  '11111..01111..',
  '00010..11001..',
  '00010..10000..',
  '00010..10000..',
  '10010..10000..',
  '10010..11001..',
  '01100..01111.W',
];

interface CubeCoord {
  x: number;
  y: number;
  z: number;
  scale: number;
  phase: number;
}

function buildMonogramCoords(): { dark: CubeCoord[]; accent: CubeCoord } {
  const dark: CubeCoord[] = [];
  let accent: CubeCoord = { x: 6.5, y: -3, z: 0.45, scale: 1.05, phase: 0 };

  const rows = JC_GRID.length;
  const cols = JC_GRID[0].length;
  const offsetX = (cols - 1) / 2;
  const offsetY = (rows - 1) / 2;
  const spacing = 1.14;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const ch = JC_GRID[r][c];
      const gx = (c - offsetX) * spacing;
      const gy = (offsetY - r) * spacing;
      if (ch === '1') {
        // Two layers deep for crisp sculptural volume with visible cube separation
        dark.push({ x: gx, y: gy, z: -0.56, scale: 0.88, phase: (r * 7 + c * 13) * 0.17 });
        dark.push({ x: gx, y: gy, z: 0.56, scale: 0.88, phase: (r * 11 + c * 5) * 0.19 });
      } else if (ch === 'W') {
        accent = { x: gx + 0.15, y: gy, z: 0.56, scale: 1.02, phase: 1.2 };
      }
    }
  }

  // Deterministic subtle outer satellite micro-cubes around the silhouette
  const seed = [
    [-8.6, 3.8, -1.2], [-7.4, -4.1, 1.4], [-9.2, 0.6, 0.4], [-6.0, 4.6, 1.1],
    [-4.2, -4.8, -0.9], [-2.1, 4.5, -1.4], [-1.0, -4.6, 1.3], [0.4, 4.4, 0.9],
    [1.8, -4.5, -1.1], [3.6, 4.7, 1.3], [5.9, 4.2, -1.0], [8.5, 3.4, 0.8],
    [9.1, 0.5, -1.2], [8.8, -2.6, 1.4], [7.2, -4.6, -0.8], [4.5, -4.7, 1.2],
    [-8.0, 2.2, 1.7], [7.8, 1.8, 1.5], [-5.5, -4.3, 1.6], [2.4, 4.9, -1.5],
  ];
  seed.forEach(([sx, sy, sz], i) => {
    dark.push({
      x: sx,
      y: sy,
      z: sz,
      scale: 0.28 + (i % 3) * 0.08,
      phase: i * 0.55,
    });
  });

  return { dark, accent };
}

export default function JcMonogramCanvas({ onFallback }: { onFallback: () => void }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      onFallback();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onFallback();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 320);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      27,
      (container.clientWidth || 640) / (container.clientHeight || 320),
      0.1,
      100
    );
    camera.position.set(0, 0.3, 25);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x331100, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(10, 14, 16);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb199, 0.75);
    rimLight.position.set(-12, -8, 10);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    const { dark, accent } = buildMonogramCoords();
    const cubeGeom = new RoundedBoxGeometry(1, 1, 1, 3, 0.14);

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.34,
      metalness: 0.16,
    });
    const instanced = new THREE.InstancedMesh(cubeGeom, darkMat, dark.length);
    const dummy = new THREE.Object3D();
    dark.forEach((c, idx) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.scale.setScalar(c.scale);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    group.add(instanced);

    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.05,
    });
    const accentCube = new THREE.Mesh(cubeGeom, whiteMat);
    accentCube.position.set(accent.x, accent.y, accent.z);
    accentCube.scale.setScalar(accent.scale);
    group.add(accentCube);

    // Base sculptural viewing angle
    let targetRotY = -0.26;
    let targetRotX = 0.18;
    let tapImpulse = 0;
    let isVisible = true;
    let rafId = 0;
    const startTime = performance.now();

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / (window.innerWidth || 1)) * 2 - 1;
      const ny = (event.clientY / (window.innerHeight || 1)) * 2 - 1;
      targetRotY = -0.22 + nx * 0.42;
      targetRotX = 0.16 + ny * 0.26;
    };

    const onTap = () => {
      tapImpulse += Math.PI * 0.45;
    };

    const onResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 320;
      const aspect = w / h;
      camera.aspect = aspect;
      // Guarantee full horizontal fit of JC. monogram + satellites on narrow phones
      const neededHalfWidth = 10.6;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const minZForWidth = neededHalfWidth / (Math.tan(vFovRad / 2) * aspect);
      camera.position.z = Math.max(25, minZForWidth);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((e) => e.isIntersecting);
              if (isVisible && !rafId) {
                rafId = requestAnimationFrame(renderFrame);
              }
            },
            { threshold: 0.02 }
          )
        : null;
    observer?.observe(container);

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isVisible) return;

      const t = (now - startTime) * 0.001;
      const desiredY = targetRotY + Math.sin(t * 0.55) * 0.1 + tapImpulse;
      const desiredX = targetRotX + Math.cos(t * 0.45) * 0.06;

      group.rotation.y += (desiredY - group.rotation.y) * 0.07;
      group.rotation.x += (desiredX - group.rotation.x) * 0.07;

      // Subtle breathing bob on the single white punctuation cube
      accentCube.position.y = accent.y + Math.sin(t * 1.4) * 0.12;
      accentCube.rotation.y = Math.sin(t * 0.8) * 0.14;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    container.addEventListener('click', onTap);
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('click', onTap);
      cubeGeom.dispose();
      darkMat.dispose();
      whiteMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onFallback]);

  return <div ref={hostRef} className="monogram-canvas-wrap" aria-hidden="true" />;
}
