import Words from '@/components/Words'

interface Publication {
    title: string
    authors: string
    venue?: string
    year?: string
    link?: string
}

interface ResearchItem {
    id: string
    title: string
    description: string
    institution: string
    period: string
    publications?: Publication[]
    keywords?: string[]
}

interface ResearchProps {
    research: ResearchItem[]
}

function AuthorWords({ authors }: { authors: string }) {
    const parts = authors.split(/(<b>.*?<\/b>)/g).filter(Boolean)

    return (
        <>
            {parts.map((part, index) => {
                const bold = part.startsWith('<b>') && part.endsWith('</b>')
                const text = bold ? part.slice(3, -4) : part
                return bold ? (
                    <b key={index}><Words text={text} /></b>
                ) : (
                    <Words key={index} text={text} />
                )
            })}
        </>
    )
}

export default function Research({ research }: ResearchProps) {
    if (!research || research.length === 0) return null

    return (
        <section id="research" className="py-4">
            <div className="section-container">
                <h2 className="section-title"><Words text="Research" /></h2>
                <div className="space-y-5">
                    {research.map((item) => (
                        <article key={item.id}>
                            <div className="flex items-baseline justify-between gap-4">
                                <h3 className="entry-title"><Words text={item.title} /></h3>
                                <span className="entry-meta shrink-0"><Words text={item.period} /></span>
                            </div>
                            <p className="entry-meta"><Words text={item.institution} /></p>
                            <p className="entry-body"><Words text={item.description} /></p>
                            {item.keywords && item.keywords.length > 0 && (
                                <p className="entry-body">
                                    <span className="font-bold"><Words text="Skills." /></span>{' '}
                                    <Words text={item.keywords.join(', ')} />
                                </p>
                            )}
                            {item.publications && item.publications.length > 0 && (
                                <div className="mt-2 space-y-2">
                                    {item.publications.map((pub, index) => (
                                        <div key={index}>
                                            <p className="text-sm font-bold text-gray-900"><Words text="Poster" /></p>
                                            <p className="text-sm text-gray-800">
                                                {pub.link ? (
                                                    <a
                                                        href={pub.link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="underline underline-offset-2 hover:text-gray-600"
                                                    >
                                                        <Words text={pub.title} />
                                                    </a>
                                                ) : (
                                                    <Words text={pub.title} />
                                                )}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                <AuthorWords authors={pub.authors} />
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            </div>
        </section>
    )
}
