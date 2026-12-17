import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Scene({ flow }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03080a, 0.018);
    const cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
    cam.position.set(0, 2.2, 14);
    const world = new THREE.Group();
    scene.add(world);

    const N = 2600, Z = 160;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const white = new THREE.Color("#e8f4f6"), cyan = new THREE.Color("#22d3ee"), dim = new THREE.Color("#4d6f78");
    for (let i = 0; i < N; i++) {
      const lane = Math.floor(Math.random() * 6) - 3;
      const car = Math.random() < 0.18;
      pos[i * 3] = lane * 2.4 + (Math.random() - 0.5) * (car ? 1.6 : 0.2);
      pos[i * 3 + 1] = car ? Math.random() * 1.3 : 0;
      pos[i * 3 + 2] = -Math.random() * Z + 20;
      const c = car ? (lane < 0 ? white : cyan) : dim;
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    world.add(pts);

    let yaw = 0, pitch = 0, vy = 0, vp = 0, drag = false, lx = 0, ly = 0;
    const down = (e) => { if (e.target !== renderer.domElement) return; drag = true; lx = e.clientX; ly = e.clientY; };
    const move = (e) => {
      if (!drag) return;
      vy = (e.clientX - lx) * 0.004; lx = e.clientX;
      if (e.pointerType === "mouse") { vp = (e.clientY - ly) * 0.003; ly = e.clientY; }
    };
    const up = () => (drag = false);
    addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up);
    const onResize = () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    addEventListener("resize", onResize);

    let raf, t0 = performance.now();
    const loop = (t) => {
      const dt = Math.min((t - t0) / 1000, 0.05); t0 = t;
      const p = geo.attributes.position.array;
      for (let i = 0; i < N; i++) { p[i * 3 + 2] += dt * 14 * flow.speed; if (p[i * 3 + 2] > 20) p[i * 3 + 2] -= Z; }
      geo.attributes.position.needsUpdate = true;
      yaw += vy; pitch = Math.max(-0.35, Math.min(0.35, pitch + vp));
      vy *= drag ? 0 : 0.94; vp *= drag ? 0 : 0.94;
      if (!drag) { yaw += (0 - yaw) * 0.0; }
      world.rotation.y = yaw; world.rotation.x = pitch;
      cam.position.y = 2.2 + flow.lift;
      cam.lookAt(0, 1, -30);
      renderer.render(scene, cam);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("resize", onResize); renderer.dispose(); el.innerHTML = ""; };
  }, []);
  return <div ref={ref} className="scene" />;
}