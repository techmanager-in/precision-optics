"use client";

import React from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ChevronUp,
  Instagram,
  Facebook,
  Twitter,
  ShieldCheck,
  Eye,
  Truck,
  RotateCcw,
  ArrowUpRight,
} from 'lucide-react';

interface FooterProps {
  onSelectCategory?: (category: string) => void;
  onSelectBrand?: (brandId: string) => void;
  onNavigate?: (page: 'home' | 'shop' | 'contact' | 'appointment' | 'wishlist' | 'about' | 'privacy' | 'cart') => void;
}

interface FooterLinkItem {
  label: string;
  href: string;
  badge?: string;
}

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Authorized Luxury Houses',
    subtitle: '100% genuine frames with brand warranty',
  },
  {
    icon: Eye,
    title: 'Zeiss Optical Laboratory',
    subtitle: 'Sub-micron Rx surfacing & lens fitting',
  },
  {
    icon: Truck,
    title: 'Insured Pan-India Transit',
    subtitle: 'Complimentary tracked boutique delivery',
  },
  {
    icon: RotateCcw,
    title: '7-Day Easy Exchange',
    subtitle: 'Personalized concierge support & care',
  },
];

const CLIENT_SERVICE_LINKS: FooterLinkItem[] = [
  { label: 'Book Clinical Eye Exam', href: '/appointment' },
  { label: 'My Account & Orders', href: '/account' },
  { label: 'Explore Full Catalog', href: '/shop' },
  { label: 'Shopping Bag & Rx', href: '/cart' },
  { label: 'Customer Concierge', href: '/contact' },
  { label: 'Privacy & Return Policy', href: '/privacy-policy' },
];

const BOUTIQUE_LINKS: FooterLinkItem[] = [
  { label: 'About Precision Optics', href: '/about-us' },
  { label: 'Sec 104 • JMD Arcade', href: '/appointment' },
  { label: 'Sec 75 • Spectrum Metro', href: '/appointment' },
  { label: 'Sec 76 • Crystal Homes', href: '/appointment' },
  { label: 'Gaur City 2 • Mahagun', href: '/appointment' },
  { label: 'Store Directory & Hours', href: '/contact' },
];

const LUXURY_HOUSE_LINKS: FooterLinkItem[] = [
  { label: 'Cartier', href: '/shop?brand=Cartier' },
  { label: 'Maybach Eyewear', href: '/shop?brand=Maybach' },
  { label: 'Lindberg Titanium', href: '/shop?brand=Lindberg' },
  { label: 'Gucci', href: '/shop?brand=Gucci' },
  { label: 'GAST Milan', href: '/shop?brand=GAST' },
  { label: 'Ray-Ban', href: '/shop?brand=Ray-Ban' },
];

const EYEGLASSES_LINKS: FooterLinkItem[] = [
  { label: "Men's Eyeglasses", href: '/shop?category=eyeglasses&gender=men' },
  { label: "Women's Eyeglasses", href: '/shop?category=eyeglasses&gender=women' },
  { label: 'Rimless & Minimalist', href: '/shop?category=eyeglasses&rim=rimless' },
  { label: 'Titanium Ultra-Light', href: '/shop?category=eyeglasses&material=titanium' },
  { label: 'Meta AI Smart Glasses', href: '/shop?category=meta-smart' },
  { label: 'All Eyeglasses', href: '/shop?category=eyeglasses' },
];

const SUNGLASSES_LINKS: FooterLinkItem[] = [
  { label: "Men's Sunglasses", href: '/shop?category=sunglasses&gender=men' },
  { label: "Women's Sunglasses", href: '/shop?category=sunglasses&gender=women' },
  { label: 'Aviator & Pilot', href: '/shop?category=sunglasses&shape=aviator' },
  { label: 'Square & Wayfarer', href: '/shop?category=sunglasses&shape=square' },
  { label: 'Round & Geometric', href: '/shop?category=sunglasses&shape=round' },
  { label: 'All Sunglasses', href: '/shop?category=sunglasses' },
];

const CONTACT_LENS_LINKS: FooterLinkItem[] = [
  { label: 'Bausch & Lomb', href: '/shop?category=contact-lenses' },
  { label: 'Acuvue Oasys & 1-Day', href: '/shop?category=contact-lenses' },
  { label: 'CooperVision Biofinity', href: '/shop?category=contact-lenses' },
  { label: 'Alcon Dailies & Total', href: '/shop?category=contact-lenses' },
  { label: 'All Contact Lenses', href: '/shop?category=contact-lenses' },
];

export const Footer: React.FC<FooterProps> = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const columns: { title: string; links: FooterLinkItem[] }[] = [
    { title: 'CLIENT SERVICES', links: CLIENT_SERVICE_LINKS },
    { title: 'OUR BOUTIQUES', links: BOUTIQUE_LINKS },
    { title: 'LUXURY HOUSES', links: LUXURY_HOUSE_LINKS },
    { title: 'EYEGLASSES', links: EYEGLASSES_LINKS },
    { title: 'SUNGLASSES', links: SUNGLASSES_LINKS },
    { title: 'CONTACT LENSES', links: CONTACT_LENS_LINKS },
  ];

  return (
    <footer className="bg-[#2A1E17] text-[#FAF7F2] border-t border-[#3D2C22] font-sans relative">
      {/* Top Clinical & Service Trust Pillars */}
      <div className="bg-[#221812] border-b border-[#3D2C22]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#34261E] border border-[#49362B] flex items-center justify-center shrink-0 text-[#E59B62]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wide text-[#FAF7F2]">
                      {pillar.title}
                    </h3>
                    <p className="text-[11px] text-[#B9AA9D] mt-0.5 leading-snug">
                      {pillar.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-8 space-y-10">
        {/* Top Brand Statement & Concierge CTA */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#3D2C22]">
          <div className="space-y-2">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <span className="text-2xl font-black font-serif tracking-wider uppercase text-white group-hover:text-[#FAF3EB] transition-colors">
                PRECISION
              </span>
              <span className="text-2xl font-extrabold font-sans tracking-tight text-[#C86A28]">
                OPTICS
              </span>
            </Link>
            <p className="text-xs sm:text-[13px] text-[#C4B6AA] max-w-xl leading-relaxed">
              Clinical Optometry &amp; Authorized Luxury Eyewear Atelier across Delhi NCR — offering bespoke Zeiss vision care, architectural titanium frames, and curated international eyewear houses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/appointment"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C86A28] hover:bg-[#D9772F] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow-md"
            >
              <span>Book Eye Exam</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#36271F] hover:bg-[#443127] text-[#FAF7F2] border border-[#4E392D] text-xs font-bold uppercase tracking-wider transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E59B62]" />
              <span>Our Boutiques</span>
            </Link>
          </div>
        </div>

        {/* 6 Column Sitemap Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-8">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-bold text-xs text-[#E59B62] tracking-[0.12em] uppercase mb-4 font-serif">
                {col.title}
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#C4B6AA]">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 hover:text-white transition-colors leading-snug"
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-[#C86A28]/20 text-[#E59B62] border border-[#C86A28]/30">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact Details & Socials Strip */}
        <div className="pt-8 border-t border-[#3D2C22] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Verified Concierge & Flagship Boutique Details */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#C4B6AA]">
            <a
              href="mailto:concierge@precisionoptics.in"
              className="inline-flex items-center gap-2 hover:text-white transition-colors"
            >
              <Mail className="w-4 h-4 text-[#C86A28] shrink-0" />
              <span>concierge@precisionoptics.in</span>
            </a>

            <a
              href="tel:+919910297515"
              className="inline-flex items-center gap-2 hover:text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-[#C86A28] shrink-0" />
              <span>+91 99102 97515 / +91 98100 12345</span>
            </a>

            <div className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C86A28] shrink-0" />
              <span>JMD Arcade, B-101, Sector 104, Noida, UP 201304</span>
            </div>

            <div className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C86A28] shrink-0" />
              <span>Daily: 10:30 AM – 09:00 PM</span>
            </div>
          </div>

          {/* Social Links & Scroll-to-Top */}
          <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-[#B9AA9D]">Follow us:</span>
              <div className="flex items-center gap-2">
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#36271F] hover:bg-[#C86A28] text-white flex items-center justify-center transition-all border border-[#4E392D]"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#36271F] hover:bg-[#C86A28] text-white flex items-center justify-center transition-all border border-[#4E392D]"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#36271F] hover:bg-[#C86A28] text-white flex items-center justify-center transition-all border border-[#4E392D]"
                  aria-label="Twitter / X"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="w-9 h-9 rounded-full bg-[#FAF7F2] text-[#2A1E17] flex items-center justify-center shadow-md hover:bg-[#C86A28] hover:text-white transition-all hover:scale-105 cursor-pointer"
              aria-label="Scroll to top"
              title="Back to top"
            >
              <ChevronUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#221812] border-t border-[#3D2C22]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:pr-24 lg:pr-28 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#9E8E80]">
          <p>
            © {new Date().getFullYear()} Precision Optics. All Rights Reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-[#FAF7F2] transition-colors">
              Privacy Policy
            </Link>
            <span className="text-[#4E392D]">|</span>
            <Link href="/contact" className="hover:text-[#FAF7F2] transition-colors">
              Boutique Support
            </Link>
            <span className="text-[#4E392D]">|</span>
            <Link href="/admin" className="hover:text-[#FAF7F2] transition-colors">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
