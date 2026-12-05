import type { Metadata } from "next";
import { ProjectArchitecture } from "@/components/about/project-architecture";
import { ProjectDevelopment } from "@/components/about/project-development";
import { ExploreProduct, ProductCapabilities, ProductStory, ProjectHero } from "@/components/about/project-story";

export const metadata: Metadata = {
  title: "About Project",
  description: "The LeadRadar AI product case study, workflow architecture, and roadmap for B2B lead intelligence and prospect management.",
};

export default function AboutPage() {
  return (
    <div className="space-y-8 sm:space-y-10">
      <ProjectHero />
      <ProductStory />
      <ProductCapabilities />
      <ProjectArchitecture />
      <ProjectDevelopment />
      <ExploreProduct />
    </div>
  );
}
