import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Group } from 'three'

export type AssetSceneProps = {
  kind: 'keyboard' | 'sculpture'
  onKeySelect?: (label: string) => void
  className?: string
}

function KeyboardModel({ onKeySelect }: { onKeySelect?: (label: string) => void }) {
  const { scene } = useGLTF('/models/keyboard.glb')
  const clone = useMemo(() => scene.clone(true), [scene])
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState('')

  useEffect(() => {
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
  }, [clone])

  useFrame((_, delta) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, hovered ? 0.18 : -0.38, 4, delta)
    clone.traverse((child) => {
      if (!child.name.startsWith('Key_')) return
      const active = hovered === child.name.replace('Key_', '')
      const target = active ? 0.018 : 0
      child.position.y = THREE.MathUtils.damp(child.position.y, child.userData.baseY + target, 12, delta)
    })
  })

  useEffect(() => {
    clone.traverse((child) => {
      if (child.name.startsWith('Key_')) child.userData.baseY = child.position.y
    })
  }, [clone])

  return (
    <group
      ref={group}
      rotation={[-0.32, -0.38, 0]}
      position={[0, -0.12, 0]}
      scale={2.5}
      onPointerMove={(event) => {
        event.stopPropagation()
        const name = event.object.name
        setHovered(name.startsWith('Key_') ? name.replace('Key_', '') : '')
      }}
      onPointerOut={() => setHovered('')}
      onClick={(event) => {
        event.stopPropagation()
        const name = event.object.name
        if (name.startsWith('Key_')) onKeySelect?.(name.replace('Key_', ''))
      }}
    >
      <primitive object={clone} />
    </group>
  )
}

function SculptureModel() {
  const { scene } = useGLTF('/models/contact-sculpture.glb')
  const clone = useMemo(() => scene.clone(true), [scene])
  const group = useRef<Group>(null)
  const { pointer } = useThree()

  useEffect(() => {
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
  }, [clone])

  useFrame((state, delta) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, state.clock.elapsedTime * 0.08 + pointer.x * 0.12, 2, delta)
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.025
  })

  return (
    <group ref={group} position={[0, -0.24, 0]} rotation={[0.12, -0.42, -0.08]} scale={1.75}>
      <primitive object={clone} />
    </group>
  )
}

function SceneFallback() {
  return <Html center><span className="canvas-fallback">Loading 3D asset</span></Html>
}

export function AssetScene({ kind, onKeySelect, className }: AssetSceneProps) {
  return (
    <div className={className}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: kind === 'keyboard' ? [0.55, 0.48, 0.75] : [0.58, 0.5, 1.2], fov: 32 }}
        gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.72} />
        <directionalLight position={[3, 5, 4]} intensity={2.8} color="#eef4d8" />
        <directionalLight position={[-4, 2, 3]} intensity={1.1} color="#9dc4bc" />
        <pointLight position={[0, -1, 2]} intensity={1.2} color="#d1e78a" />
        <Suspense fallback={<SceneFallback />}>
          {kind === 'keyboard'
            ? <KeyboardModel onKeySelect={onKeySelect} />
            : <SculptureModel />}
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/keyboard.glb')
useGLTF.preload('/models/contact-sculpture.glb')
