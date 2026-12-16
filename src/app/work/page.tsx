import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import { getProjects } from "@/lib/projects";
import { site } from "@/data/site";
import { workProjects } from "@/data/work-projects";
import { WorkCluster } from "@/components/work-cluster";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {/* Same header as the home and about pages. */}
      <header className="header">
        <Link className="role" href="/">
          Product Designer
        </Link>
        <Link className="logo" href="/" aria-label="Haneen home">
          <img
            src="/assets/609d0.svg"
            width="132"
            height="78"
            alt="HM, with a black cat"
          />
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/about">About</Link>
          <a href="#main" aria-current="page">
            Work
          </a>
          <a href="#contact">Contact</a>
          <ResumeLink />
        </nav>
        <MobileMenu home="/" />
      </header>
      <main id="main" className="inner-page work-page">
        <p className="section-label">[/work]</p>
        <h1>
          A little chaos.
          <br />
          <span>A lot of intention.</span>
        </h1>
        <WorkCluster items={workProjects} />
        {projects.length ? (
          <div className="projects">
            {projects.map((p) => (
              <Link href={`/work/${p.slug}`} key={p.slug}>
                <Image
                  src={p.cover}
                  alt={p.title}
                  width={1200}
                  height={900}
                  sizes="(max-width: 700px) 100vw, 50vw"
                />
                <p>{p.category}</p>
                <h2>{p.title}</h2>
              </Link>
            ))}
          </div>
        ) : null}
        <p className="work-more">
          More case studies live on{" "}
          <a href={site.socials[0].href} target="_blank" rel="noreferrer">
            Behance ↗
          </a>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
