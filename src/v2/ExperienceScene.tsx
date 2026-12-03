import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Group } from 'three'

const SECTION_GAP = 7.5
const SECTION_COUNT = 6

function useStudioMetal() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#b7c5ce',
        metalness: 0.88,
        roughness: 0.24,
        clearcoat: 0.72,
        clearcoatRoughness: 0.2,
      }),
    [],
  )
}

function createStudioEnvironment() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the studio reflection map.')

  const ground = context.createLinearGradient(0, 0, 0, canvas.height)
  ground.addColorStop(0, '#182435')
  ground.addColorStop(0.52, '#091523')
  ground.addColorStop(1, '#020812')
  context.fillStyle = ground
  context.fillRect(0, 0, canvas.width, canvas.height)

  const panels = [
    { x: 74, y: 58, width: 110, height: 350, color: '#dce8f8' },
    { x: 284, y: 112, width: 54, height: 220, color: '#168bff' },
    { x: 482, y: 24, width: 52, height: 168, color: '#f2f5fa' },
    { x: 659, y: 104, width: 144, height: 268, color: '#168bff' },
    { x: 883, y: 52, width: 72, height: 370, color: '#c4d6eb' },
  ]

  panels.forEach(({ x, y, width, height, color }) => {
    context.save()
    context.shadowColor = color
    context.shadowBlur = 34
    context.fillStyle = color
    context.fillRect(x, y, width, height)
    context.restore()
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function StudioEnvironment() {
  const { scene } = useThree()
  const texture = useMemo(createStudioEnvironment, [])

  useEffect(() => {
    const previousEnvironment = scene.environment
    scene.environment = texture
    return () => {
      scene.environment = previousEnvironment
      texture.dispose()
    }
  }, [scene, texture])

  return null
}

function SparkleField({
  count,
  scale,
  size,
  speed,
  color,
  opacity,
}: {
  count: number
  scale: number
  size: number
  speed: number
  color: string
  opacity: number
}) {
  const points = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let index = 0; index < count * 3; index += 1) {
      positions[index] = Math.random() - 0.5
    }
    const nextGeometry = new THREE.BufferGeometry()
    nextGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return nextGeometry
  }, [count])
  const material = useMemo(
    () => new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false }),
    [color, opacity, size],
  )

  useFrame(({ clock }) => {
    if (points.current) points.current.rotation.y = clock.elapsedTime * speed
  })

  return <points ref={points} geometry={geometry} material={material} scale={scale} />
}

function HeroSculpture() {
  const { scene } = useLoader(GLTFLoader, '/models/portfolio-sculpture.glb')
  const sculpture = useMemo(() => scene.clone(true), [scene])
  const group = useRef<Group>(null)

  useFrame(({ clock }, delta) => {
    if (!group.current) return
    group.current.rotation.y += delta * 0.045
    group.current.rotation.x = Math.sin(clock.elapsedTime * 0.15) * 0.035
  })

  return (
    <group ref={group} position={[0.72, 0.16, 0]} scale={0.92}>
      <primitive object={sculpture} />
      <SparkleField count={90} scale={4.1} size={1.1} speed={0.16} color="#00bfff" opacity={0.35} />
    </group>
  )
}

function AboutContours() {
  const group = useRef<Group>(null)
  const lineMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#168bff', transparent: true, opacity: 0.32 }),
    [],
  )

  useFrame(({ clock }, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.025 + Math.sin(clock.elapsedTime * 0.12) * 0.0002
  })

  return (
    <group ref={group} position={[1.6, 0.05, -SECTION_GAP]} rotation={[0.4, 0, -0.18]}>
      {[0.74, 1, 1.28, 1.58, 1.92].map((radius) => (
        <mesh key={radius} material={lineMaterial} rotation={[0, 0, radius * 0.3]}>
          <torusGeometry args={[radius, 0.006, 6, 160]} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.26, 48, 48]} />
        <meshPhysicalMaterial color="#203a5c" metalness={0.5} roughness={0.28} emissive="#168bff" emissiveIntensity={0.12} />
      </mesh>
      <SparkleField count={45} scale={3.5} size={0.7} speed={0.1} color="#00bfff" opacity={0.2} />
    </group>
  )
}

const skillKeyNames: Record<string, string> = {
  Python: 'KeyTop_Python',
  RAG: 'KeyTop_RAG',
  'Gaussian HMM': 'KeyTop_Gaussian_HMM',
  React: 'KeyTop_React',
  Vite: 'KeyTop_Vite',
  'Node.js': 'KeyTop_Nodejs',
  Express: 'KeyTop_Express',
  PostgreSQL: 'KeyTop_PostgreSQL',
  'DevOps coursework': 'KeyTop_DevOps_coursework',
}

function SkillInstrument({
  selectedSkill,
  onSelect,
}: {
  selectedSkill: string
  onSelect: (label: string) => void
}) {
  const { scene } = useLoader(GLTFLoader, '/models/skill-instrument.glb')
  const instrument = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.material = Array.isArray(object.material)
          ? object.material.map((material) => material.clone())
          : object.material.clone()
      }
    })
    return clone
  }, [scene])
  const group = useRef<Group>(null)

  useEffect(() => {
    const selectedKey = skillKeyNames[selectedSkill]
    instrument.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const selected = object.name === selectedKey
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.emissive.set(selected ? '#168bff' : '#000000')
          material.emissiveIntensity = selected ? 0.32 : 0
        }
      })
    })
  }, [instrument, selectedSkill])

  useFrame(({ clock }, delta) => {
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, Math.sin(clock.elapsedTime * 0.14) * 0.1, 1.6, delta)
      group.current.position.y = -1 + Math.sin(clock.elapsedTime * 0.42) * 0.025
    }
  })

  return (
    <group
      ref={group}
      position={[0.35, -1, -SECTION_GAP * 2]}
      rotation={[-0.06, 0.08, -0.04]}
      scale={0.82}
      onClick={(event) => {
        event.stopPropagation()
        const key = event.object.name
        const skill = Object.keys(skillKeyNames).find((name) => skillKeyNames[name] === key)
        if (skill) onSelect(skill)
      }}
    >
      <primitive object={instrument} />
      <SparkleField count={34} scale={3.4} size={0.55} speed={0.1} color="#00bfff" opacity={0.18} />
    </group>
  )
}

function ProjectArtifact() {
  const group = useRef<Group>(null)
  const metal = useStudioMetal()

  useFrame(({ clock }, delta) => {
    if (!group.current) return
    group.current.rotation.y += delta * 0.03
    group.current.rotation.z = Math.sin(clock.elapsedTime * 0.16) * 0.025
  })

  return (
    <group ref={group} position={[1.4, 0, -SECTION_GAP * 3]} rotation={[0.24, 0.2, -0.18]}>
      {[1.72, 1.38, 1.04].map((radius, index) => (
        <mesh key={radius} material={metal} rotation={[index * 0.58, index * 0.32, index * -0.42]}>
          <torusGeometry args={[radius, index === 0 ? 0.032 : 0.018, 10, 144]} />
        </mesh>
      ))}
      <mesh rotation={[0.6, 0.25, 0.2]}>
        <icosahedronGeometry args={[0.45, 2]} />
        <meshPhysicalMaterial color="#0b1930" metalness={0.52} roughness={0.24} emissive="#168bff" emissiveIntensity={0.12} />
      </mesh>
      <SparkleField count={70} scale={4.2} size={0.75} speed={0.12} color="#168bff" opacity={0.26} />
    </group>
  )
}

function JourneyPath() {
  const group = useRef<Group>(null)
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#168bff', transparent: true, opacity: 0.58 }),
    [],
  )
  const path = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, -1.8, 0),
      new THREE.Vector3(0.7, -0.8, 0.1),
      new THREE.Vector3(1.2, 0.1, -0.2),
      new THREE.Vector3(0.5, 0.85, 0.2),
      new THREE.Vector3(1.4, 1.75, 0),
    ])
    return new THREE.TubeGeometry(curve, 100, 0.014, 8, false)
  }, [])

  useFrame(({ clock }, delta) => {
    if (group.current) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.12) * 0.06
  })

  return (
    <group ref={group} position={[1.2, 0.05, -SECTION_GAP * 4]}>
      <mesh geometry={path} material={material} />
      {[-1.8, 0.1, 1.75].map((y, index) => (
        <mesh key={y} position={[index === 1 ? 1.2 : index === 0 ? -0.2 : 1.4, y, 0]}>
          <sphereGeometry args={[index === 1 ? 0.095 : 0.065, 24, 24]} />
          <meshStandardMaterial color={index === 1 ? '#00bfff' : '#aab8cc'} emissive="#168bff" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function ContactSculpture() {
  const group = useRef<Group>(null)
  const sculpture = useMemo(() => {
    const points: THREE.Vector3[] = []
    for (let index = 0; index <= 144; index += 1) {
      const angle = (index / 144) * Math.PI * 2
      const radius = 0.62 + Math.cos(angle * 3) * 0.14
      points.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * 1.15 + Math.cos(angle * 2) * 0.1,
        Math.sin(angle) * radius * 0.56,
      ))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true, 'centripetal'), 260, 0.055, 14, true)
  }, [])
  const metal = useStudioMetal()

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, clock.elapsedTime * 0.05 + pointer.x * 0.08, 2.5, delta)
    group.current.position.y = Math.sin(clock.elapsedTime * 0.42) * 0.045
  })

  return (
    <group ref={group} position={[1.05, -0.1, -SECTION_GAP * 5]} rotation={[0.08, -0.34, -0.08]} scale={1.18}>
      <mesh geometry={sculpture} material={metal} />
      <mesh rotation={[0.4, 0.2, 0.3]}>
        <torusGeometry args={[0.68, 0.018, 10, 128]} />
        <meshBasicMaterial color="#168bff" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, -1.32, 0]}>
        <cylinderGeometry args={[0.52, 0.68, 0.12, 72]} />
        <meshPhysicalMaterial color="#203a5c" metalness={0.82} roughness={0.28} />
      </mesh>
      <SparkleField count={60} scale={3.5} size={0.8} speed={0.12} color="#00bfff" opacity={0.3} />
      <pointLight position={[0, 1.8, 2]} intensity={3} color="#00bfff" distance={5} />
    </group>
  )
}

function CameraTravel() {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const pointer = useRef(new THREE.Vector2())

  useEffect(() => {
    const updatePointer = (event: PointerEvent) => {
      pointer.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - (event.clientY / window.innerHeight) * 2,
      )
    }
    window.addEventListener('pointermove', updatePointer, { passive: true })
    return () => window.removeEventListener('pointermove', updatePointer)
  }, [])

  useFrame((_, delta) => {
    if (typeof window === 'undefined') return
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const progress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
    const stop = progress * (SECTION_COUNT - 1)
    const transition = stop >= SECTION_COUNT - 1 ? 0 : Math.sin((stop % 1) * Math.PI)
    const direction = Math.floor(stop) % 2 === 0 ? 1 : -1
    const lateral = transition * direction
    const skillFocus = Math.max(0, 1 - Math.abs(stop - 2))
    target.current.set(
      pointer.current.x * 0.24 + lateral * 2.8,
      0.28 + pointer.current.y * 0.16 + transition * 0.24 + skillFocus * 3.72,
      5.8 - stop * SECTION_GAP,
    )
    look.current.set(
      pointer.current.x * 0.12 + lateral * 0.65,
      -pointer.current.y * 0.08 - skillFocus * 0.4,
      target.current.z - 5.3,
    )
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    camera.position.lerp(target.current, reduced ? 1 : 1 - Math.exp(-delta * 2.8))
    camera.lookAt(look.current)
  })

  return null
}

function Stage({
  selectedSkill,
  onSkillSelect,
}: {
  selectedSkill: string
  onSkillSelect: (label: string) => void
}) {
  return (
    <>
      <color attach="background" args={['#050d1b']} />
      <fog attach="fog" args={['#050d1b', 14, 46]} />
      <ambientLight intensity={0.42} color="#b7c7d7" />
      <directionalLight position={[3.5, 4.5, 5]} intensity={2.3} color="#f2f5fa" />
      <directionalLight position={[-4, 2.5, -4]} intensity={1.25} color="#168bff" />
      <pointLight position={[0, 2.4, 0.2]} intensity={1.5} color="#00bfff" distance={8} />
      <pointLight position={[-2.8, -1.2, -10]} intensity={1.2} color="#168bff" distance={7} />
      <StudioEnvironment />
      <CameraTravel />
      <Suspense fallback={null}>
        <HeroSculpture />
      </Suspense>
      <AboutContours />
      <Suspense fallback={null}>
        <SkillInstrument selectedSkill={selectedSkill} onSelect={onSkillSelect} />
      </Suspense>
      <ContactSculpture />
      <ProjectArtifact />
      <JourneyPath />
    </>
  )
}

export function ExperienceScene({
  onSkillSelect,
  selectedSkill,
}: {
  onSkillSelect: (label: string) => void
  selectedSkill: string
}) {
  return (
    <Canvas
      className="experience-canvas"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.28, 5.8], fov: 40, near: 0.1, far: 70 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      fallback={<div className="canvas-fallback" role="status">3D presentation is unavailable in this browser.</div>}
    >
      <Stage onSkillSelect={onSkillSelect} selectedSkill={selectedSkill} />
    </Canvas>
  )
}

