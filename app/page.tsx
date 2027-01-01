import Hero from '@/components/Hero'
import Education from '@/components/Education'
import Projects from '@/components/Projects'
import Research from '@/components/Research'
import Awards from '@/components/Awards'
import profileData from '@/data/profile.json'
import SnakeGate from '@/components/SnakeGate'

export default function Home() {
    return (
        <div className="relative pb-16">
            <SnakeGate />
            <div className="relative z-10">
                <Hero personalInfo={profileData.personalInfo} />
                <Education education={profileData.education} />
                <Projects projects={profileData.projects} />
                <Research research={profileData.research} />
                <Awards awards={profileData.awards} />
            </div>
        </div>
    )
}
