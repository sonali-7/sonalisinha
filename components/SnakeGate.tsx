'use client'

import { useEffect, useState } from 'react'
import SnakeBackground from '@/components/SnakeBackground'

export default function SnakeGate() {
    const [showSnake, setShowSnake] = useState(false)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        setShowSnake(params.get('snake') === '1')
    }, [])

    if (!showSnake) return null
    return <SnakeBackground />
}