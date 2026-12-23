import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { roomFonts } from "@/app/fonts";
import CaseIndex from "@/components/home/CaseIndex";
import WorkTape from "@/components/home/WorkTape";
import { toYear } from "@/content/work-history";
import EscapeRoom from "@/components/room/EscapeRoom";
import { projectsById, type ProjectId } from "@/content/portfolio";
import { getPlace } from "@/content/portfolio/room";
import { CONTACT_EMAIL, RESUME_URL } from "@/lib/site";

const cases: { id: ProjectId; line: string; proof: string }[] = [
  {
    id: "escape-director",
    line: "Runs an escape room from one screen, with or without internet",
    proof: "7,900+ live games",
  },
  {
    id: "hustlebot",
    line: "A self-taught fighting game AI, too strong for a public release",
    proof: "2.42M games against itself",
  },
  {
    id: "wicket",
    line: "Open-source support chat that tells people when their bug is fixed",
    proof: "1 script tag",
  },
  {
    id: "waiver-director",
    line: "Every guest signed before they arrive",
    proof: "Open source",
  },
  {
    id: "ai-agent-platform",
    line: "MCP servers and an offline coding IDE for defense teams",
    proof: "3 of 4 MCP servers",
  },
  {
    id: "hardware",
    line: "Puzzles that reset themselves, and an Arduino SDK for props",
    proof: "0 manual resets",
  },
  {
    id: "web-design",
    line: "Escape This Frederick and Level Up VR",
    proof: "2x booking conversion",
  },
];

const toolkit = [
  {
    label: "Applied AI",
    tools: "LLM agents, MCP servers, RAG, tool calling, LLM evaluation",
  },
  {
    label: "Full stack",
    tools:
      "TypeScript, React, Next.js, SvelteKit, Node, FastAPI, PostgreSQL, Redis",
  },
  {
    label: "Delivery",
    tools: "Docker, Kubernetes, Argo CD, CI/CD, Vitest, Playwright",
  },
  {
    label: "Hardware",
    tools: "Arduino, Raspberry Pi, PLCs, C++, sensors",
  },
];

export default function PortfolioHome() {
  const now = new Date();

  return (
    <main className="home">
      <EscapeRoom fonts={roomFonts} />

      <section id="work" className="block" aria-labelledby="work-title">
        <div className="mm-frame">
          <h2 id="work-title">Every case file</h2>
          <p className="block-lead">
            The quick way in, if you’d rather not play.
          </p>
          <CaseIndex
            items={cases.map(({ id, line, proof }) => {
              const { hubTitle, title } = projectsById[id];
              const { camera, cover } = getPlace(id);
              return {
                id,
                line,
                proof,
                camera,
                cover,
                name: hubTitle ?? title,
              };
            })}
          />
        </div>
      </section>

      <section
        id="about"
        className="block block-alt"
        aria-labelledby="about-title"
      >
        <div className="mm-frame about">
          <figure>
            <Image
              src="/matthew-headshot.webp"
              alt="Matthew Mercado"
              fill
              sizes="(max-width: 900px) 92vw, 34vw"
            />
            <figcaption aria-hidden="true">Subject: M. Mercado</figcaption>
          </figure>
          <div>
            <h2 id="about-title">From the first sketch to the final relay.</h2>
            <p>
              I was running escape rooms in 2017, and wrote the software I
              wished I had at the game master’s desk. I still work that way: sit
              where the user sits, then build the interface, the backend and, if
              it needs one, the wiring.
            </p>
            <p>
              I have a computer science degree from Mount St. Mary’s, summa cum
              laude.
            </p>
            <dl className="about-toolkit">
              {toolkit.map(({ label, tools }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{tools}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section
        id="experience"
        className="block"
        aria-labelledby="experience-title"
      >
        <div className="mm-frame">
          <h2 id="experience-title">Rewind the tape</h2>
          <p className="block-lead">
            Recording since 2017. Drag across it to see what I was working on.
          </p>
          <WorkTape builtAt={toYear(now)} />
        </div>
      </section>

      <section
        id="contact"
        className="mm-contact"
        aria-labelledby="contact-title"
      >
        <div className="mm-frame">
          <h2 id="contact-title">Let’s build something people remember.</h2>
          <a className="mm-contact-link" href={`mailto:${CONTACT_EMAIL}`}>
            <Mail aria-hidden="true" />
            <span>{CONTACT_EMAIL}</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a
            className="mm-contact-resume"
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
          >
            <FileText aria-hidden="true" /> View my resume
          </a>
          <footer className="mm-footer">
            <span>© Matthew Mercado</span>
            <Link href="/projects/portfolio">How this site was built</Link>
            <a
              href="https://github.com/Stixels"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/matthew-mercado-velez"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ArrowUpRight aria-hidden="true" />
            </a>
          </footer>
        </div>
      </section>
    </main>
  );
}
