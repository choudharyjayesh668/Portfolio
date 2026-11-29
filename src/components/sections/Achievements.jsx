import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Drawer,
    DrawerContent,
    DrawerTrigger,
    DrawerTitle,
    DrawerClose,
    DrawerHeader,
} from "@/components/ui/drawer";
import { Award, ExternalLink, GitBranch, Play, X } from "lucide-react";
import { TextScramble } from "@/components/shared/TextScramble";
import { Button } from "@/components/ui/button";
import { ACHIEVEMENTS_CONFIG } from "@/lib/achievements";

export default function Achievements() {
    const sectionRef = useRef(null);
    const [selectedAchievement, setSelectedAchievement] = useState(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Section heading clip reveal
            gsap.fromTo(
                ".achievements-heading",
                { clipPath: "inset(100% 0 0 0)" },
                {
                    clipPath: "inset(0% 0 0 0)",
                    duration: 1.2,
                    ease: "power4.out",
                    scrollTrigger: {
                        trigger: ".achievements-heading",
                        start: "top 80%",
                        toggleActions: "play none none none",
                    },
                },
            );

            // Achievement cards stagger fade-up
            gsap.fromTo(
                ".achievement-card",
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.15,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".achievements-grid",
                        start: "top 85%",
                        toggleActions: "play none none none",
                    },
                },
            );
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="achievements"
            ref={sectionRef}
            className="relative scroll-mt-24 py-12 px-6 md:py-14 md:px-12 bg-[var(--theme-background)] overflow-hidden"
        >
            <div className="relative z-10 max-w-[90rem] mx-auto">
                {/* Section header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
                    <div>
                        <span className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-[.2em] text-[var(--theme-accent)] mb-3 block">
                            <TextScramble text="005 / Milestones" />
                        </span>
                        <h2 className="achievements-heading font-['var(--font-cormorant)'] text-[clamp(36px,6vw,64px)] font-bold leading-[1.1] tracking-tight text-[var(--theme-text)]">
                            Hackathons & Community
                        </h2>
                    </div>
                    <p className="mt-4 md:mt-0 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] max-w-xs leading-relaxed">
                        Community involvement, hackathons, collaborative projects, and technical activities.
                    </p>
                </div>

                {/* Achievements grid */}
                <div className="achievements-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {ACHIEVEMENTS_CONFIG.map((achievement) => (
                        <Drawer
                            key={achievement.id}
                            onOpenChange={(open) => {
                                if (open) setSelectedAchievement(achievement);
                            }}
                        >
                            <DrawerTrigger asChild>
                                <div className="cursor-pointer h-full">
                                    <Card className="achievement-card group relative bg-gradient-to-br from-[var(--theme-surface)] to-[var(--theme-surface-hover)] border border-[var(--theme-border)] hover:border-[#CBA35C]/60 transition-all duration-300 rounded-2xl overflow-hidden h-full flex flex-col justify-between">
                                        <div className="absolute inset-0 bg-gradient-to-br from-[#CBA35C]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                                        <CardContent className="p-5 md:p-6 flex flex-col justify-between h-full relative z-10">
                                            <div>
                                                <div className="flex justify-between items-center mb-3">
                                                    <div className="p-2.5 bg-[var(--theme-background)] border border-[var(--theme-border)] rounded-xl text-[var(--theme-accent)]">
                                                        <Award className="w-5 h-5" />
                                                    </div>
                                                    {achievement.date && <span className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] px-2.5 py-1 bg-[var(--theme-background)] rounded-full border border-[var(--theme-border)]">{achievement.date}</span>}
                                                </div>

                                                <h3 className="font-['var(--font-cormorant)'] text-2xl font-bold text-[var(--theme-text)] mb-2 group-hover:text-[var(--theme-accent)] transition-colors min-h-[2.5rem] flex items-center">
                                                    {achievement.title}
                                                </h3>
                                                <p className="text-xs text-[var(--theme-accent)] font-['var(--font-dm-mono)'] uppercase tracking-wider mb-3">
                                                    {achievement.issuer}
                                                </p>
                                                {achievement.description && <p className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)] leading-relaxed mb-4">{achievement.description}</p>}
                                            </div>

                                            <div>
                                                <div className="flex flex-wrap gap-1.5 mb-3 min-h-[1.75rem] items-center">
                                                    {achievement.tags.map((tag) => (
                                                        <Badge
                                                            key={tag}
                                                            variant="secondary"
                                                            className="font-['var(--font-dm-mono)'] text-[10px] bg-[var(--theme-background)] border border-[var(--theme-border)] text-[var(--theme-muted)]"
                                                        >
                                                            {tag}
                                                        </Badge>
                                                    ))}
                                                </div>

                                                <div className="flex items-center gap-2 text-[var(--theme-accent)] font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider group-hover:gap-3 transition-all pt-2 border-t border-[var(--theme-border)]/60">
                                                    <span>View details</span>
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </DrawerTrigger>

                            <DrawerContent className="bg-[var(--theme-background)] border-[var(--theme-border)] max-h-[85vh] text-[var(--theme-text)]">
                                <DrawerTitle className="sr-only">
                                    {selectedAchievement?.title || "Achievement Details"}
                                </DrawerTitle>
                                <div className="max-w-2xl mx-auto p-6 md:p-8 overflow-y-auto pb-24">
                                    <DrawerHeader className="px-0 pt-0">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex gap-2 flex-wrap">
                                                {selectedAchievement?.tags.map((tag) => (
                                                    <Badge
                                                        key={tag}
                                                        variant="secondary"
                                                        className="font-['var(--font-dm-mono)'] text-[10px] uppercase tracking-wider bg-[var(--theme-surface)] border border-[var(--theme-border)] text-[var(--theme-accent)]"
                                                    >
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                            <DrawerClose asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="rounded-full hover:bg-[var(--theme-surface-hover)] text-[var(--theme-muted)]"
                                                >
                                                    <X className="w-5 h-5" />
                                                </Button>
                                            </DrawerClose>
                                        </div>
                                        <h3 className="font-['var(--font-cormorant)'] text-3xl md:text-4xl font-bold text-[var(--theme-text)] mb-2 leading-tight">
                                            {selectedAchievement?.title}
                                        </h3>
                                        <p className="font-['var(--font-dm-mono)'] text-sm text-[var(--theme-accent)]">
                                            {selectedAchievement?.issuer}{selectedAchievement?.date && ` • ${selectedAchievement.date}`}
                                        </p>
                                    </DrawerHeader>

                                    <div className="space-y-6 pt-4">
                                        {selectedAchievement?.longDescription && <div className="bg-[var(--theme-surface)] p-6 rounded-xl border border-[var(--theme-border)]"><p className="font-['var(--font-inter)'] text-sm md:text-base text-[var(--theme-muted)] leading-relaxed">{selectedAchievement.longDescription}</p></div>}

                                        {selectedAchievement?.links?.length > 0 && (
                                            <div className="flex flex-wrap gap-3">
                                                {selectedAchievement.links.map((link) => (
                                                    <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider rounded-lg hover:border-[#CBA35C] hover:text-[var(--theme-accent)] transition-colors">
                                                        {link.type === "github" ? <GitBranch className="w-4 h-4" /> : link.type === "demo" ? <Play className="w-4 h-4" /> : link.type === "certificate" ? <Award className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}{link.label}
                                                    </a>
                                                ))}
                                            </div>
                                        )}
                                        {selectedAchievement?.linkGroups?.map((group) => (
                                            <div key={group.label}>
                                                <h4 className="mb-3 font-['var(--font-cormorant)'] text-xl font-bold text-[var(--theme-text)]">{group.label}</h4>
                                                <div className="flex flex-wrap gap-3">
                                                    {group.links.map((link) => (
                                                        <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider rounded-lg hover:border-[#CBA35C] hover:text-[var(--theme-accent)] transition-colors">
                                                            <GitBranch className="w-4 h-4" />{link.label}
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </DrawerContent>
                        </Drawer>
                    ))}
                </div>
            </div>
        </section>
    );
}
