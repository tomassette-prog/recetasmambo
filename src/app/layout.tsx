import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { categories } from "@/lib/recipes-data";
import Header from "@/components/Header";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Recetas Mambo · Miles de recetas para tu robot Cecotec Mambo",
  description:
    "Miles de recetas Mambo y recetas Cecotec para tu robot de cocina: Mambo Cooking Total Gourmet y Mambo Touch, con tiempos, temperaturas y velocidades convertidas.",
  metadataBase: new URL("https://recetasmambo.com"),
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Recetas Mambo",
    url: "https://recetasmambo.com",
  },
  other: {
    "pinterest-rich-pin": "true",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${roboto.variable} h-full antialiased`}>
      <head>
        <meta name="p:domain_verify" content="357d65755cb3404fd61f33139c400c5f" />
      </head>
      <body className="min-h-full flex flex-col" style={{ fontFamily: '"Roboto", "Helvetica Neue", Arial, sans-serif' }}>
        <GoogleAnalytics />
        <Header />

        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer style={{ background: "#23282A" }} className="text-gray-300 mt-auto">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-10 text-sm">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-base mb-3">
                <span className="text-xl">🍳</span> Recetas Mambo
              </div>
              <p className="text-gray-400 leading-relaxed">
                Recetas públicas de blogs de Thermomix adaptadas automáticamente a la Cecotec Mambo Cooking Total Gourmet.
              </p>
            </div>
            <div>
              <div className="text-white font-semibold mb-3">Categorías</div>
              <ul className="space-y-2">
                {categories.slice(0, 6).map((c) => (
                  <li key={c.slug}>
                    <Link href={`/categorias/${c.slug}`} className="text-gray-400 hover:text-white transition-colors">
                      {c.icono} {c.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-white font-semibold mb-3">Herramientas</div>
              <ul className="space-y-2">
                <li><Link href="/convertir" className="text-gray-400 hover:text-white transition-colors">Convertir Receta</Link></li>
                <li><Link href="/planificador" className="text-gray-400 hover:text-white transition-colors">Planificador de Menús</Link></li>
                <li><Link href="/recetas" className="text-gray-400 hover:text-white transition-colors">Todas las Recetas</Link></li>
                <li><Link href="/libro-de-recetas" className="text-gray-400 hover:text-white transition-colors">Libro de Recetas</Link></li>
                <li><Link href="/batch-cooking" className="text-gray-400 hover:text-white transition-colors">Batch Cooking</Link></li>
                <li><Link href="/recetas-vegetarianas" className="text-gray-400 hover:text-white transition-colors">Recetas Vegetarianas</Link></li>
                <li><Link href="/guias" className="text-gray-400 hover:text-white transition-colors">Guías Mambo</Link></li>
                <li><Link href="/modelos" className="text-gray-400 hover:text-white transition-colors">Recetas por Modelo</Link></li>
                <li><Link href="/categorias" className="text-gray-400 hover:text-white transition-colors">Explorar Categorías</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 text-center text-xs text-gray-500 py-5">
            <div className="mb-2 space-x-4">
              <Link href="/privacidad" className="hover:text-white transition-colors">Privacidad</Link>
              <Link href="/aviso-legal" className="hover:text-white transition-colors">Aviso Legal</Link>
              <Link href="/cookies" className="hover:text-white transition-colors">Cookies</Link>
              <a href="/feed.xml" className="hover:text-white transition-colors">RSS</a>
            </div>
            © {new Date().getFullYear()} Recetas Mambo — Recetas de Thermomix adaptadas a Mambo Cooking Total Gourmet.
          </div>
        </footer>
      </body>
    </html>
  );
}
