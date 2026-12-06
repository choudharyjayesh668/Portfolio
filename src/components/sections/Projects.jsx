import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Drawer,
    DrawerContent,
    DrawerTrigger,
    DrawerTitle,
} from "@/components/ui/drawer";
import { ArrowDownToLine, ArrowUpRight, CheckCircle2, ExternalLink, Globe, Package } from "lucide-react";
import { TextScramble } from "@/components/shared/TextScramble";

// ============================================
// PROJECTS CONFIGURATION - Jayesh Choudhary
// ============================================
const PROJECTS_CONFIG = [
    {
        id: "1",
        number: "01",
        title: "QuickQuit",
        description:
            "A native macOS utility that quits open Dock applications with Control + Shift + Q while preserving each app's normal unsaved-work prompts.",
        longDescription:
            "QuickQuit provides a fast way to close open Dock applications without bypassing the safeguards built into macOS. It includes a Keep Open list, optional LaunchAgent startup, and an npm CLI for installation and management.",
        features: [
            "Control + Shift + Q shortcut",
            "Normal unsaved-work prompts remain intact",
            "Keep Open list for excluded applications",
            "LaunchAgent startup support",
            "npm CLI",
        ],
        tech: [
            "Swift",
            "JavaScript",
            "Node.js",
            "npm",
            "Shell",
            "Bun",
            "GitHub Actions",
        ],
        website: "https://www.quickquit.site",
        sourceCode: "https://github.com/choudharyjayesh668/QuickQuit",
        packageLink: "https://www.npmjs.com/package/quickquit",
        downloads: true,
    },
    {
        id: "2",
        number: "02",
        title: "Monsoon Twin",
        description:
            "A climate digital twin for Indian weather that simulates a 32 × 36 grid of six meteorological variables and produces forecasts up to 14 days ahead.",
        longDescription:
            "Built for Yugaantar DevForge Track 2: Multiverse of Monsoon from an ISRO-sourced problem statement. Monsoon Twin models localized atmospheric perturbations and alternate climate scenarios, visualises flood risk, and runs a 10-day inference in approximately 0.09–0.14 seconds on a laptop CPU.",
        features: [
            "32 × 36 Indian weather grid",
            "Six meteorological variables",
            "Forecasts up to 14 days",
            "Localized atmospheric perturbations",
            "Alternate climate scenarios and flood-risk visualisation",
            "Top 8 out of 130 teams at Yugaantar DevForge",
        ],
        tech: ["Python", "PyTorch", "Apple MLX", "NumPy", "FastAPI", "Uvicorn", "Leaflet"],
        sourceCode: "https://github.com/choudharyjayesh668/monsoon-twin",
        link: "https://monsoon-twin-production.up.railway.app",
    },
    {
        id: "3",
        number: "03",
        title: "J-Drive",
        description:
            "A full-stack personal file manager that uses a user's own Telegram channel as the file-storage backend.",
        longDescription:
            "J-Drive supports authentication, folder management, multiple-file uploads, previews, downloads, and deletion. MongoDB stores user accounts and file metadata while Telegram stores the uploaded files.",
        features: [
            "User authentication",
            "Folder management",
            "Multiple-file uploads",
            "File previews, downloads, and deletion",
            "Telegram-backed file storage",
            "MongoDB metadata and account storage",
        ],
        tech: ["React", "Vite", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Mongoose", "JWT", "Multer", "Telegram Bot API"],
        sourceCode: "https://github.com/choudharyjayesh668/J-Drive",
        link: "https://j-drive.vercel.app",
    },
    {
        id: "4",
        number: "04",
        title: "JiluDB",
        description:
            "A lightweight document-oriented NoSQL database implemented from scratch in Java.",
        longDescription:
            "JiluDB supports CRUD operations and key-value querying with HashMap-based storage. It includes custom serialization, parsing, and file-based persistence built with Java NIO and File I/O.",
        features: [
            "Document-oriented key-value model",
            "CRUD operations",
            "HashMap-based storage",
            "Custom serialization and parsing",
            "File-based persistence",
        ],
        tech: ["Java", "Java Collections Framework", "Java NIO", "File I/O"],
        sourceCode: "https://github.com/choudharyjayesh668/JiluDB",
    },
];

const DOWNLOAD_CACHE_KEY = "quickquit-downloads-v1";
const DOWNLOAD_CACHE_TTL = 6 * 60 * 60 * 1000;

function dateString(date) {
    return date.toISOString().slice(0, 10);
}

function addMonths(date, months) {
    const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
    result.setUTCDate(Math.min(date.getUTCDate(), new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()));
    return result;
}

async function fetchQuickQuitDownloads() {
    const packageResponse = await fetch("https://registry.npmjs.org/quickquit");
    if (!packageResponse.ok) throw new Error("Could not read npm package metadata");
    const packageMetadata = await packageResponse.json();
    const firstPublished = new Date(packageMetadata.time?.created);
    if (Number.isNaN(firstPublished.getTime())) throw new Error("Package publish date is unavailable");

    const start = new Date(Date.UTC(firstPublished.getUTCFullYear(), firstPublished.getUTCMonth(), firstPublished.getUTCDate()));
    const end = new Date();
    const ranges = [];
    while (start <= end) {
        const next = addMonths(start, 17);
        const chunkEnd = new Date(next.getTime() - 24 * 60 * 60 * 1000);
        const boundedEnd = chunkEnd < end ? chunkEnd : end;
        ranges.push([dateString(start), dateString(boundedEnd)]);
        start.setUTCDate(start.getUTCDate() + Math.floor((boundedEnd - start) / (24 * 60 * 60 * 1000)) + 1);
    }

    const results = await Promise.all(ranges.map(async ([from, to]) => {
        const response = await fetch(`https://api.npmjs.org/downloads/range/${from}:${to}/quickquit`);
        if (!response.ok) throw new Error("Could not read npm download statistics");
        return response.json();
    }));
    return results.reduce((total, result) => total + (result.downloads || []).reduce((sum, day) => sum + day.downloads, 0), 0);
}

function formatDownloads(count) {
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(count);
}


const PRIMARY_LINK_CLASS =
    "inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#CBA35C] text-[var(--theme-text)] font-['var(--font-dm-mono)'] text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-[#d6b575] transition-colors";
const SECONDARY_LINK_CLASS =
    "inline-flex items-center justify-center gap-2 px-6 py-3 border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider rounded-lg hover:border-[#CBA35C] hover:text-[var(--theme-accent)] transition-colors";

export default function Projects() {
    const sectionRef = useRef(null);
    const gridRef = useRef(null);
    const [selectedProject, setSelectedProject] = useState(null);
    const [quickQuitDownloads, setQuickQuitDownloads] = useState(null);

    const projects = PROJECTS_CONFIG;

    useEffect(() => {
        let cancelled = false;
        const cached = (() => {
            try { return JSON.parse(localStorage.getItem(DOWNLOAD_CACHE_KEY)); } catch { return null; }
        })();
        if (cached?.count >= 0 && Date.now() - cached.fetchedAt < DOWNLOAD_CACHE_TTL) {
            setQuickQuitDownloads(cached.count);
            return undefined;
        }

        fetchQuickQuitDownloads().then((count) => {
            if (cancelled) return;
            setQuickQuitDownloads(count);
            try { localStorage.setItem(DOWNLOAD_CACHE_KEY, JSON.stringify({ count, fetchedAt: Date.now() })); } catch { /* storage can be unavailable */ }
        }).catch(() => {});
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Animate grid pattern
            if (gridRef.current) {
                gsap.to(gridRef.current, {
                    x: 20,
                    y: 15,
                    duration: 15,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                });
            }
            // Section heading clip reveal
            gsap.fromTo(
                ".projects-heading",
                { clipPath: "inset(100% 0 0 0)" },
                {
                    clipPath: "inset(0% 0 0 0)",
                    duration: 1.2,
                    ease: "power4.out",
                    scrollTrigger: {
                        trigger: ".projects-heading",
                        start: "top 80%",
                        toggleActions: "play none none none",
                    },
                },
            );

            // Project cards stagger fade-up
            gsap.fromTo(
                ".project-card",
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.15,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".projects-grid",
                        start: "top 80%",
                        toggleActions: "play none none none",
                    },
                },
            );

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="projects"
            ref={sectionRef}
            className="relative min-h-screen py-28 px-6 md:px-12 bg-[var(--theme-background)] overflow-hidden"
        >
            {/* Grid pattern background */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div
                    ref={gridRef}
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `linear-gradient(to right, #333333 1px, transparent 1px),
                               linear-gradient(to bottom, #333333 1px, transparent 1px)`,
                        backgroundSize: "48px 48px",
                    }}
                />
            </div>

            <div className="relative z-10 max-w-6xl mx-auto">
                {/* Section header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-20">
                    <div>
                        <span className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-[.2em] text-[var(--theme-accent)] mb-3 block">
                            <TextScramble text="003 / Selected Works" />
                        </span>
                        <h2 className="projects-heading font-['var(--font-cormorant)'] text-[clamp(36px,6vw,64px)] font-bold leading-[1.1] tracking-tight text-[var(--theme-text)]">
                            Featured Projects
                        </h2>
                    </div>
                </div>

                {/* Projects grid */}
                <div className="projects-grid grid grid-cols-1 md:grid-cols-2 gap-8 mb-32">
                    {projects.map((project, index) => (
                        <Drawer
                            key={project.id}
                            onOpenChange={(open) => {
                                if (open) setSelectedProject(project);
                            }}
                        >
                            <DrawerTrigger asChild>
                                <div
                                    className={`cursor-pointer h-full ${
                                        projects.length % 2 !== 0 && index === projects.length - 1
                                            ? "md:col-span-2 md:w-[calc(50%-1rem)] md:mx-auto"
                                            : ""
                                    }`}
                                >
                                    <Card className="project-card group relative bg-gradient-to-br from-[var(--theme-surface)] to-[var(--theme-surface-hover)] border border-[var(--theme-border)] hover:border-[#CBA35C]/60 transition-all duration-300 rounded-2xl overflow-hidden h-full flex flex-col justify-between">
                                        <div className="absolute inset-0 bg-gradient-to-br from-[#CBA35C]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                                        <CardContent className="p-4 md:py-5 md:px-6 flex flex-col justify-between h-full relative z-10">
                                            <div>
                                                {project.image && (
                                                    <div
                                                        className="w-full overflow-hidden rounded-xl mb-4 border border-[var(--theme-border)] bg-[var(--theme-background)]"
                                                        style={{ aspectRatio: "16 / 9" }}
                                                    >
                                                        <img
                                                            src={project.image}
                                                            alt={project.title}
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                            style={{ aspectRatio: "16 / 9", objectFit: "cover" }}
                                                        />
                                                    </div>
                                                )}
                                                <div className="flex justify-between items-start mb-1.5">
                                                    <span className="font-['var(--font-dm-mono)'] text-xl md:text-2xl font-light text-[var(--theme-accent)]">
                                                        {project.number}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        {project.year && (
                                                            <span className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] px-2.5 py-1 bg-[var(--theme-background)] rounded-full border border-[var(--theme-border)]">
                                                                {project.year}
                                                            </span>
                                                        )}
                                                        <div className="p-1.5 bg-[var(--theme-background)] border border-[var(--theme-border)] rounded-full text-[var(--theme-muted)] group-hover:text-[var(--theme-accent)] group-hover:border-[#CBA35C] transition-colors">
                                                            <ArrowUpRight className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-3">
                                                    <h3 className="font-['var(--font-cormorant)'] text-lg md:text-xl font-bold text-[var(--theme-text)] group-hover:text-[var(--theme-accent)] transition-colors">
                                                        {project.title}
                                                    </h3>
                                                    {project.downloads && (
                                                        <span
                                                            title="Total npm downloads"
                                                            className="inline-flex shrink-0 items-center gap-2 font-['var(--font-dm-mono)'] text-base font-semibold tabular-nums text-[var(--theme-muted)]"
                                                        >
                                                            <ArrowDownToLine aria-hidden="true" className="h-6 w-6 text-[var(--theme-accent)]" />
                                                            {quickQuitDownloads === null ? "Unavailable" : `${formatDownloads(quickQuitDownloads)} downloads`}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="font-['var(--font-inter)'] text-xs text-[var(--theme-muted)] leading-5 mb-1.5">
                                                    {project.description}
                                                </p>
                                            </div>

                                            <div>
                                                <div className="flex flex-wrap gap-1 mb-1.5">
                                                    {project.tech.map((tech) => (
                                                        <Badge
                                                            key={tech}
                                                            variant="secondary"
                                                            className="font-['var(--font-dm-mono)'] text-[10px] bg-[var(--theme-background)] border border-[var(--theme-border)] text-[var(--theme-muted)]"
                                                        >
                                                            {tech}
                                                        </Badge>
                                                    ))}
                                                </div>

                                                <div className="flex items-center gap-2 text-[var(--theme-accent)] font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider group-hover:gap-3 transition-all pt-2.5 border-t border-[var(--theme-border)]/50">
                                                    <span>View details</span>
                                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </DrawerTrigger>

                            <DrawerContent className="bg-[var(--theme-background)] border-[var(--theme-border)] max-h-[85vh] text-[var(--theme-text)]">
                                <DrawerTitle className="sr-only">
                                    {selectedProject?.title || "Project Details"}
                                </DrawerTitle>
                                <div className="max-w-2xl mx-auto p-6 md:p-8 overflow-y-auto pb-24">
                                    {selectedProject && (
                                        <>
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <span className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-accent)] uppercase tracking-wider mb-2 block">
                                                        {selectedProject.number}{selectedProject.year && ` • ${selectedProject.year}`}
                                                    </span>
                                                    <h3 className="font-['var(--font-cormorant)'] text-3xl md:text-4xl font-bold text-[var(--theme-text)]">
                                                        {selectedProject.title}
                                                    </h3>
                                                </div>
                                            </div>

                                            {selectedProject.image && (
                                                <div
                                                    className="w-full overflow-hidden rounded-xl mb-6 border border-[var(--theme-border)] bg-[var(--theme-surface)]"
                                                    style={{ aspectRatio: "16 / 9" }}
                                                >
                                                    <img
                                                        src={selectedProject.image}
                                                        alt={selectedProject.title}
                                                        className="w-full h-full object-cover"
                                                        style={{ aspectRatio: "16 / 9", objectFit: "cover" }}
                                                    />
                                                </div>
                                            )}

                                            <div className="bg-[var(--theme-surface)] p-6 rounded-xl border border-[var(--theme-border)] mb-6">
                                                <p className="font-['var(--font-inter)'] text-sm md:text-base text-[var(--theme-muted)] leading-relaxed">
                                                    {selectedProject.longDescription}
                                                </p>
                                            </div>

                                            {selectedProject.features && selectedProject.features.length > 0 && (
                                                <div className="mb-6">
                                                    <h4 className="font-['var(--font-cormorant)'] text-xl font-bold text-[var(--theme-text)] mb-3">
                                                        Key Features
                                                    </h4>
                                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                        {selectedProject.features.map(
                                                            (feature) => (
                                                                <li
                                                                    key={feature}
                                                                    className="flex items-center gap-2 text-xs font-['var(--font-inter)'] text-[var(--theme-muted)]"
                                                                >
                                                                    <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                                                                    <span>{feature}</span>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            )}

                                            <div className="mb-8">
                                                <h4 className="font-['var(--font-cormorant)'] text-xl font-bold text-[var(--theme-text)] mb-3">
                                                    Tech Stack
                                                </h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {selectedProject.tech.map(
                                                        (tech) => (
                                                            <Badge
                                                                key={tech}
                                                                variant="secondary"
                                                                className="font-['var(--font-dm-mono)'] text-xs bg-[var(--theme-surface)] border border-[var(--theme-border)] text-[var(--theme-text)]"
                                                            >
                                                                {tech}
                                                            </Badge>
                                                        ),
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                                                {selectedProject.website && (
                                                    <a
                                                        href={selectedProject.website}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        aria-label={`Visit ${selectedProject.title} official website`}
                                                        className={PRIMARY_LINK_CLASS}
                                                    >
                                                        <Globe className="w-4 h-4" />
                                                        Official Site
                                                    </a>
                                                )}
                                                {selectedProject.link && selectedProject.link !== "#" && (
                                                    <a
                                                        href={selectedProject.link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        aria-label={`View live demo of ${selectedProject.title}`}
                                                        className={PRIMARY_LINK_CLASS}
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                        Live Demo
                                                    </a>
                                                )}
                                                {selectedProject.sourceCode && (
                                                    <a
                                                        href={selectedProject.sourceCode}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        aria-label={`View source code of ${selectedProject.title}`}
                                                        className={SECONDARY_LINK_CLASS}
                                                    >
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                                                        </svg>
                                                        GitHub Repo
                                                    </a>
                                                )}
                                                {selectedProject.packageLink && (
                                                    <a href={selectedProject.packageLink} target="_blank" rel="noopener noreferrer" aria-label={`View ${selectedProject.title} on npm`} className={SECONDARY_LINK_CLASS}>
                                                        <Package className="w-4 h-4" /> npm Package
                                                    </a>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </DrawerContent>
                        </Drawer>
                    ))}
                </div>


            </div>
        </section>
    );
}
