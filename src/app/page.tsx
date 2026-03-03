import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Scissors, MapPin, Clock, Star, Calendar } from 'lucide-react';

export default async function Home() {
  const services = await prisma.service.findMany({
    orderBy: { price: 'asc' },
  });

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-amber-500 selection:text-zinc-950">
      {/* Navigation */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur fixed w-full z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tighter">
            <Scissors className="w-6 h-6 text-amber-500" />
            <span>GENTLEMAN'S CUT</span>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium">
            <a href="#services" className="hover:text-amber-500 transition-colors">Services</a>
            <a href="#info" className="hover:text-amber-500 transition-colors">Info</a>
            <Link
              href="/book"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-full transition-colors"
            >
              Book Now
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/barbershop_hero_bg_1770568015380.png"
            alt="Barbershop Atmosphere"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/20 via-zinc-950/80 to-zinc-950" />
        </div>

        <div className="container mx-auto px-4 relative z-10 text-center space-y-8 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-500 mb-4 backdrop-blur-sm animate-pulse">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="uppercase tracking-widest text-[10px]">Premium Grooming Experience</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white leading-[0.9]">
            ELEVATE YOUR<br />
            <span className="text-amber-500">SIGNATURE.</span>
          </h1>
          <p className="text-zinc-400 text-xl md:text-2xl font-light max-w-2xl mx-auto leading-relaxed">
            Where tradition meets modern mastery. Precision engineering for the contemporary gentleman.
          </p>
          <div className="pt-10 flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/book"
              className="group relative px-10 py-5 bg-amber-600 hover:bg-amber-500 text-white text-lg font-bold rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(245,158,11,0.5)]"
            >
              <div className="absolute inset-0 w-full h-full bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <div className="relative flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Book Your Cut
              </div>
            </Link>
            <a href="#services" className="text-zinc-400 hover:text-white transition-colors font-medium border-b border-zinc-800 hover:border-amber-500 pb-1">
              View Our Menu
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30">
          <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-amber-500 to-transparent" />
          <span className="text-[10px] uppercase tracking-[0.2em]">Explore</span>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-32 relative bg-zinc-950">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Our Services</h2>
              <p className="text-zinc-500 text-lg max-w-md">The master's touch in every stroke. Select your path to excellence.</p>
            </div>
            <div className="h-[1px] flex-1 bg-zinc-900 mx-12 hidden md:block mb-6" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((service: { id: string; name: string; price: any; durationMin: number; }) => (
              <div key={service.id} className="group p-8 rounded-3xl bg-zinc-900/40 border border-zinc-800/50 hover:border-amber-500/30 transition-all hover:bg-zinc-900 flex flex-col h-full">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800 group-hover:bg-amber-500/10 flex items-center justify-center transition-colors mb-8">
                  <Scissors className="w-6 h-6 text-zinc-500 group-hover:text-amber-500 transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-zinc-100 mb-2">{service.name}</h3>
                <div className="flex items-center gap-2 text-zinc-500 text-sm mb-auto">
                  <Clock className="w-4 h-4" />
                  <span>{service.durationMin} mins</span>
                </div>
                <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-between items-center">
                  <span className="text-2xl font-black text-amber-500">
                    ${Number(service.price).toFixed(0)}
                  </span>
                  <Link href="/book" className="text-sm font-semibold text-zinc-400 group-hover:text-white transition-colors">
                    Book Now →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section id="info" className="py-24 border-t border-zinc-900 bg-zinc-950">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-zinc-900 rounded-lg text-amber-500">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Location</h3>
                <p className="text-zinc-400">123 Barber Street<br />New York, NY 10012</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-zinc-900 rounded-lg text-amber-500">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Hours</h3>
                <p className="text-zinc-400">Mon - Fri: 9am - 8pm<br />Sat: 10am - 6pm<br />Sun: Closed</p>
              </div>
            </div>
          </div>

          <div className="h-64 bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-800">
            <p className="text-zinc-500">Map Integration Placeholder</p>
          </div>
        </div>
      </section>

      <footer className="py-8 bg-black text-center text-zinc-600 text-sm">
        &copy; {new Date().getFullYear()} Gentleman's Cut. All rights reserved.
      </footer>
    </main>
  );
}
