import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin'

type Segment = {
  start: THREE.Vector3
  end: THREE.Vector3
}

function makeSegments(radius: number): Segment[] {
  const count = 18
  const segments: Segment[] = []

  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2
    const b = ((i + 5) / count) * Math.PI * 2
    const y = 18 + Math.sin(i * 1.7) * 5

    segments.push({
      start: new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius),
      end: new THREE.Vector3(
        Math.cos(b) * radius * 0.92,
        y + Math.cos(i) * 2,
        Math.sin(b) * radius * 0.92,
      ),
    })
  }

  return segments
}

function makeGeometry(segment: Segment): THREE.BufferGeometry {
  return new THREE.BufferGeometry().setFromPoints([segment.start, segment.end])
}

export function FieldCartography({ radius = 84 }: { radius?: number }) {
  const cartographyMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: LOKA_WORLD_SKIN.sky.cartography,
        transparent: true,
        opacity: LOKA_WORLD_SKIN.sky.cartographyOpacity,
        depthWrite: false,
      }),
    [],
  )

  const witnessAxisMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: LOKA_WORLD_SKIN.sky.northStar,
        transparent: true,
        opacity: LOKA_WORLD_SKIN.sky.witnessAxisOpacity,
        depthWrite: false,
      }),
    [],
  )

  const geometries = useMemo(() => makeSegments(radius).map(makeGeometry), [radius])
  const witnessAxisGeometry = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 10, 0),
        new THREE.Vector3(0, 58, 0),
      ]),
    [],
  )
  const cartographyLines = useMemo(
    () => geometries.map((geometry) => new THREE.Line(geometry, cartographyMaterial)),
    [geometries, cartographyMaterial],
  )
  const witnessAxisLine = useMemo(
    () => new THREE.Line(witnessAxisGeometry, witnessAxisMaterial),
    [witnessAxisGeometry, witnessAxisMaterial],
  )

  useEffect(
    () => () => {
      cartographyMaterial.dispose()
      witnessAxisMaterial.dispose()
    },
    [cartographyMaterial, witnessAxisMaterial],
  )

  useEffect(
    () => () => {
      geometries.forEach((geometry) => geometry.dispose())
    },
    [geometries],
  )

  useEffect(
    () => () => {
      witnessAxisGeometry.dispose()
    },
    [witnessAxisGeometry],
  )

  return (
    <group renderOrder={-5}>
      {cartographyLines.map((line, index) => (
        <primitive key={index} object={line} />
      ))}
      <primitive object={witnessAxisLine} />
    </group>
  )
}
