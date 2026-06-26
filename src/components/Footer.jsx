import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, Globe, Video, Camera, Briefcase, Mail, Phone, MapPin, Heart } from 'lucide-react';
import './Footer.css';

const footerLinks = {
  Learn: [
    { label: 'Beginner (A1)', href: '/learn' },
    { label: 'Elementary (A2)', href: '/learn' },
    { label: 'Intermediate (B1)', href: '/learn' },
    { label: 'Advanced (C1)', href: '/learn' },
    { label: 'Expert (C2)', href: '/learn' },
  ],
  Practice: [
    { label: 'AI Tutor', href: '/ai-tutor' },
    { label: 'Speaking Practice', href: '/speaking' },
    { label: 'Writing Practice', href: '/writing' },
    { label: 'Pronunciation Lab', href: '/pronunciation' },
    { label: 'Grammar Course', href: '/grammar' },
  ],
  Prepare: [
    { label: 'Interview Prep', href: '/interview' },
    { label: 'IELTS Preparation', href: '/ielts' },
    { label: 'TOEFL Preparation', href: '/toefl' },
    { label: 'Vocabulary Builder', href: '/vocabulary' },
    { label: 'Daily Challenges', href: '/challenges' },
  ],
  Company: [
    { label: 'About Us', href: '/' },
    { label: 'Blog', href: '/' },
    { label: 'Careers', href: '/' },
    { label: 'Contact', href: '/' },
    { label: 'Press', href: '/' },
  ],
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-top-inner">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <div className="footer-logo-icon">
                <Brain size={20} />
              </div>
              <span className="footer-logo-text">
                English<span style={{ color: 'var(--primary-light)' }}>Master</span>
                <span className="gradient-text"> AI</span>
              </span>
            </Link>
            <p className="footer-tagline">
              The world's most intelligent English learning platform. Master English from A1 to C2 with the power of AI.
            </p>
            <div className="footer-socials">
              {[
                { Icon: Globe, href: '#', label: 'Website' },
                { Icon: Video, href: '#', label: 'YouTube' },
                { Icon: Camera, href: '#', label: 'Instagram' },
                { Icon: Briefcase, href: '#', label: 'LinkedIn' },
              ].map(({ Icon, href, label }) => (
                <a key={label} href={href} className="social-btn" aria-label={label}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <div className="footer-contact">
              <div className="contact-item">
                <Mail size={14} />
                <span>hello@englishmasterai.com</span>
              </div>
              <div className="contact-item">
                <Globe size={14} />
                <span>Available worldwide</span>
              </div>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="footer-col">
              <h4 className="footer-col-title">{category}</h4>
              <ul className="footer-links">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="footer-copy">
            © 2026 EnglishMaster AI. All rights reserved. Made with
            <Heart size={12} fill="#ef4444" color="#ef4444" style={{ margin: '0 0.25rem', display: 'inline' }} />
            for learners worldwide.
          </p>
          <div className="footer-legal">
            <Link to="/" className="footer-link">Privacy Policy</Link>
            <Link to="/" className="footer-link">Terms of Service</Link>
            <Link to="/" className="footer-link">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
