import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import { getProjects } from "@/lib/projects";
import { site } from "@/data/site";
import { featuredProjects } from "@/data/featured-projects";
import { WorkCluster } from "@/components/work-cluster";
export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <main id="main" className="inner-page">
        <Link className="back-link" href="/">
          ← Home
        </Link>
        <p className="section-label">[/work]</p>
        <h1>
          A little chaos.
          <br />
          <span>A lot of intention.</span>
        </h1>
        <WorkCluster items={featuredProjects} />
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
