'use client'

import { useEffect, useRef, useState } from 'react'

interface PhotoCropTesterProps {
    src: string
    alt: string
    fallbackSrc: string
}

interface Crop {
    zoom: number
    x: number
    y: number
}

const STORAGE_KEY = 'photo-crop-test'
const MIN_ZOOM = 1
const MAX_ZOOM = 4

function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value))
}

export default function PhotoCropTester({ src, alt, fallbackSrc }: PhotoCropTesterProps) {
    const frameRef = useRef<HTMLDivElement>(null)
    const imageRef = useRef<HTMLImageElement>(null)
    const dragRef = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null)
    const [imageSrc, setImageSrc] = useState(src)
    const [natural, setNatural] = useState({ width: 0, height: 0 })
    const [frame, setFrame] = useState({ width: 0, height: 0 })
    const [crop, setCrop] = useState<Crop>({ zoom: 1, x: 0.5, y: 0.5 })
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        setImageSrc(src)
    }, [src])

    useEffect(() => {
        const image = imageRef.current
        if (image?.complete && image.naturalWidth) {
            setNatural({ width: image.naturalWidth, height: image.naturalHeight })
        }
    }, [imageSrc])

    useEffect(() => {
        const frameEl = frameRef.current
        if (!frameEl) return

        const update = () => {
            setFrame({ width: frameEl.clientWidth, height: frameEl.clientHeight })
        }
        update()
        const observer = new ResizeObserver(update)
        observer.observe(frameEl)

        const onWheelNative = (event: WheelEvent) => {
            event.preventDefault()
            const direction = event.deltaY > 0 ? -0.08 : 0.08
            setCrop((current) => ({
                ...current,
                zoom: clamp(current.zoom + direction, MIN_ZOOM, MAX_ZOOM),
            }))
        }
        frameEl.addEventListener('wheel', onWheelNative, { passive: false })

        return () => {
            observer.disconnect()
            frameEl.removeEventListener('wheel', onWheelNative)
        }
    }, [])

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            if (!saved) return
            const parsed = JSON.parse(saved) as Crop
            if (typeof parsed.zoom === 'number' && typeof parsed.x === 'number' && typeof parsed.y === 'number') {
                setCrop({
                    zoom: clamp(parsed.zoom, MIN_ZOOM, MAX_ZOOM),
                    x: clamp(parsed.x, 0, 1),
                    y: clamp(parsed.y, 0, 1),
                })
            }
        } catch {
            // Start from the centered crop if the saved test values cannot be read.
        }
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(crop))
        } catch {
            // The tester still works for this visit if storage is unavailable.
        }
    }, [crop])

    const cover = natural.width && frame.width
        ? Math.max(frame.width / natural.width, frame.height / natural.height)
        : 1
    const drawWidth = natural.width * cover * crop.zoom
    const drawHeight = natural.height * cover * crop.zoom

    const clampFocus = (x: number, y: number, width = drawWidth, height = drawHeight) => {
        const minX = width ? frame.width / (2 * width) : 0.5
        const minY = height ? frame.height / (2 * height) : 0.5
        return {
            x: clamp(x, minX, 1 - minX),
            y: clamp(y, minY, 1 - minY),
        }
    }

    const focus = clampFocus(crop.x, crop.y)
    const left = frame.width / 2 - focus.x * drawWidth
    const top = frame.height / 2 - focus.y * drawHeight

    const css = frame.width
        ? [
            'position: absolute;',
            `width: ${((drawWidth / frame.width) * 100).toFixed(1)}%;`,
            `height: ${((drawHeight / frame.height) * 100).toFixed(1)}%;`,
            `left: ${((left / frame.width) * 100).toFixed(1)}%;`,
            `top: ${((top / frame.height) * 100).toFixed(1)}%;`,
            'max-width: none;',
        ].join('\n')
        : ''

    const setZoom = (nextZoom: number) => {
        setCrop((current) => ({ ...current, zoom: clamp(nextZoom, MIN_ZOOM, MAX_ZOOM) }))
    }

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        try {
            event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
            // Dragging still works if the browser cannot capture this pointer.
        }
        dragRef.current = {
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: focus.x,
            y: focus.y,
        }
    }

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current
        if (!drag || !drawWidth || !drawHeight) return
        const nextX = drag.x - (event.clientX - drag.pointerX) / drawWidth
        const nextY = drag.y - (event.clientY - drag.pointerY) / drawHeight
        setCrop((current) => ({
            ...current,
            ...clampFocus(nextX, nextY),
        }))
    }

    const endDrag = () => {
        dragRef.current = null
    }

    const copyCss = async () => {
        try {
            await navigator.clipboard.writeText(css)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1500)
        } catch {
            setCopied(false)
        }
    }

    return (
        <div className="mt-4">
            <div
                ref={frameRef}
                aria-label="Photo crop"
                className="relative mx-auto aspect-[4/3.5] w-full max-w-sm cursor-grab overflow-hidden shadow-sm active:cursor-grabbing"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
            >
                <img
                    ref={imageRef}
                    src={imageSrc}
                    alt={alt}
                    draggable={false}
                    className="pointer-events-none absolute max-w-none select-none"
                    style={{
                        width: drawWidth || undefined,
                        height: drawHeight || undefined,
                        left,
                        top,
                    }}
                    onLoad={(event) => {
                        const image = event.currentTarget
                        setNatural({ width: image.naturalWidth, height: image.naturalHeight })
                    }}
                    onError={() => {
                        if (imageSrc !== fallbackSrc) setImageSrc(fallbackSrc)
                    }}
                />
            </div>

            <div className="mx-auto mt-3 max-w-sm text-sm text-gray-800">
                <label className="flex items-center gap-3">
                    <span>Zoom</span>
                    <input
                        type="range"
                        min={MIN_ZOOM}
                        max={MAX_ZOOM}
                        step={0.01}
                        value={crop.zoom}
                        onChange={(event) => setZoom(Number(event.target.value))}
                        className="w-full"
                    />
                    <span className="w-10 text-right">{crop.zoom.toFixed(2)}</span>
                </label>
                <p className="mt-2 text-gray-600">Drag the photo to move it. Scroll on the photo to zoom.</p>
                <pre className="mt-3 overflow-x-auto border border-gray-300 p-3 text-xs text-gray-800">{css}</pre>
                <div className="mt-2 flex gap-3">
                    <button type="button" className="underline underline-offset-2" onClick={copyCss}>
                        {copied ? 'Copied' : 'Copy CSS'}
                    </button>
                    <button
                        type="button"
                        className="underline underline-offset-2"
                        onClick={() => setCrop({ zoom: 1, x: 0.5, y: 0.5 })}
                    >
                        Reset
                    </button>
                </div>
            </div>
        </div>
    )
}
