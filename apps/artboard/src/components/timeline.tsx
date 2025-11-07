import React, { useMemo } from "react";
import { cn } from "@reactive-resume/utils";
import type { Project } from "@reactive-resume/schema";

interface TimelineProps {
  projects: Project[];
}

export const Timeline: React.FC<TimelineProps> = ({ projects }) => {
  // Filter projects with valid date information
  const validProjects = useMemo(() => {
    return projects.filter(
      (project) =>
        project.visible &&
        project.date?.start &&
        !isNaN(new Date(project.date.start).getTime())
    );
  }, [projects]);

  if (validProjects.length === 0) return null;

  // Calculate timeline range
  const dates = useMemo(() => {
    return validProjects.flatMap((project) => [
      project.date?.start ? new Date(project.date.start) : null,
      project.date?.end ? new Date(project.date.end) : new Date(),
    ]).filter((date): date is Date => date !== null);
  }, [validProjects]);

  const minDate = useMemo(() => new Date(Math.min(...dates.map((date) => date.getTime()))), [dates]);
  const maxDate = useMemo(() => new Date(Math.max(...dates.map((date) => date.getTime()))), [dates]);
  const totalDuration = maxDate.getTime() - minDate.getTime();

  // Calculate project positions and widths
  const timelineProjects = useMemo(() => {
    return validProjects.map((project) => {
      const startDate = new Date(project.date!.start!);
      const endDate = project.date?.end ? new Date(project.date.end) : new Date();
      const start = ((startDate.getTime() - minDate.getTime()) / totalDuration) * 100;
      const width = ((endDate.getTime() - startDate.getTime()) / totalDuration) * 100;

      return { ...project, start, width };
    });
  }, [validProjects, minDate, totalDuration]);

  return (
    <div className="relative w-full py-4">
      {/* Timeline line */}
      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-primary" />

      {/* Timeline projects */}
      <div className="relative space-y-4">
        {timelineProjects.map((project) => (
          <div key={project.id} className="relative">
            {/* Project dot */}
            <div
              className="absolute top-1/2 left-[calc(var(--start)*1%)] transform -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-primary"
              style={{ "--start": project.start }}
            />

            {/* Project bar */}
            <div
              className="absolute top-1/2 left-[calc(var(--start)*1%)] h-0.5 bg-primary"
              style={{ "--start": project.start, width: `${project.width}%` }}
            />

            {/* Project label */}
            <div
              className="absolute top-1/2 left-[calc(var(--start)*1%)] transform -translate-y-1/2 whitespace-nowrap"
              style={{ "--start": project.start }}
            >
              <div className="ml-4 text-sm font-medium">{project.name}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};