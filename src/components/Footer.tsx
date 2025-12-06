import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="py-8" style={{ backgroundColor: '#0a171a' }}>
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm" style={{ color: '#efffa5' }}>
            © {new Date().getFullYear()} TechAccountingPro. All rights reserved.
          </div>

          <div className="flex gap-6">
            <a
              href="https://techaccountingpro.com/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm transition-colors duration-300 hover:opacity-80"
              style={{ color: '#efffa5' }}
            >
              Terms of Use
            </a>
            <a
              href="https://techaccountingpro.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm transition-colors duration-300 hover:opacity-80"
              style={{ color: '#efffa5' }}
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
