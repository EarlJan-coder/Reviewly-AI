"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import {
  BookOpen,
  ChevronDown,
  CirclePlay,
  Menu,
  Sparkles,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => (
    <div
      className="h-screen w-full bg-[radial-gradient(circle_at_58%_42%,rgba(125,92,255,0.32),transparent_34%),radial-gradient(circle_at_78%_28%,rgba(14,165,233,0.18),transparent_26%),#000]"
      aria-hidden="true"
    />
  )
});

const navGroups = {
  features: ["Reviewer generator", "Quiz builder", "Flashcards"],
  enterprise: ["Classroom plans", "Institution onboarding"],
  resources: ["Blog", "Docs", "Support"]
};

const screenshotImage =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=80";

function HeroSplineBackground() {
  return (
    <div className="relative h-screen w-full overflow-hidden pointer-events-auto">
      <Spline
        className="h-screen w-full pointer-events-auto"
        scene="https://prod.spline.design/us3ALejTXl6usHZ7/scene.splinecode"
      />
      <div
        className="pointer-events-none absolute inset-0 h-screen w-full"
        style={{
          background:
            "linear-gradient(to right, rgba(0, 0, 0, 0.82), transparent 30%, transparent 70%, rgba(0, 0, 0, 0.82)), linear-gradient(to bottom, transparent 48%, rgba(0, 0, 0, 0.95))"
        }}
      />
    </div>
  );
}

function ScreenshotSection({
  screenshotRef
}: {
  screenshotRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 pb-20 sm:px-6 md:-mt-12 lg:px-8">
      <div
        ref={screenshotRef}
        className="mx-auto w-full overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-[0_35px_120px_rgba(79,70,229,0.28)] md:w-[84%] lg:w-[72%]"
      >
        <Image
          src={screenshotImage}
          alt="Study workspace on a laptop"
          width={1800}
          height={1013}
          priority
          sizes="(min-width: 1024px) 72vw, (min-width: 768px) 84vw, 100vw"
          className="block aspect-[16/9] h-auto w-full object-cover"
        />
      </div>
    </section>
  );
}

function HeroContent() {
  return (
    <div className="max-w-3xl px-4 pt-16 text-left text-white sm:pt-24 md:pt-32">
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5 text-sm font-semibold text-white/85 shadow-sm backdrop-blur-xl">
        <Sparkles className="size-4 text-sky-300" aria-hidden="true" />
        AI-powered reviewer generator
      </div>
      <h1 className="max-w-4xl text-4xl font-bold leading-tight text-balance sm:text-5xl md:text-7xl">
        Turn study files into exam-ready reviewers.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-white/72 sm:text-lg md:text-xl">
        Upload notes, PDFs, slides, and modules, then generate summaries,
        quizzes, flashcards, key terms, and document-based AI answers from one
        focused workspace.
      </p>
      <div className="pointer-events-auto mt-8 flex flex-col items-start gap-3 sm:flex-row">
        <Button
          size="lg"
          className="w-full border border-white/10 bg-indigo-500/25 text-white backdrop-blur-lg hover:bg-black/50 sm:w-auto"
          asChild
        >
          <a href="#pricing">Start Free Trial</a>
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="w-full border-white/20 bg-black/45 text-white backdrop-blur-lg hover:border-white/40 hover:bg-black/65 sm:w-auto"
          asChild
        >
          <a href="#demo">
            <CirclePlay aria-hidden="true" />
            Watch the Video
          </a>
        </Button>
      </div>
    </div>
  );
}

function Navbar() {
  const [hoveredNavItem, setHoveredNavItem] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileDropdowns, setMobileDropdowns] = useState({
    features: false,
    enterprise: false,
    resources: false
  });

  const handleMouseEnterNavItem = (item: string) => setHoveredNavItem(item);
  const handleMouseLeaveNavItem = () => setHoveredNavItem(null);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((current) => !current);
    if (isMobileMenuOpen) {
      setMobileDropdowns({
        features: false,
        enterprise: false,
        resources: false
      });
    }
  };

  const toggleMobileDropdown = (key: keyof typeof mobileDropdowns) => {
    setMobileDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const navLinkClass = (itemName: string, extraClasses = "") => {
    const isCurrentItemHovered = hoveredNavItem === itemName;
    const isAnotherItemHovered =
      hoveredNavItem !== null && !isCurrentItemHovered;

    const colorClass = isCurrentItemHovered
      ? "text-white"
      : isAnotherItemHovered
        ? "text-zinc-500"
        : "text-zinc-300";

    return cn(
      "text-sm font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-black",
      colorClass,
      extraClasses
    );
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        setMobileDropdowns({
          features: false,
          enterprise: false,
          resources: false
        });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <nav
      className="fixed inset-x-0 top-0 z-20 rounded-b-2xl border-b border-white/10 bg-zinc-950/35 backdrop-blur-lg"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-6 lg:gap-8">
          <a
            href="#"
            className="flex items-center gap-2 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-black"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-white text-zinc-950">
              <BookOpen className="size-4" aria-hidden="true" />
            </span>
            <span>ReviewlyAI</span>
          </a>

          <div className="hidden items-center gap-6 lg:flex">
            <DesktopDropdown
              itemName="features"
              label="Features"
              hoveredNavItem={hoveredNavItem}
              navLinkClass={navLinkClass}
              onMouseEnter={handleMouseEnterNavItem}
              onMouseLeave={handleMouseLeaveNavItem}
            />

            <DesktopDropdown
              itemName="enterprise"
              label="Enterprise"
              hoveredNavItem={hoveredNavItem}
              navLinkClass={navLinkClass}
              onMouseEnter={handleMouseEnterNavItem}
              onMouseLeave={handleMouseLeaveNavItem}
            />

            <DesktopDropdown
              itemName="resources"
              label="Resources"
              hoveredNavItem={hoveredNavItem}
              navLinkClass={navLinkClass}
              onMouseEnter={handleMouseEnterNavItem}
              onMouseLeave={handleMouseLeaveNavItem}
            />

            <a
              href="#pricing"
              className={navLinkClass("pricing")}
              onMouseEnter={() => handleMouseEnterNavItem("pricing")}
              onMouseLeave={handleMouseLeaveNavItem}
            >
              Pricing
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          <a
            href="#contact"
            className="hidden text-sm font-medium text-zinc-300 hover:text-white md:block"
          >
            Contact Sales
          </a>
          <a
            href="#login"
            className="hidden text-sm font-medium text-zinc-300 hover:text-white sm:block"
          >
            Sign In
          </a>
          <Button
            className="hidden border border-white/10 bg-indigo-500/25 text-white backdrop-blur-lg hover:bg-black/50 sm:inline-flex"
            asChild
          >
            <a href="#pricing">Start Free Trial</a>
          </Button>
          <button
            className="inline-flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-black lg:hidden"
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? "Close mobile menu" : "Open mobile menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="galaxy-mobile-menu"
            type="button"
          >
            {isMobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="galaxy-mobile-menu"
        className={cn(
          "absolute inset-x-0 top-full z-30 min-h-[calc(100vh-73px)] overflow-hidden border-t border-white/10 bg-black/[0.92] shadow-2xl backdrop-blur-lg transition-all duration-300 ease-in-out lg:hidden",
          isMobileMenuOpen
            ? "max-h-[calc(100vh-73px)] opacity-100 pointer-events-auto"
            : "max-h-0 opacity-0 pointer-events-none"
        )}
      >
        <div className="flex flex-col gap-3 px-4 py-6">
          <MobileDropdown
            label="Features"
            isOpen={mobileDropdowns.features}
            onToggle={() => toggleMobileDropdown("features")}
            links={navGroups.features}
            onClose={toggleMobileMenu}
          />
          <MobileDropdown
            label="Enterprise"
            isOpen={mobileDropdowns.enterprise}
            onToggle={() => toggleMobileDropdown("enterprise")}
            links={navGroups.enterprise}
            onClose={toggleMobileMenu}
          />
          <MobileDropdown
            label="Resources"
            isOpen={mobileDropdowns.resources}
            onToggle={() => toggleMobileDropdown("resources")}
            links={navGroups.resources}
            onClose={toggleMobileMenu}
          />
          <a
            href="#pricing"
            className="rounded-lg py-2 text-sm font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={toggleMobileMenu}
          >
            Pricing
          </a>
          <a
            href="#contact"
            className="rounded-lg py-2 text-sm font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={toggleMobileMenu}
          >
            Contact Sales
          </a>
          <a
            href="#login"
            className="rounded-lg py-2 text-sm font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={toggleMobileMenu}
          >
            Sign In
          </a>
          <Button
            className="mt-2 border border-white/10 bg-indigo-500/25 text-white backdrop-blur-lg hover:bg-black/50"
            asChild
          >
            <a href="#pricing" onClick={toggleMobileMenu}>
              Start Free Trial
            </a>
          </Button>
        </div>
      </div>
    </nav>
  );
}

type DesktopDropdownProps = {
  itemName: keyof typeof navGroups;
  label: string;
  hoveredNavItem: string | null;
  navLinkClass: (itemName: string, extraClasses?: string) => string;
  onMouseEnter: (item: string) => void;
  onMouseLeave: () => void;
};

function DesktopDropdown({
  itemName,
  label,
  hoveredNavItem,
  navLinkClass,
  onMouseEnter,
  onMouseLeave
}: DesktopDropdownProps) {
  return (
    <div
      className="group relative"
      onMouseEnter={() => onMouseEnter(itemName)}
      onMouseLeave={onMouseLeave}
      onFocus={() => onMouseEnter(itemName)}
      onBlur={onMouseLeave}
    >
      <a
        href={`#${itemName}`}
        className={navLinkClass(itemName, "flex items-center")}
        aria-expanded={hoveredNavItem === itemName}
      >
        {label}
        <ChevronDown className="ml-1 size-3 transition-transform duration-200 group-hover:rotate-180" />
      </a>
      <div className="invisible absolute left-0 z-30 mt-3 w-56 rounded-lg border border-white/10 bg-black/60 py-2 opacity-0 shadow-2xl backdrop-blur-xl transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        {navGroups[itemName].map((link) => (
          <a
            key={link}
            href={`#${itemName}`}
            className="block px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {link}
          </a>
        ))}
      </div>
    </div>
  );
}

type MobileDropdownProps = {
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  links: string[];
  onClose: () => void;
};

function MobileDropdown({
  label,
  isOpen,
  onToggle,
  links,
  onClose
}: MobileDropdownProps) {
  const sectionId = label.toLowerCase();

  return (
    <div>
      <button
        className="flex w-full items-center justify-between rounded-lg py-2 text-left text-sm font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onToggle}
        aria-expanded={isOpen}
        type="button"
      >
        {label}
        <ChevronDown
          className={cn("size-3 transition-transform duration-200", {
            "rotate-180": isOpen
          })}
          aria-hidden="true"
        />
      </button>
      <div
        className={cn(
          "mt-2 overflow-hidden pl-4 transition-all duration-300 ease-in-out",
          isOpen
            ? "max-h-56 opacity-100 pointer-events-auto"
            : "max-h-0 opacity-0 pointer-events-none"
        )}
      >
        <div className="space-y-2">
          {links.map((link) => (
            <a
              key={link}
              href={`#${sectionId}`}
              className="block rounded-lg py-1 text-sm text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={onClose}
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  const screenshotRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animationFrame = 0;

    const handleScroll = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => {
        const scrollPosition = window.pageYOffset;

        if (screenshotRef.current) {
          screenshotRef.current.style.transform = `translateY(-${
            scrollPosition * 0.5
          }px)`;
        }

        const maxScroll = 400;
        const opacity = 1 - Math.min(scrollPosition / maxScroll, 1);

        if (heroContentRef.current) {
          heroContentRef.current.style.opacity = opacity.toString();
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-black">
      <Navbar />

      <div className="relative min-h-screen">
        <div className="pointer-events-auto absolute inset-0 z-0">
          <HeroSplineBackground />
        </div>

        <div
          ref={heroContentRef}
          className="pointer-events-none absolute inset-0 z-10 flex h-screen w-full items-center justify-start"
        >
          <div className="container mx-auto">
            <HeroContent />
          </div>
        </div>
      </div>

      <div id="demo" className="relative z-10 bg-black">
        <ScreenshotSection screenshotRef={screenshotRef} />
      </div>
    </section>
  );
}

export function HeroSectionBasic() {
  return (
    <main className="relative min-h-screen w-full bg-black">
      <HeroSection />
    </main>
  );
}
