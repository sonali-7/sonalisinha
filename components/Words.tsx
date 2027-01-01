export default function Words({ text }: { text: string }) {
    const sentences = text
        .trim()
        .split(/(?<=[a-z0-9][.!?])\s+(?=[A-Z])/)
        .filter(Boolean)

    if (sentences.length <= 1) {
        return <span className="bg-white px-0.5">{text.trim()}</span>
    }

    return (
        <>
            {sentences.map((sentence, index) => (
                <span key={index} className="block w-fit bg-white px-0.5">
                    {sentence}
                </span>
            ))}
        </>
    )
}
