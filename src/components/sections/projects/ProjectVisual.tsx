import Image from "next/image";
import type { Project } from "@/data/projects";
import { PlanDrawing } from "./PlanDrawing";

/**
 * Large project visual. Uses the concept render where one exists; otherwise a plan drawing
 * with the material palette — an honest "work in development" presentation, no stock imagery.
 */
export function ProjectVisual({ project, sizes, priority }: { project: Project; sizes: string; priority?: boolean }) {
  if (project.image) {
    return (
      <Image
        src={project.image.src}
        alt={project.image.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover brightness-110 transition-transform [transition-duration:1400ms] ease-scene-cut group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
      />
    );
  }

  return (
    <div className="absolute inset-0 bg-[#141210]">
      <div className="absolute inset-0 bg-gradient-to-br from-smoked-walnut/25 via-transparent to-obsidian/60" />
      <div className="absolute inset-[8%] bottom-[22%]">
        <PlanDrawing plan={project.plan} />
      </div>
      {/* Material palette strip */}
      <div className="absolute inset-x-[8%] bottom-[7%] flex items-end gap-3">
        {project.palette.map((s) => (
          <div key={s.name} className="min-w-0 flex-1">
            <div className="h-6 border border-travertine/10 sm:h-8" style={{ background: s.color }} />
            <p className="meta mt-2 hidden truncate text-[10px] tracking-[1.6px] sm:block">{s.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
