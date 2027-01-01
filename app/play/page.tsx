'use client'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

const LENGTH = 20
const CHARS = ['.', '.', '.', '-', '-', 'o', 'o', 'o', 'o', '@', '@', '@', 'o', 'o', 'o', 'o', '-', '-', '.', '.', '·']
const CHAR_WIDTHS: Record<string, number> = {
    '@': 1,
    'o': 1,
    '.': 0,
    '·': 0,
    '-': 1,
}

export default function PlayScene() {
    const preRef = useRef<HTMLPreElement>(null)

    useEffect(() => {
        const pre = preRef.current
        if (!pre) return

        const probe = document.createElement('span')
        probe.textContent = 'M'
        pre.appendChild(probe)
        const charWidth = probe.getBoundingClientRect().width
        const charHeight = probe.getBoundingClientRect().height
        probe.remove()
        pre.style.lineHeight = `${charHeight}px`

        const mouse = { x: 0, y: 0 }
        const snake = Array.from({ length: LENGTH }, () => ({ x: 0, y: 0 }))

        let burst = 0
        const onPointerDown = () => {
            burst = 2000
        }
        window.addEventListener('pointerdown', onPointerDown)

        const onMove = (event: MouseEvent) => {
            mouse.x = event.clientX
            mouse.y = event.clientY
        }
        window.addEventListener('mousemove', onMove)

        let frame = 0
        const tick = () => {
            const cols = Math.floor(window.innerWidth / charWidth)
            const rows = Math.floor(window.innerHeight / charHeight)
            const grid = Array.from({ length: rows }, () => Array(cols).fill(' '))

            snake[0].x += (mouse.x - snake[0].x) * 0.18
            snake[0].y += (mouse.y - snake[0].y) * 0.18

            for (let i = 1; i < snake.length; i++) {
                snake[i].x += (snake[i - 1].x - snake[i].x) * 0.35
                snake[i].y += (snake[i - 1].y - snake[i].y) * 0.35
            }

            for (let i = snake.length - 1; i >= 0; i--) {
                const col = Math.floor(snake[i].x / charWidth)
                const row = Math.floor(snake[i].y / charHeight)
                if (row >= 0 && row < rows && col >= 0 && col < cols) {
                    grid[row][col] = CHARS[Math.min(i, CHARS.length - 1)]
                }

                const char = CHARS[Math.min(i, CHARS.length - 1)]

                if (burst > 0) burst -= 1
                const segmentWidth = (CHAR_WIDTHS[char] ?? 0) + (burst > 0 ? 2 : 0)

                for (let dy = -segmentWidth; dy <= segmentWidth; dy++) {
                    for (let dx = -segmentWidth; dx <= segmentWidth; dx++) {
                        if (dx * dx + dy * dy > segmentWidth * segmentWidth) continue
                        const r = row + dy
                        const c = col + dx
                        if (r >= 0 && r < rows && c >= 0 && c < cols) {
                            grid[r][c] = char
                        }
                    }
                }
            }

            pre.textContent = grid.map((row) => row.join('')).join('\n')
            frame = requestAnimationFrame(tick)
        }
        tick()

        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('pointerdown', onPointerDown)
        }
    }, [])

    return (
        <>
            <pre
                ref={preRef}
                className="fixed inset-0 overflow-hidden font-mono text-sm text-gray-900"
            />
            <Link
                href="/?snake=1"
                className="fixed bottom-4 left-1/2 z-10 -translate-x-1/2 text-xs text-gray-600 underline underline-offset-2"
            >
                more
            </Link>
        </>
    )
}