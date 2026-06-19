import Link from "next/link";
import { Brain, Code2 } from "lucide-react";

const links = {
  Product: [
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    { href: "/dashboard", label: "Dashboard" },
  ],
  Legal: [
    { href: "#", label: "Privacy" },
    { href: "#", label: "Terms" },
  ],
  Resources: [
    { href: "#docs", label: "Docs" },
    { href: "#", label: "API" },
    { href: "https://github.com", label: "GitHub", external: true },
  ],
};

export function Footer() {
  return (
    <footer id="contact" className="border-t border-white/5 bg-[#080c14] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 md:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold gradient-text">NeuroFlow AI</span>
            </Link>
            <p className="mt-4 text-sm text-gray-500">
              Your AI workspace for the future. Built for productivity teams.
            </p>
          </div>
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="font-semibold text-white">{title}</h4>
              <ul className="mt-4 space-y-2">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      target={"external" in item ? "_blank" : undefined}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-purple-400"
                    >
                      {item.label === "GitHub" && <Code2 className="h-3 w-3" />}
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-white/5 pt-8 text-center text-sm text-gray-600">
          © {new Date().getFullYear()} NeuroFlow AI. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
