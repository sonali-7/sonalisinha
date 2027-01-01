'use client'

import { useState, useEffect } from 'react'
import { withBasePath } from '@/utils/path'
import Words from '@/components/Words'

interface PersonalInfo {
    name: string
    title: string
    email: string
    location: string
    bio: string
    photo?: string
    socialLinks: {
        github?: string
        linkedin?: string
        substack?: string
    }
}

interface HeroProps {
    personalInfo: PersonalInfo
}

export default function Hero({ personalInfo }: HeroProps) {
    const [photoSrc, setPhotoSrc] = useState(personalInfo.photo || '')
    const [dark, setDark] = useState(false)

    useEffect(() => {
        if (personalInfo.photo) {
            setPhotoSrc(withBasePath(personalInfo.photo))
        }
    }, [personalInfo.photo])

    useEffect(() => {
        setDark(document.documentElement.classList.contains('dark'))
    }, [])

    const toggleDark = () => {
        const next = !document.documentElement.classList.contains('dark')
        document.documentElement.classList.toggle('dark', next)
        try {
            localStorage.setItem('theme', next ? 'dark' : 'light')
        } catch {
            // Ignore storage failures; the class still applies for this visit.
        }
        setDark(next)
    }

    const links = [
        personalInfo.socialLinks.github && { href: personalInfo.socialLinks.github, label: 'GitHub' },
        personalInfo.socialLinks.linkedin && { href: personalInfo.socialLinks.linkedin, label: 'LinkedIn' },
        personalInfo.socialLinks.substack && { href: personalInfo.socialLinks.substack, label: 'Substack' },
    ].filter(Boolean) as { href: string; label: string }[]

    return (
        <header id="home" className="pt-20 pb-1">
            <div className="section-container">
                <div className="flex items-start justify-between gap-6">
                    <div className="flex flex-col self-stretch">
                        <div>
                            <h1 className="text-2xl sm:text-2xl font-bold text-gray-900">
                                <Words text={personalInfo.name} />
                            </h1>
                            <p className="mt-1 text-base font-bold text-gray-900">
                                <Words text={personalInfo.title} />
                            </p>
                            <p className="mt-4 max-w-2xl text-sm text-gray-800">
                                <Words text={personalInfo.bio} />
                                <button
                                    type="button"
                                    className="bio-sun"
                                    onClick={toggleDark}
                                    aria-pressed={dark}
                                    aria-label={dark ? 'Turn off dark mode' : 'Turn on dark mode'}
                                >
                                    <span className="bg-white px-0.5">☀︎</span>
                                </button>
                            </p>
                            <p className="mt-3 text-sm text-gray-700">
                                <a href={`mailto:${personalInfo.email}`} className="hover:underline">
                                    <Words text={personalInfo.email} />
                                </a>
                                <span className="mx-2 text-gray-400">·</span>
                                <Words text={personalInfo.location} />
                            </p>
                        </div>
                        {links.length > 0 && (
                            <p className="mt-auto text-sm leading-relaxed">
                                {links.map((link, index) => (
                                    <span key={link.label}>
                                        {index > 0 && <span className="mx-2 text-gray-400">·</span>}
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-gray-900 underline underline-offset-2 hover:text-gray-600"
                                        >
                                            <Words text={link.label} />
                                        </a>
                                    </span>
                                ))}
                            </p>
                        )}
                    </div>
                    <div className="hidden sm:block w-40 md:w-48 aspect-[4/3.5] overflow-hidden flex-shrink-0 shadow-sm">
                        {personalInfo.photo && (
                            <img
                                src={photoSrc}
                                alt={personalInfo.name}
                                className="h-[120%] w-[100%] max-w-none object-cover scale-150 object-bottom"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement
                                    if (target.src.includes('/sonalisinha/')) {
                                        target.src = personalInfo.photo || ''
                                    }
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </header >
    )
}
