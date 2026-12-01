import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { ASSETS } from '../config/assets';

class EnvErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function ProceduralNightEnvironment() {
  return (
    <Environment resolution={256}>
      <Lightformer
        form="ring"
        intensity={2.2}
        color="#ff6b00"
        position={[3, 2, 2]}
        scale={[5, 5, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.8}
        color="#6366f1"
        position={[-4, 3, -2]}
        scale={[6, 4, 1]}
      />
      <Lightformer
        form="circle"
        intensity={1.5}
        color="#8B0D1A"
        position={[0, -3, 2]}
        scale={[4, 4, 1]}
      />
    </Environment>
  );
}

function createCardLabelTexture(text, subColor = '#ff9e2c', bg = '#120d14') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 96);

  ctx.strokeStyle = 'rgba(255, 158, 44, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 88);

  ctx.fillStyle = subColor;
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkinBumpTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 19341.123) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220,220,220,0.18)' : 'rgba(40,40,40,0.22)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Faint scar lines
  ctx.strokeStyle = 'rgba(20,20,20,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 80);
  ctx.lineTo(220, 140);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function Stitch({ position, rotation = [0, 0, 0], length = 0.24 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <capsuleGeometry args={[0.014, length, 4, 8]} />
        <meshStandardMaterial color="#121015" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, length * 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.011, 0.09, 4, 8]} />
        <meshStandardMaterial color="#2c2a32" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, -length * 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.011, 0.09, 4, 8]} />
        <meshStandardMaterial color="#2c2a32" roughness={0.4} metalness={0.7} />
      </mesh>
    </group>
  );
}

function FingerJoint({
  position,
  rotation = [0, 0, 0],
  segments = [0.46, 0.36, 0.28],
  radius = 0.135,
  curls = [0.22, 0.35, 0.28],
  material,
  nailMaterial,
}) {
  const [l1, l2, l3] = segments;
  const [c1, c2, c3] = curls;

  return (
    <group position={position} rotation={rotation}>
      <group rotation={[c1, 0, 0]}>
        <mesh position={[0, l1 * 0.5, 0]} material={material} castShadow>
          <capsuleGeometry args={[radius, l1, 8, 14]} />
        </mesh>
        {/* Knuckle stitch */}
        <Stitch position={[0, l1 * 0.45, radius * 0.92]} length={0.08} rotation={[0, 0, 0.4]} />
        <group position={[0, l1, 0]} rotation={[c2, 0, 0]}>
          <mesh position={[0, l2 * 0.5, 0]} material={material} castShadow>
            <capsuleGeometry args={[radius * 0.9, l2, 8, 14]} />
          </mesh>
          <group position={[0, l2, 0]} rotation={[c3, 0, 0]}>
            <mesh position={[0, l3 * 0.5, 0]} material={material} castShadow>
              <capsuleGeometry args={[radius * 0.82, l3, 8, 14]} />
            </mesh>
            {/* Dark fingernail */}
            <mesh
              position={[0, l3 * 0.72, -radius * 0.65]}
              rotation={[-0.1, 0, 0]}
              material={nailMaterial}
            >
              <boxGeometry args={[radius * 1.05, l3 * 0.55, 0.04]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

function FrankensteinHandModel({ videoTexture }) {
  const groupRef = useRef(null);
  const bumpMap = useMemo(() => createSkinBumpTexture(), []);
  const headerTex = useMemo(() => createCardLabelTexture('KIROWEEN VIP PASS', '#F5F2ED', '#160910'), []);
  const footerTex = useMemo(() => createCardLabelTexture('OCT 31 // HAUNTED LAB', '#ff9e2c', '#120b12'), []);
  const prefersReducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    return () => {
      bumpMap.dispose();
      headerTex.dispose();
      footerTex.dispose();
    };
  }, [bumpMap, headerTex, footerTex]);

  const skinMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5b7652',
        roughness: 0.68,
        metalness: 0.08,
        bumpMap,
        bumpScale: 0.035,
      }),
    [bumpMap]
  );

  const nailMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#18141c',
        roughness: 0.35,
        metalness: 0.25,
      }),
    []
  );

  const boltMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#b4bcc8',
        roughness: 0.28,
        metalness: 0.88,
      }),
    []
  );

  useEffect(() => {
    return () => {
      skinMaterial.dispose();
      nailMaterial.dispose();
      boltMaterial.dispose();
    };
  }, [skinMaterial, nailMaterial, boltMaterial]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;

    // Gentle floating breath + responsive cursor tracking
    const targetY = prefersReducedMotion ? 0 : Math.sin(t * 1.45) * 0.11;
    const targetRotY = THREE.MathUtils.clamp(state.pointer.x * 0.38, -0.45, 0.45);
    const targetRotX = THREE.MathUtils.clamp(-state.pointer.y * 0.22, -0.28, 0.28);

    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.08);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.08);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.08);
    groupRef.current.rotation.z = prefersReducedMotion ? 0 : Math.sin(t * 0.9) * 0.035;
  });

  // Portrait 9:16 card dimensions matching lively pumpkin(jack-o'-lantern).mp4
  const cardW = 1.78;
  const cardH = 3.16;

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Held VIP Pass Card */}
      <group position={[0.04, 0.38, 0.12]} rotation={[0.04, -0.08, -0.05]}>
        {/* Gold/Amber Metallic Rim */}
        <RoundedBox args={[cardW + 0.14, cardH + 0.14, 0.09]} radius={0.12} smoothness={4}>
          <meshStandardMaterial
            color="#d97706"
            emissive="#ff6b00"
            emissiveIntensity={0.22}
            roughness={0.25}
            metalness={0.85}
          />
        </RoundedBox>

        {/* Dark Obsidian Core */}
        <RoundedBox args={[cardW + 0.03, cardH + 0.03, 0.105]} radius={0.1} smoothness={4}>
          <meshStandardMaterial color="#0b0b0e" roughness={0.5} metalness={0.35} />
        </RoundedBox>

        {/* Live Jack-o'-Lantern VideoTexture Screen */}
        <mesh position={[0, 0, 0.058]}>
          <planeGeometry args={[cardW - 0.08, cardH - 0.18]} />
          {videoTexture ? (
            <meshStandardMaterial
              map={videoTexture}
              emissiveMap={videoTexture}
              emissive={new THREE.Color('#ff8800')}
              emissiveIntensity={0.48}
              roughness={0.28}
              metalness={0.1}
            />
          ) : (
            <meshStandardMaterial
              color="#19171b"
              emissive="#ff6b00"
              emissiveIntensity={0.25}
            />
          )}
        </mesh>

        {/* VIP Pass Header & Footer Banners (offline CanvasTexture) */}
        <mesh position={[0, cardH * 0.43, 0.062]}>
          <planeGeometry args={[cardW - 0.14, 0.28]} />
          <meshStandardMaterial map={headerTex} roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, -cardH * 0.43, 0.062]}>
          <planeGeometry args={[cardW - 0.14, 0.26]} />
          <meshStandardMaterial map={footerTex} roughness={0.35} metalness={0.2} />
        </mesh>
      </group>

      {/* Sculpted Frankenstein Hand gripping the VIP Pass */}
      <group position={[0, -0.82, -0.06]}>
        {/* Forearm & Tattered Cuff */}
        <mesh position={[0, -1.22, -0.14]} rotation={[0.08, 0, 0]} material={skinMaterial}>
          <cylinderGeometry args={[0.42, 0.5, 1.15, 16]} />
        </mesh>
        <mesh position={[0, -1.55, -0.16]} rotation={[0.08, 0, 0]}>
          <cylinderGeometry args={[0.56, 0.64, 0.62, 14]} />
          <meshStandardMaterial color="#19171b" roughness={0.9} metalness={0.1} />
        </mesh>
        {/* Crimson Sleeve Trim */}
        <mesh position={[0, -1.26, -0.14]} rotation={[0.08, 0, 0]}>
          <torusGeometry args={[0.52, 0.055, 8, 20]} />
          <meshStandardMaterial color="#75020f" roughness={0.7} />
        </mesh>

        {/* Wrist Bolts / Electrodes */}
        <group position={[0, -0.95, -0.1]}>
          <mesh position={[-0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={boltMaterial}>
            <cylinderGeometry args={[0.08, 0.08, 0.36, 12]} />
          </mesh>
          <mesh position={[-0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={boltMaterial}>
            <cylinderGeometry args={[0.135, 0.135, 0.12, 6]} />
          </mesh>
          <mesh position={[0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={boltMaterial}>
            <cylinderGeometry args={[0.08, 0.08, 0.36, 12]} />
          </mesh>
          <mesh position={[0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={boltMaterial}>
            <cylinderGeometry args={[0.135, 0.135, 0.12, 6]} />
          </mesh>
        </group>

        {/* Surgical Wrist Seam Stitches */}
        <Stitch position={[0, -0.68, 0.38]} rotation={[0, 0, Math.PI / 2]} length={0.55} />
        <Stitch position={[-0.36, -0.58, 0.15]} rotation={[0, 0.7, 0.2]} length={0.3} />

        {/* Broad Palm Mesh cradling behind & beneath card */}
        <RoundedBox
          position={[0.02, -0.08, -0.05]}
          args={[1.38, 1.24, 0.44]}
          radius={0.18}
          smoothness={4}
          material={skinMaterial}
        />
        <Stitch position={[0.25, 0.1, -0.28]} rotation={[0, 0, -0.4]} length={0.42} />

        {/* Articulated Thumb gripping the left front edge of the card */}
        <group position={[-0.68, -0.06, 0.08]} rotation={[0.15, 0.35, -0.45]}>
          <mesh position={[-0.18, 0.34, 0.14]} rotation={[0.25, 0.1, 0.25]} material={skinMaterial}>
            <capsuleGeometry args={[0.165, 0.56, 8, 14]} />
          </mesh>
          <group position={[-0.25, 0.72, 0.28]} rotation={[0.1, 0.65, -0.35]}>
            <mesh position={[0.12, 0.26, 0.1]} material={skinMaterial}>
              <capsuleGeometry args={[0.145, 0.44, 8, 14]} />
            </mesh>
            <mesh position={[0.18, 0.48, 0.18]} rotation={[0.4, 0, -0.3]} material={nailMaterial}>
              <boxGeometry args={[0.16, 0.18, 0.04]} />
            </mesh>
          </group>
        </group>

        {/* Four Fingers wrapping from behind around the right side/edge of the card */}
        {/* Index Finger */}
        <FingerJoint
          position={[0.64, 0.62, -0.08]}
          rotation={[0.08, -0.55, -0.22]}
          segments={[0.52, 0.42, 0.32]}
          radius={0.135}
          curls={[0.38, 0.52, 0.45]}
          material={skinMaterial}
          nailMaterial={nailMaterial}
        />
        {/* Middle Finger */}
        <FingerJoint
          position={[0.68, 0.3, -0.1]}
          rotation={[0.06, -0.62, -0.32]}
          segments={[0.56, 0.45, 0.34]}
          radius={0.14}
          curls={[0.42, 0.58, 0.48]}
          material={skinMaterial}
          nailMaterial={nailMaterial}
        />
        {/* Ring Finger */}
        <FingerJoint
          position={[0.66, -0.04, -0.1]}
          rotation={[0.04, -0.66, -0.42]}
          segments={[0.5, 0.4, 0.3]}
          radius={0.13}
          curls={[0.46, 0.62, 0.52]}
          material={skinMaterial}
          nailMaterial={nailMaterial}
        />
        {/* Pinky Finger */}
        <FingerJoint
          position={[0.62, -0.36, -0.08]}
          rotation={[0.02, -0.7, -0.52]}
          segments={[0.42, 0.34, 0.25]}
          radius={0.115}
          curls={[0.5, 0.66, 0.54]}
          material={skinMaterial}
          nailMaterial={nailMaterial}
        />
      </group>
    </group>
  );
}

export default function PumpkinHandCanvas() {
  const [videoTexture, setVideoTexture] = useState(null);

  useEffect(() => {
    const video = document.createElement('video');
    video.src = ASSETS.vidPumpkin;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.preload = 'auto';

    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    setVideoTexture(tex);

    const tryPlay = () => {
      if (video.paused) {
        video.play().catch(() => {});
      }
    };
    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      video.pause();
      video.removeAttribute('src');
      video.load();
      tex.dispose();
    };
  }, []);

  return (
    <div className="relative h-[520px] md:h-[620px] w-full rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(139,13,26,0.24)_0%,rgba(25,23,27,0.85)_55%,rgba(11,11,11,0.98)_100%)] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.8)]">
      {/* Subtle 3D HUD overlay */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full border border-pumpkin/45 bg-black/70 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-pumpkin-glow backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-pumpkin animate-pulse" aria-hidden="true" />
          LIVE 3D PASS ARTIFACT
        </span>
        <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1 font-mono text-[10px] tracking-widest text-bone/65 backdrop-blur-md">
          MOVE CURSOR TO TILT
        </span>
      </div>

      <Canvas
        camera={{ position: [0, 0.15, 5.4], fov: 44 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} color="#c0b8d8" />
        {/* Warm Pumpkin Orange Key Light */}
        <pointLight position={[3.2, 2.2, 3.6]} intensity={26} color="#ff6b00" distance={14} decay={2} />
        {/* Cool Moonlight Indigo Rim Light */}
        <pointLight position={[-3.4, 2.8, -2.5]} intensity={22} color="#6366f1" distance={14} decay={2} />
        {/* Underlit Crimson Fill */}
        <pointLight position={[0, -3.2, 2.2]} intensity={14} color="#8B0D1A" distance={12} decay={2} />

        <EnvErrorBoundary fallback={<ProceduralNightEnvironment />}>
          <Suspense fallback={<ProceduralNightEnvironment />}>
            <Environment preset="night" />
          </Suspense>
        </EnvErrorBoundary>

        <FrankensteinHandModel videoTexture={videoTexture} />

        <Sparkles
          count={38}
          scale={[4.5, 5.2, 2.5]}
          size={2.2}
          speed={0.4}
          color="#ff9e2c"
          opacity={0.75}
        />
      </Canvas>
    </div>
  );
}
