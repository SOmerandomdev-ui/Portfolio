import { Link } from "react-router";
import { ArrowRight, Download } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import BlackHole from "./BlackHole.jsx";
import "./Home.css";

const resourceLink =
  "inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-[#ffab65]";

export default function Home() {
  return (
    <section id="home" aria-labelledby="home-title" className="home-hero">
      <BlackHole />
      <div className="relative animate-fadein w-full max-w-xl">
        <h1
          id="home-title"
          className="text-[clamp(2.25rem,12vw,5.75rem)] leading-[1.06] font-bold tracking-[-0.055em] md:text-[clamp(3rem,6.6vw,5.75rem)]"
        >
          Dion Machado 
        </h1>
        <p className="mt-5 text-lg leading-snug font-medium text-slate-100 sm:text-xl lg:text-2xl">
          Data Science &amp; Computer Science student at the University of Toronto
        </p>
        <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300 sm:text-lg">
          I build interactive applications with machine learning and full-stack development.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/Projects"
            className="group inline-flex min-h-12 items-center justify-center gap-3 bg-[#ffab65] px-6 font-semibold text-[#070b14] transition-colors hover:bg-[#ffab65]"
          >
            Explore Projects
            <ArrowRight size={18} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </Link>
          <Link
            to="/Contact"
            className="inline-flex min-h-12 items-center justify-center  border border-white/30 px-6 font-medium transition-colors hover:text-[#ffab65]"
          >
            Contact Me
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-5 sm:gap-x-7">
          <a
            href="https://github.com/SOmerandomdev-ui"
            rel="noopener noreferrer"
            target="_blank"
            className={resourceLink}
          >
            <FaGithub size={17} aria-hidden="true" />
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/dion-machado-3b46723a5/"
            rel="noopener noreferrer"
            target="_blank"
            className={resourceLink}
          >
            <FaLinkedin size={17} aria-hidden="true" />
            LinkedIn
          </a>
          <a
            href="/Resume.pdf"
            download
            aria-label="Download résumé (PDF)"
            className={resourceLink}
          >
            <Download size={16} aria-hidden="true" />
            Résumé
          </a>
        </div>
      </div>
    </section>
  );
}
