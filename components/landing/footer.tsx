import {
  AtSign,
  BookOpen,
  Code2,
  Link
} from "lucide-react";

const footerGroups = [
  {
    title: "Product",
    links: ["Features", "Workflow", "Pricing", "Dashboard"]
  },
  {
    title: "Resources",
    links: ["Blog", "Help Center", "Changelog"]
  },
  {
    title: "Legal",
    links: ["Privacy Policy", "Terms"]
  }
];

const socialLinks = [
  { label: "GitHub", icon: Code2 },
  { label: "LinkedIn", icon: Link },
  { label: "X", icon: AtSign }
];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white py-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[1.2fr_2fr] lg:px-8">
        <div>
          <a href="#" className="flex items-center gap-2 font-bold text-zinc-950">
            <span className="flex size-9 items-center justify-center rounded-lg bg-zinc-950 text-white">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <span>ReviewlyAI</span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-6 text-zinc-500">
            AI-powered reviewer generation for students and self-learners.
          </p>
          <div className="mt-6 flex gap-2">
            {socialLinks.map((social) => {
              const Icon = social.icon;

              return (
                <a
                  key={social.label}
                  href="#"
                  aria-label={social.label}
                  className="flex size-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-bold text-zinc-950">{group.title}</h2>
              <div className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <a
                    key={link}
                    href="#"
                    className="block text-sm font-medium text-zinc-500 transition hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
