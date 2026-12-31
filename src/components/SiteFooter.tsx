import React from 'react';
import { Mail } from 'lucide-react';
import { SITE_TITLE } from '../data/experimentsRegistry';
import { CONTACT_EMAIL, CONTACT_MAILTO_HREF } from '../utils/feedbackSubmit';
import { useAppNavigate } from '../utils/navigationContext';
import { BrandLogo } from './BrandLogo';

interface SiteFooterProps {
  /** Optional formula line shown subtly above the footer on experiment pages */
  extraTopSlot?: React.ReactNode;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ extraTopSlot }) => {
  const navigate = useAppNavigate();

  const handleNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: 'home' | 'about' | 'contact',
    hash?: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate(route, hash);
  };

  return (
    <footer
      data-testid="site-footer"
      className="no-print border-t border-slate-800/90 bg-[#090e1a] mt-10"
    >
      {extraTopSlot && (
        <div className="border-b border-slate-800/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">{extraTopSlot}</div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 items-start">
          {/* Left column: site name + audience + browser-storage note + direct contact email */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5">
              <BrandLogo className="w-7 h-7 shrink-0" />
              <span className="text-sm sm:text-base font-semibold text-slate-100">
                {SITE_TITLE}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Built for Honours Physics students in Bangladesh
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your readings are saved in your browser
            </p>
            <p className="text-xs text-slate-400 leading-relaxed pt-0.5">
              <a
                href={CONTACT_MAILTO_HREF}
                data-testid="footer-email-link"
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-300 transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 shrink-0 text-amber-400/90" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            </p>

            {/* Developer identity & social links */}
            <div
              data-testid="footer-developer-block"
              className="pt-3 mt-2 border-t border-slate-800/70 space-y-2.5"
            >
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-medium text-slate-200 leading-snug">
                  Developed by{' '}
                  <span className="font-semibold text-amber-300/95">
                    MD MHAMUDUL HASAN PRODHAN
                  </span>
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Department of Physics, Gopalganj Science and Technology University
                </p>
              </div>

              <div
                aria-label="Developer social profiles"
                className="flex items-center gap-2.5 pt-0.5"
              >
                <a
                  href="https://www.facebook.com/mirazprodhan039"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook — MD MHAMUDUL HASAN PRODHAN"
                  title="Facebook"
                  data-testid="footer-social-facebook"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-800 bg-[#0d1424] text-slate-300 hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>

                <a
                  href="https://wa.me/8801700589022"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp — MD MHAMUDUL HASAN PRODHAN"
                  title="WhatsApp"
                  data-testid="footer-social-whatsapp"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-800 bg-[#0d1424] text-slate-300 hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.031 2C6.508 2 2.016 6.492 2.016 12.016c0 1.763.461 3.485 1.337 5.002L2 22l5.113-1.341a9.974 9.974 0 0 0 4.918 1.293h.004c5.522 0 10.015-4.492 10.015-10.016C22.05 6.492 17.554 2 12.031 2zm5.839 14.234c-.248.698-1.445 1.334-2.002 1.416-.515.076-1.184.108-1.911-.12-.441-.14-1.006-.328-1.73-.641-3.044-1.314-5.032-4.38-5.184-4.582-.152-.202-1.239-1.648-1.239-3.144 0-1.495.784-2.231 1.062-2.535.278-.304.607-.38.809-.38.203 0 .405.002.582.011.187.009.437-.071.684.522.253.607.861 2.099.937 2.251.076.152.126.329.025.531-.101.203-.152.329-.304.506-.152.177-.32.396-.456.532-.152.152-.31.316-.133.62.177.304.787 1.299 1.69 2.104 1.161 1.035 2.14 1.356 2.444 1.508.304.152.481.127.658-.076.177-.202.759-.886.962-1.189.202-.304.405-.253.683-.152.279.101 1.771.835 2.075.987.304.152.506.228.582.354.076.127.076.734-.172 1.432z" />
                  </svg>
                </a>

                <a
                  href="https://www.instagram.com/miraz.prodhan0"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram — MD MHAMUDUL HASAN PRODHAN"
                  title="Instagram"
                  data-testid="footer-social-instagram"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-800 bg-[#0d1424] text-slate-300 hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Links */}
          <div className="sm:justify-self-end space-y-2.5">
            <h2 className="text-xs sm:text-sm font-semibold text-slate-200">
              Links
            </h2>
            <nav
              aria-label="Footer links"
              className="flex flex-wrap sm:flex-col gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-400"
            >
              <a
                href="/"
                onClick={(e) => handleNav(e, 'home')}
                className="hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                Home
              </a>
              <a
                href="/about"
                onClick={(e) => handleNav(e, 'about')}
                className="hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                About
              </a>
              <a
                href="/contact"
                onClick={(e) => handleNav(e, 'contact')}
                className="hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                Contact
              </a>
              <a
                href="/contact#feedback"
                onClick={(e) => handleNav(e, 'contact', '#feedback')}
                className="hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                Feedback
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom centre copyright */}
        <div className="border-t border-slate-800/70 mt-7 pt-5 text-center text-xs font-mono text-slate-500">
          © 2026 Physics Lab BD
        </div>
      </div>
    </footer>
  );
};
