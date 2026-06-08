"use client";

import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { Check, Star as LucideStar } from "lucide-react";
import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject
} from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STAR_COUNT = 150;

export interface PricingPlan {
  name: string;
  price: string;
  yearlyPrice: string;
  period: string;
  features: string[];
  description: string;
  buttonText: string;
  href: string;
  isPopular?: boolean;
}

interface PricingSectionProps {
  plans: PricingPlan[];
  title?: string;
  description?: string;
  id?: string;
  className?: string;
}

const PricingContext = createContext<{
  isMonthly: boolean;
  setIsMonthly: (value: boolean) => void;
}>({
  isMonthly: true,
  setIsMonthly: () => {}
});

function seededRandom(seed: number) {
  const value = Math.sin(seed * 999) * 10000;

  return value - Math.floor(value);
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onStoreChange) => {
      const result = window.matchMedia(query);
      result.addEventListener("change", onStoreChange);

      return () => result.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

function Star({
  index,
  mousePosition,
  containerRef,
  reducedMotion
}: {
  index: number;
  mousePosition: { x: number | null; y: number | null };
  containerRef: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
}) {
  const star = useMemo(
    () => ({
      top: `${(seededRandom(index + 1) * 100).toFixed(4)}%`,
      left: `${(seededRandom(index + 2) * 100).toFixed(4)}%`,
      size: `${(1 + seededRandom(index + 3) * 2).toFixed(4)}px`,
      duration: 2 + seededRandom(index + 4) * 3,
      delay: seededRandom(index + 5) * 5
    }),
    [index]
  );

  const springConfig = { stiffness: 100, damping: 15, mass: 0.1 };
  const springX = useSpring(0, springConfig);
  const springY = useSpring(0, springConfig);

  useEffect(() => {
    if (
      reducedMotion ||
      !containerRef.current ||
      mousePosition.x === null ||
      mousePosition.y === null
    ) {
      springX.set(0);
      springY.set(0);

      return;
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const starX =
      containerRect.left + (parseFloat(star.left) / 100) * containerRect.width;
    const starY =
      containerRect.top + (parseFloat(star.top) / 100) * containerRect.height;

    const deltaX = mousePosition.x - starX;
    const deltaY = mousePosition.y - starY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const radius = 600;

    if (distance < radius) {
      const force = 1 - distance / radius;
      springX.set(deltaX * force * 0.5);
      springY.set(deltaY * force * 0.5);
    } else {
      springX.set(0);
      springY.set(0);
    }
  }, [containerRef, mousePosition, reducedMotion, springX, springY, star]);

  return (
    <motion.div
      suppressHydrationWarning
      className="absolute rounded-full bg-foreground"
      style={{
        top: star.top,
        left: star.left,
        width: star.size,
        height: star.size,
        x: springX,
        y: springY
      }}
      initial={{ opacity: 0 }}
      animate={reducedMotion ? { opacity: 0.45 } : { opacity: [0, 1, 0] }}
      transition={
        reducedMotion
          ? undefined
          : {
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay
            }
      }
    />
  );
}

function InteractiveStarfield({
  mousePosition,
  containerRef
}: {
  mousePosition: { x: number | null; y: number | null };
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden">
      {Array.from({ length: STAR_COUNT }).map((_, index) => (
        <Star
          key={`star-${index}`}
          index={index}
          mousePosition={mousePosition}
          containerRef={containerRef}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      ))}
    </div>
  );
}

export function PricingSection({
  plans,
  title = "Simple, Transparent Pricing",
  description = "Choose the plan that's right for you. All plans include our core features and support.",
  id,
  className
}: PricingSectionProps) {
  const [isMonthly, setIsMonthly] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState<{
    x: number | null;
    y: number | null;
  }>({ x: null, y: null });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = event;
    setMousePosition({ x: clientX, y: clientY });
  };

  return (
    <PricingContext.Provider value={{ isMonthly, setIsMonthly }}>
      <section
        id={id}
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMousePosition({ x: null, y: null })}
        className={cn(
          "dark relative w-full overflow-hidden bg-background py-20 text-foreground sm:py-24",
          className
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.22),transparent_28%),radial-gradient(circle_at_78%_22%,rgba(14,165,233,0.16),transparent_30%),linear-gradient(180deg,#020617_0%,#050505_55%,#020617_100%)]" />
        <InteractiveStarfield
          mousePosition={mousePosition}
          containerRef={containerRef}
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6">
          <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center">
            <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
              {title}
            </h2>
            <p className="text-lg leading-8 text-muted-foreground whitespace-pre-line">
              {description}
            </p>
          </div>

          <PricingToggle />

          <div className="mt-12 grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
            {plans.map((plan, index) => (
              <PricingCard key={plan.name} plan={plan} index={index} />
            ))}
          </div>
        </div>
      </section>
    </PricingContext.Provider>
  );
}

function PricingToggle() {
  const { isMonthly, setIsMonthly } = useContext(PricingContext);
  const monthlyBtnRef = useRef<HTMLButtonElement>(null);
  const annualBtnRef = useRef<HTMLButtonElement>(null);
  const [pillStyle, setPillStyle] = useState<CSSProperties>({});

  useEffect(() => {
    const updatePill = () => {
      const btnRef = isMonthly ? monthlyBtnRef : annualBtnRef;

      if (btnRef.current) {
        setPillStyle({
          width: btnRef.current.offsetWidth,
          transform: `translateX(${btnRef.current.offsetLeft}px)`
        });
      }
    };

    updatePill();
    window.addEventListener("resize", updatePill);

    return () => window.removeEventListener("resize", updatePill);
  }, [isMonthly]);

  const handleToggle = (monthly: boolean) => {
    if (isMonthly === monthly) return;
    setIsMonthly(monthly);

    if (!monthly) {
      const rect = annualBtnRef.current?.getBoundingClientRect();
      if (!rect) return;

      const originX = (rect.left + rect.width / 2) / window.innerWidth;
      const originY = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 80,
        spread: 80,
        origin: { x: originX, y: originY },
        colors: [
          "hsl(var(--primary))",
          "hsl(var(--background))",
          "hsl(var(--accent))"
        ],
        ticks: 300,
        gravity: 1.2,
        decay: 0.94,
        startVelocity: 30
      });
    }
  };

  return (
    <div className="flex justify-center">
      <div className="relative flex w-fit items-center rounded-full border border-white/10 bg-white/8 p-1 shadow-2xl backdrop-blur-xl">
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full bg-primary p-1 shadow-[0_12px_32px_rgba(79,70,229,0.35)]"
          style={pillStyle}
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
        <button
          ref={monthlyBtnRef}
          onClick={() => handleToggle(true)}
          className={cn(
            "relative z-10 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-6",
            isMonthly
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          type="button"
        >
          Monthly
        </button>
        <button
          ref={annualBtnRef}
          onClick={() => handleToggle(false)}
          className={cn(
            "relative z-10 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-6",
            !isMonthly
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          type="button"
        >
          Annual
          <span
            className={cn(
              "hidden sm:inline",
              !isMonthly ? "text-primary-foreground/80" : ""
            )}
          >
            {" "}
            (Save 20%)
          </span>
        </button>
      </div>
    </div>
  );
}

function PricingCard({ plan, index }: { plan: PricingPlan; index: number }) {
  const { isMonthly } = useContext(PricingContext);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <motion.article
      initial={{ y: 50, opacity: 0 }}
      whileInView={{
        y: plan.isPopular && isDesktop ? -20 : 0,
        opacity: 1
      }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.6,
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay: index * 0.15
      }}
      className={cn(
        "relative flex min-h-[620px] flex-col rounded-lg bg-background/70 p-6 shadow-2xl backdrop-blur-sm transition-colors sm:p-8",
        plan.isPopular
          ? "border-2 border-primary shadow-[0_28px_90px_rgba(79,70,229,0.28)]"
          : "border border-border"
      )}
    >
      {plan.isPopular ? (
        <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
          <div className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5">
            <LucideStar
              className="size-4 fill-current text-primary-foreground"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-primary-foreground">
              Most Popular
            </span>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col text-center">
        <h3 className="text-xl font-semibold text-foreground">{plan.name}</h3>
        <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">
          {plan.description}
        </p>
        <div className="mt-6 flex items-baseline justify-center gap-x-1">
          <span className="text-5xl font-bold text-foreground">
            <NumberFlow
              value={isMonthly ? Number(plan.price) : Number(plan.yearlyPrice)}
              format={{
                style: "currency",
                currency: "USD",
                minimumFractionDigits: 0
              }}
              className="[font-variant-numeric:tabular-nums]"
            />
          </span>
          <span className="text-sm font-semibold leading-6 text-muted-foreground">
            / {plan.period}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {isMonthly ? "Billed monthly" : "Billed annually"}
        </p>

        <ul
          role="list"
          className="mt-8 space-y-3 text-left text-sm leading-6 text-muted-foreground"
        >
          {plan.features.map((feature) => (
            <li key={feature} className="flex gap-x-3">
              <Check
                className="h-6 w-5 flex-none text-primary"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          <Link
            href={plan.href}
            className={cn(
              buttonVariants({
                variant: plan.isPopular ? "premium" : "outline",
                size: "lg"
              }),
              "w-full"
            )}
          >
            {plan.buttonText}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
