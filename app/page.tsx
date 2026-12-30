import type { CSSProperties, ReactNode } from "react";
import CopyEmail from "@/components/CopyEmail";
import Nav from "@/components/Nav";
import SceneLoader from "@/components/SceneLoader";
import {
  about,
  caseStudy,
  education,
  experience,
  profile,
  projects,
  skills,
} from "@/data/content";

// Structured data for Google
function PersonSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://ujjwalpokharel.com.np/#person",
    name: profile.name,
    url: "https://ujjwalpokharel.com.np",
    jobTitle: profile.title,
    description:
      "Ujjwal Pokharel is a Software Engineer with 4+ years of experience building scalable full-stack applications using React, Next.js, TypeScript, NestJS and PostgreSQL.",
    sameAs: [profile.linkedin, profile.github],
    knowsAbout: [
      "Software Engineering",
      "Full Stack Development",
      "Frontend Development",
      "Backend Development",
      "React",
      "Next.js",
      "NestJS",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Sequelize",
      "Artificial Intelligence",
      "Intelligent Systems Engineering",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/** The space the 3D model occupies. Shows a still image without WebGL. */
function Stage({
  still,
  className = "",
}: {
  still: string;
  className?: string;
}) {
  return (
    <div
      data-stage
      aria-hidden
      className={`stage ${className}`}
      style={{ "--still": `url(/stills/${still}.webp)` } as CSSProperties}
    />
  );
}

/** Text on one side, a pinned model on the other. The model is on top on phones. */
function Scene({
  still,
  side,
  children,
}: {
  still: string;
  side: "left" | "right";
  children: ReactNode;
}) {
  return (
    <div data-scene className="wrap lg:grid lg:grid-cols-12 lg:gap-x-8">
      <div
        className={`sticky top-14 z-10 -mx-5 bg-ground lg:static lg:mx-0 lg:bg-transparent ${
          side === "right"
            ? "lg:order-2 lg:col-span-7 lg:col-start-6"
            : "lg:col-span-7"
        }`}
      >
        <Stage
          still={still}
          className="h-[36svh] lg:sticky lg:top-[12vh] lg:h-[80vh]"
        />
      </div>
      <div
        className={
          side === "right"
            ? "lg:order-1 lg:col-span-5 lg:row-start-1"
            : "lg:col-span-5"
        }
      >
        {children}
      </div>
    </div>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <p className="mt-6 text-base text-muted">
      <span className="sr-only">Built with </span>
      {items.join(", ")}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <PersonSchema />
      <a
        href="#work"
        className="button fixed left-4 top-2 z-50 -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <Nav />
      <SceneLoader />

      <main>
        <section
          id="top"
          data-scene
          data-shape="wave"
          className="flex min-h-[100svh] flex-col pt-24 lg:pt-28"
        >
          <div className="wrap w-full">
            <h1 className="display text-[clamp(2.9rem,8.7vw,10.5rem)] leading-[0.92]">
              {profile.name}
            </h1>
            <div className="mt-6 lg:mt-8 lg:grid lg:grid-cols-12 lg:gap-x-8">
              <p className="text-2xl font-semibold lg:col-span-4 lg:text-3xl">
                {profile.title}
              </p>
              <div className="mt-4 lg:col-span-6 lg:col-start-6 lg:mt-0">
                <p className="max-w-[34rem] text-lg text-muted lg:text-xl">
                  {profile.pitch}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                  <a
                    href={profile.emailLink}
                    target="_blank"
                    rel="noreferrer"
                    className="button"
                  >
                    Email me
                  </a>
                  <a href="#work" className="link">
                    View work
                  </a>
                </div>
              </div>
            </div>
          </div>
          <Stage still="wave" className="mt-6 min-h-[34svh] flex-1 lg:-mt-28" />
        </section>

        <section
          id="work"
          aria-labelledby="work-title"
          className="pt-24 lg:pt-40"
        >
          <div className="wrap">
            <h2
              id="work-title"
              className="display section-title relative z-[25]"
            >
              Selected work
            </h2>
          </div>

          <article className="mt-10 lg:mt-0">
            <Scene still="document" side="right">
              <div
                data-shape={caseStudy.steps[0].shape}
                className="pb-6 pt-8 lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:pb-0"
              >
                <h3 className="display text-[clamp(2.1rem,4.2vw,4rem)] leading-none">
                  {caseStudy.title}
                </h3>
                <p className="mt-4 text-xl font-semibold">{caseStudy.role}</p>
                <p className="prose-text mt-4">{caseStudy.body}</p>
                <Stack items={caseStudy.stack} />
              </div>
              <ol>
                {caseStudy.steps.map((step, i) => (
                  <li key={step.title} data-shape={step.shape} className="step">
                    <h4 className="display text-3xl lg:text-4xl">
                      <span className="text-signal-deep">{i + 1}</span>{" "}
                      {step.title}
                    </h4>
                    <p className="prose-text mt-4">{step.body}</p>
                  </li>
                ))}
              </ol>
            </Scene>
          </article>

          <div className="mt-24 lg:mt-40">
            <Scene still="kernel" side="left">
              {projects.map((project) => (
                <article
                  key={project.title}
                  data-shape={project.shape}
                  className="step"
                >
                  <h3 className="display text-3xl lg:text-[2.6rem] lg:leading-[1.05]">
                    {project.title}
                  </h3>
                  <p className="prose-text mt-5">{project.body}</p>
                  <Stack items={project.stack} />
                </article>
              ))}
            </Scene>
          </div>
        </section>

        <section
          id="experience"
          aria-labelledby="experience-title"
          className="pt-24 lg:pt-40"
        >
          <div className="wrap">
            <h2
              id="experience-title"
              className="display section-title relative z-[25]"
            >
              Experience
            </h2>
          </div>
          <div className="mt-10 lg:mt-0">
            <Scene still="stack" side="right">
              {experience.map((job) => (
                <article
                  key={job.company}
                  data-shape={job.shape}
                  className="step"
                >
                  <h3 className="display text-3xl lg:text-[2.6rem] lg:leading-[1.05]">
                    {job.company}
                  </h3>
                  <p className="mt-4 text-xl font-semibold">{job.title}</p>
                  <p className="mt-1 text-base text-muted">
                    {job.date}, {job.place}
                  </p>
                  <ul className="prose-text mt-6 space-y-3">
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Stack items={job.stack} />
                </article>
              ))}
            </Scene>
          </div>
        </section>

        <section
          id="about"
          aria-labelledby="about-title"
          className="pt-24 lg:pt-40"
        >
          <Scene still="ball" side="left">
            <div data-shape="ball" className="step">
              <h2 id="about-title" className="display section-title">
                About
              </h2>
              <div className="prose-text mt-8 space-y-5">
                {about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </Scene>
        </section>

        <section
          id="skills"
          aria-labelledby="skills-title"
          className="pt-24 lg:pt-40"
        >
          <Scene still="network" side="right">
            <div data-shape="network" className="step">
              <h2 id="skills-title" className="display section-title">
                Skills
              </h2>
              <dl className="mt-8 space-y-5">
                {skills.map((s) => (
                  <div key={s.group}>
                    <dt className="text-lg font-semibold">{s.group}</dt>
                    <dd className="mt-0.5 text-lg text-muted">
                      {s.items.join(", ")}
                    </dd>
                  </div>
                ))}
              </dl>
              <h2 className="display mt-16 text-3xl lg:text-4xl">Education</h2>
              <ul className="mt-6 space-y-6">
                {education.map((e) => (
                  <li key={e.title}>
                    <h3 className="text-lg font-semibold">{e.title}</h3>
                    <p className="mt-0.5 text-lg text-muted">{e.place}</p>
                    <p className="text-base text-muted">{e.date}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Scene>
        </section>

        <section
          id="contact"
          data-scene
          data-shape="line"
          aria-labelledby="contact-title"
          className="flex min-h-[100svh] flex-col justify-center pb-10 pt-32"
        >
          <div className="wrap w-full">
            <h2
              id="contact-title"
              className="display section-title relative z-[25]"
            >
              Contact
            </h2>
            <p className="prose-text mt-6 lg:text-xl">
              Have a role or a project in mind? Send me an email.
            </p>
            <a
              href={profile.emailLink}
              target="_blank"
              rel="noreferrer"
              className="display mt-10 block break-words text-[clamp(1rem,4.7vw,6rem)] leading-none transition-colors hover:text-signal-deep"
            >
              {profile.email}
            </a>
          </div>
          <Stage still="line" className="my-10 h-8 lg:my-14 lg:h-12" />
          <div className="wrap flex w-full flex-wrap items-center gap-x-8 gap-y-4">
            <CopyEmail email={profile.email} />
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              GitHub
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              LinkedIn
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
