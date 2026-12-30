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
