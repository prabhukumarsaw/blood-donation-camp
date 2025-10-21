  import Header from "@/components/home/header"
import Hero from "@/components/home/hero"
import DonarImpact from "@/components/home/DonarImpact"
import HowItWorks from "@/components/home/HowItWorks"
import PageContainer from "@/components/layout/page-container"

export default function Home() {
  return (
    <div className="h-screen overflow-y-auto">
    
      <Hero />
      <DonarImpact />
      <HowItWorks />
      </div>
    
  )
}
