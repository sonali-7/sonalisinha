'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function PlayScene() {
    const mountRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const mount = mountRef.current
        if (!mount) return

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 100)
        camera.position.z = 4

        const renderer = new THREE.WebGLRenderer({ antialias: true })
        renderer.setSize(mount.clientWidth, mount.clientHeight)
        mount.appendChild(renderer.domElement)

        const geometry = new THREE.IcosahedronGeometry(1, 1)
        const material = new THREE.MeshNormalMaterial({ wireframe: true })
        const mesh = new THREE.Mesh(geometry, material)
        scene.add(mesh)

        let frame = 0
        const tick = () => {
            mesh.rotation.x += 0.004
            mesh.rotation.y += 0.006
            renderer.render(scene, camera)
            frame = requestAnimationFrame(tick)
        }
        tick()

        return () => {
            cancelAnimationFrame(frame)
            geometry.dispose()
            material.dispose()
            renderer.dispose()
            mount.removeChild(renderer.domElement)
        }
    }, [])

    return <div ref={mountRef} className="h-[70vh] w-full" />
}