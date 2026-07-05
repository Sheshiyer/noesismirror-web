import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Group, Mesh, Vector3 } from 'three';
import * as THREE from 'three/webgpu';
import { Beacon as BeaconType } from '../types/world';
import { useVisitedStore } from '../core/store/visitedStore';
import { useGameStore } from '../core/store/gameStore';
// Fix H — Meshy-baked beacon artifact loaded per section, painted with the
// brand-aligned BeaconMaterial. Replaces the placeholder TypeShape inside
// the existing AOE shell + ring stack.
import { BeaconArtifact } from './beacon/BeaconArtifact';
import { getBeaconColor, resolveSectionId, getBeaconColorHex } from './beacon/sectionColors';
import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin';
import { getPoiRevealState, getPoiRevealStrength } from '../poi/poiState';

export type BeaconMarkerState = 'dormant' | 'approachable' | 'active';

const COLORS: Record<BeaconMarkerState, THREE.Color> = {
  active: new THREE.Color(LOKA_WORLD_SKIN.beacon.visited),
  approachable: new THREE.Color(LOKA_WORLD_SKIN.beacon.aoeOuter),
  dormant: new THREE.Color(LOKA_WORLD_SKIN.beacon.inactive),
};

// TP3-002 — per-state emissive intensity targets driving the crystal shell.
const EMISSIVE_INTENSITY: Record<BeaconMarkerState, number> = {
  dormant: 0.14,
  approachable: 0.38,
  active: LOKA_WORLD_SKIN.beacon.emissiveActive,
};

// TP3-012 — group-level scale targets by proximity state.
const PROXIMITY_SCALE: Record<BeaconMarkerState, number> = {
  dormant: 1.0,
  approachable: 1.03,
  active: 1.07,
};

// TP3-020 — 200ms smoothing window. At 60fps, lerp factor ≈ 1 - exp(-dt/0.2).
// We compute it per-frame from actual delta so the interpolation is framerate-independent.
const LERP_TAU = 0.2; // seconds

// TP3-003 — Sacred-Gold visited ring (brand token #C5A017).
const VISITED_RING_COLOR = new THREE.Color(LOKA_WORLD_SKIN.beacon.visited);

// Shader-based local marker: a 12m-diameter footprint (matching
// APPROACH_DISTANCE=6 radius) with radial falloff, a quiet inner glow, and a
// low active-threshold ring. This should read as field disturbance, not UI.
const AOE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const AOE_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uActiveRatio;  // ACTIVE / APPROACH (e.g. 3/6 = 0.5)
  uniform float uState;        // 0=dormant, 0.5=approachable, 1=active
  uniform float uRevealStrength;
  uniform vec3 uEmerald;
  uniform vec3 uGold;

  void main() {
    vec2 center = vec2(0.5);
    float dist = distance(vUv, center) * 2.0; // 0 at center, 1 at edge
    if (dist > 1.0) discard;

    // Soft outer falloff — fade from approach edge inward
    float aoeBase = 1.0 - smoothstep(0.55, 1.0, dist);
    // Faint inner bloom near beacon center
    float innerBloom = (1.0 - smoothstep(0.0, 0.35, dist)) * 0.4;

    // Sharp active-threshold ring — brighter as state climbs
    float ringWidth = 0.018;
    float activeRing = smoothstep(uActiveRatio - ringWidth, uActiveRatio, dist)
                     - smoothstep(uActiveRatio, uActiveRatio + ringWidth, dist);

    // Subtle breath modulation (long slow cycle)
    float breath = 0.65 + 0.35 * (0.5 + 0.5 * sin(uTime * 0.33));

    // Reveal weighting: distant POIs are felt before they are named.
    float presence = mix(0.08, 0.72, uRevealStrength);

    float aoeAlpha = (aoeBase * 0.075 + innerBloom * 0.065) * presence * breath;
    float ringAlpha = activeRing * (0.08 + 0.18 * uState) * presence * breath;

    // Color: emerald base, shift toward gold on active
    vec3 color = mix(uEmerald, uGold, uState * 0.6);
    float alpha = clamp(aoeAlpha + ringAlpha, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`;

// AAA POI pass — beacons are grounded landmarks, not floating pickups.
// Grass bladeHeightMax is ~0.46m in the loka skin; anchor just above canopy.
const BEACON_ANCHOR_Y = LOKA_WORLD_SKIN.beacon.anchorY;
const BEACON_BREATH_AMPLITUDE = LOKA_WORLD_SKIN.beacon.breathAmplitude;
// TP3-025 — character collision push-back radius.
const COLLISION_RADIUS = 0.5;

interface BeaconProps {
  beacon: BeaconType;
  state: BeaconMarkerState;
  distance?: number;
  personId: string;
  onClick?: (beaconId: string) => void;
}

const APPROACH_DISTANCE = 6;

const LIGHT_INTENSITY: Record<BeaconMarkerState, number> = {
  dormant: 0.12,
  approachable: 0.9,
  active: 1.65,
};

// Shared scratch vectors reused across frames (per render but cheap enough).
const TMP_TARGET = new Vector3();

export function Beacon({ beacon, state, distance = Infinity, personId, onClick }: BeaconProps) {
  const groupRef = useRef<Group>(null);
  const meshGroupRef = useRef<Group>(null); // contains type-specific mesh
  const innerMeshRef = useRef<Group>(null); // breath-scale target (TP3-019)
  const shadowRef = useRef<Mesh>(null);
  const ringRef = useRef<Group>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const color = useMemo(() => COLORS[state], [state]);

  // TP3-003 — visited lookup. Contract: useVisitedStore() returns the full store.
  const visitedStore = useVisitedStore();
  const visited = visitedStore.isVisited(personId, beacon.id);
  const poiRevealState = useMemo(
    () => getPoiRevealState({ distance, beaconState: state, visited }),
    [distance, state, visited],
  );
  const poiRevealStrength = useMemo(
    () => getPoiRevealStrength(poiRevealState),
    [poiRevealState],
  );
  const poiHelperStrength = Math.max(0, Math.min(1, (poiRevealStrength - 0.08) / 0.92));

  // TP3-018 — hover-dwell tooltip.
  const [hovered, setHovered] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // TP3-020 — store live (interpolated) values in refs; targets come from `state`.
  const currentEmissive = useRef(EMISSIVE_INTENSITY[state]);
  const currentLightIntensity = useRef(
    LIGHT_INTENSITY[state],
  );
  const currentColor = useRef(color.clone());
  const currentScale = useRef(PROXIMITY_SCALE[state]);

  // AOE shader material — owned once per beacon, animated via uniforms.
  const aoeMaterial = useMemo(() => {
    const ACTIVE_DISTANCE_LOCAL = 3;
    return new THREE.ShaderMaterial({
      vertexShader: AOE_VERTEX_SHADER,
      fragmentShader: AOE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uActiveRatio: { value: ACTIVE_DISTANCE_LOCAL / APPROACH_DISTANCE },
        uState: { value: state === 'active' ? 1.0 : state === 'approachable' ? 0.5 : 0.0 },
        uRevealStrength: { value: poiRevealStrength },
        uEmerald: { value: new THREE.Color(LOKA_WORLD_SKIN.beacon.aoeInner) },
        uGold: { value: new THREE.Color(LOKA_WORLD_SKIN.beacon.aoeOuter) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // TP3-004 — time-in-active accumulator (seconds).
  const timeInActive = useRef(0);
  // TP3-004 — track whether we've already emitted the tonal "settled" pulse.
  const emittedSettledPulse = useRef(false);
  const prevStateRef = useRef<BeaconMarkerState>(state);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const group = groupRef.current;
    const meshGroup = meshGroupRef.current;
    const inner = innerMeshRef.current;
    const ring = ringRef.current;
    if (!group || !meshGroup) return;

    // AAA POI pass — breath-scale movement around a grounded anchor.
    const float = Math.sin(t * 0.82) * BEACON_BREATH_AMPLITUDE;
    group.position.y = BEACON_ANCHOR_Y + float;

    // TP3-013 — look-at character (only yaw — keep beacon upright).
    const characterRef = useGameStore.getState().characterRef;
    const character = characterRef?.current;
    if (character) {
      TMP_TARGET.copy(character.position);
      TMP_TARGET.y = group.position.y;
      meshGroup.lookAt(TMP_TARGET);
    }

    // TP3-004 — settled rotation when active >3s. Adds a gentle Y spin on top
    // of the lookAt (composed via the inner mesh group).
    if (state === 'active') {
      timeInActive.current += delta;
    } else {
      timeInActive.current = 0;
      emittedSettledPulse.current = false;
    }
    if (inner) {
      if (state === 'active' && timeInActive.current > 3) {
        inner.rotation.y += 0.3 * delta; // 0.3 rad/s gentle rotation
        if (!emittedSettledPulse.current) {
          emittedSettledPulse.current = true;
          // Single tonal pulse — best-effort, mute-aware. Kept inline to avoid
          // a new store wiring; BeaconDrone handles persistent audio.
          try {
            // Lightweight one-shot via shared AudioContext on window.
            const w = window as unknown as { __noesisBeaconPulse?: AudioContext };
            if (!w.__noesisBeaconPulse) {
              const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
              w.__noesisBeaconPulse = new AC();
            }
            const ctx = w.__noesisBeaconPulse;
            if (ctx) {
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.value = 660;
              const now = ctx.currentTime;
              g.gain.setValueAtTime(0, now);
              g.gain.linearRampToValueAtTime(0.04, now + 0.02);
              g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
              osc.connect(g).connect(ctx.destination);
              osc.start(now);
              osc.stop(now + 0.65);
            }
          } catch {
            // sound is non-essential
          }
        }
      } else {
        // TP3-019 — 4-7-8 breath cycle scale on inner mesh.
        // ~19s cycle: 4s inhale (grow), 7s hold (peak), 8s exhale (shrink).
        const cycle = 19;
        const phase = (t % cycle) / cycle;
        let scale: number;
        if (phase < 4 / 19) {
          // inhale 0..1
          const p = phase / (4 / 19);
          scale = 1 + 0.03 * p;
        } else if (phase < 11 / 19) {
          // hold at peak
          scale = 1.03;
        } else {
          // exhale back to 1
          const p = (phase - 11 / 19) / (8 / 19);
          scale = 1.03 - 0.03 * p;
        }
        inner.scale.setScalar(scale);
      }
    }

    if (ring) {
      ring.rotation.y = t * 0.08;
      ring.rotation.x = 0;
    }

    // TP3-020 — frame-rate-independent lerp toward state-driven targets.
    const alpha = 1 - Math.exp(-delta / LERP_TAU);

    // TP3-012 — proximity scale lerp on the outer beacon group.
    const targetScale = PROXIMITY_SCALE[state];
    currentScale.current += (targetScale - currentScale.current) * alpha;
    group.scale.setScalar(currentScale.current);

    // Emissive intensity ramp on every standard material in the type mesh.
    const targetEmissive = EMISSIVE_INTENSITY[state];
    currentEmissive.current += (targetEmissive - currentEmissive.current) * alpha;

    // PointLight intensity smoothing.
    const targetLight = LIGHT_INTENSITY[state] * (0.72 + poiRevealStrength * 0.28);
    currentLightIntensity.current += (targetLight - currentLightIntensity.current) * alpha;
    if (pointLightRef.current) {
      pointLightRef.current.intensity = currentLightIntensity.current;
    }

    // Color lerp (point light + emissive tint).
    currentColor.current.lerp(color, alpha);
    if (pointLightRef.current) {
      pointLightRef.current.color.copy(currentColor.current);
    }

    // Walk the mesh-group descendants and update emissive on standard materials.
    meshGroup.traverse((obj) => {
      const m = obj as Mesh;
      const mat = m.material as THREE.MeshStandardMaterial | undefined;
      if (mat && (mat as THREE.MeshStandardMaterial).isMaterial && 'emissive' in mat) {
        mat.emissive.copy(currentColor.current);
        mat.emissiveIntensity = currentEmissive.current;
      }
    });

    // Shader-AOE — drive uniforms each frame. State lerps smoothly toward
    // its target so transitions read as breathing, not snapping.
    const targetStateVal = state === 'active' ? 1.0 : state === 'approachable' ? 0.5 : 0.0;
    const u = aoeMaterial.uniforms;
    u.uTime.value = t;
    const curStateVal = u.uState.value as number;
    u.uState.value = curStateVal + (targetStateVal - curStateVal) * alpha;
    const curRevealVal = u.uRevealStrength.value as number;
    u.uRevealStrength.value = curRevealVal + (poiRevealStrength - curRevealVal) * alpha;

    // TP3-025 — soft collision: push the character out to COLLISION_RADIUS.
    if (character) {
      const dx = character.position.x - beacon.position.x;
      const dz = character.position.z - beacon.position.z;
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > 0.0001 && d < COLLISION_RADIUS) {
        const k = COLLISION_RADIUS / d;
        character.position.x = beacon.position.x + dx * k;
        character.position.z = beacon.position.z + dz * k;
      }
    }

    prevStateRef.current = state;
  });

  const ringColor = useMemo(() => getBeaconColor(beacon.id, beacon.order), [beacon.id, beacon.order]);
  const label = useMemo(() => {
    const order = beacon.order ? `${beacon.order}. ` : '';
    return `${order}${beacon.label}`;
  }, [beacon]);

  // Hover-dwell handling for tooltip (TP3-018).
  const onPointerOver = () => {
    setHovered(true);
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setTooltipVisible(true), 1000);
  };
  const onPointerOut = () => {
    setHovered(false);
    setTooltipVisible(false);
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  // TP3-023 — click handler. Stops event propagation so terrain clicks don't fire.
  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onClick?.(beacon.id);
  };

  return (
    <group position={[beacon.position.x, 0, beacon.position.z]}>
      {/* Shader-based local marker — field disturbance at the POI footprint,
          not a bright selector circle. */}
      <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[APPROACH_DISTANCE * 2, APPROACH_DISTANCE * 2]} />
        <primitive object={aoeMaterial} attach="material" />
      </mesh>

      {/* Grounded plinth: a dark landing point plus quiet cartographic rings.
          This keeps the Meshy artifact visually rooted in the grass/terrain. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <circleGeometry args={[0.74, 80]} />
        <meshBasicMaterial
          color={LOKA_WORLD_SKIN.beacon.footprintBase}
          transparent
          opacity={LOKA_WORLD_SKIN.beacon.footprintOpacity * poiHelperStrength}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.055, 0]}>
        <ringGeometry args={[0.82, 0.86, 96]} />
        <meshBasicMaterial
          color={LOKA_WORLD_SKIN.beacon.aoeOuter}
          transparent
          opacity={poiHelperStrength * (0.03 + poiRevealStrength * 0.12)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.48, 0.5, 80]} />
        <meshBasicMaterial
          color={LOKA_WORLD_SKIN.beacon.aoeInner}
          transparent
          opacity={poiHelperStrength * (0.02 + poiRevealStrength * 0.1)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* TP3-003 — Sacred-Gold ground ring marking visited beacons. */}
      {visited && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <torusGeometry args={[1.2, 0.025, 8, 64]} />
          <meshBasicMaterial
            color={VISITED_RING_COLOR}
            transparent
            opacity={poiHelperStrength * (0.08 + poiRevealStrength * 0.12)}
            depthWrite={false}
          />
        </mesh>
      )}

      <group ref={groupRef}>
        <pointLight
          ref={pointLightRef}
          color={color}
          intensity={LIGHT_INTENSITY[state]}
          distance={5.5}
          decay={2}
          position={[0, 0.16, 0]}
        />

        {/* Local accent ring: grounded near the plinth, not hovering around the artifact. */}
        <group ref={ringRef} position={[0, -0.44, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.0, 0.015, 8, 48]} />
            <meshBasicMaterial
              color={ringColor}
              transparent
              opacity={state === 'dormant' ? 0 : poiHelperStrength * (0.08 + poiRevealStrength * 0.12)}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Type-specific mesh group. lookAt + click target. */}
        <group
          ref={meshGroupRef}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
          onClick={handleClick}
        >
          <group ref={innerMeshRef}>
            {/* Fix H — Meshy-baked section artifact painted with BeaconMaterial.
                Sits inside the existing AOE shell + ring (untouched). The
                TypeShape placeholder is removed in favor of the brand-aligned
                sacred-geometry GLB per section. */}
            <BeaconArtifact
              beaconId={beacon.id}
              order={beacon.order}
              beaconLabel={beacon.label}
              beaconType={beacon.type}
              assetUrl={beacon.assetUrl}
              state={state}
            />
          </group>
        </group>

        {/* Fix D — Dev/debug overlay: show resolved section id + color hex
            above each beacon when Game.Dev → "Beacon labels" is toggled on.
            Helps verify the section→color mapping at a glance. */}
        {useGameStore((s) => s.showBeaconDebug) && (() => {
          const sectionId = resolveSectionId(beacon.id, beacon.order);
          const hex = getBeaconColorHex(beacon.id, beacon.order);
          return (
            <group position={[0, 2.4, 0]}>
              <Html center transform={false}>
                <div
                  className="font-mono uppercase text-[10px] tracking-[0.2em] border bg-noesis-void/85 backdrop-blur-sm px-2 py-1"
                  style={{
                    borderColor: hex,
                    color: hex,
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sectionId} · {hex}
                </div>
              </Html>
            </group>
          );
        })()}

        {/* Interaction label — visible only in active range.
            TP3-015: font-display (Panchang).
            AAA POI pass: close-range affordance, not a persistent nameplate.
            TP3-017: bg-noesis-void/60, backdrop-blur-sm, border-noesis-gold/20, px-3 py-1, no rounding.
            TP3-018: type chip + Sacred-Gold `i` glyph; long-dwell shows summary tooltip. */}
        {(() => {
          if (state !== 'active') return null;
          const proximityOpacity = Math.max(
            0,
            Math.min(1, (3.5 - distance) / 0.5),
          );
          if (proximityOpacity <= 0.001) return null;
          return (
            <group position={[0, 0.92, 0.1]}>
              <Html center transform={false}>
                <div
                  className="font-display bg-noesis-void/60 backdrop-blur-sm border border-noesis-gold/20 px-3 py-1"
                  style={{
                    fontSize: '0.75rem',
                    letterSpacing: '0.12em',
                    color: '#F0EDE3',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    textTransform: 'uppercase',
                    opacity: proximityOpacity,
                    transition: 'opacity 0.2s ease, border-color 0.2s ease, color 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>{label}</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-display, inherit)',
                      color: '#C5A017',
                      fontSize: '0.7rem',
                      fontStyle: 'italic',
                      fontWeight: 600,
                      opacity: hovered ? 1 : 0.65,
                      borderLeft: '1px solid rgba(197,160,23,0.35)',
                      paddingLeft: '0.4rem',
                    }}
                  >
                    i
                  </span>
                </div>
                {tooltipVisible && beacon.summary && (
                  <div
                    className="font-display bg-noesis-void/80 backdrop-blur-sm border border-noesis-gold/20 px-3 py-2 mt-1"
                    style={{
                      fontSize: '0.7rem',
                      letterSpacing: '0.06em',
                      color: '#F0EDE3',
                      maxWidth: '240px',
                      pointerEvents: 'none',
                      textTransform: 'none',
                      lineHeight: 1.4,
                    }}
                  >
                    {beacon.summary}
                  </div>
                )}
              </Html>
            </group>
          );
        })()}
      </group>
    </group>
  );
}


// ============================================================================
// Fix H — Dead-code removal.
//
// The TypeShape dispatcher + Audio/Video/Reading/Slides/Study/Default subcomponents
// that previously rendered placeholder-colored primitives per beacon type have
// been removed. They were replaced by the Meshy-baked sacred-geometry GLBs
// loaded via BeaconArtifact (src/components/beacon/BeaconArtifact.tsx). Git
// history preserves them if a per-type fallback is ever needed again.
// ============================================================================
