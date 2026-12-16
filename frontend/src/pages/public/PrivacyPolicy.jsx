import React from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaShieldAlt, FaFileContract, FaCookieBite } from 'react-icons/fa';
import privacyPolicyMd from '../../legal/PRIVACY_POLICY.md?raw';
import termsOfServiceMd from '../../legal/TERMS_OF_SERVICE.md?raw';
import cookiesPolicyMd from '../../legal/COOKIES_POLICY.md?raw';
import LandingNavbar from '../../components/submenu/LandingNavbar';

const LEGAL_DOCS = {
  privacy: {
    label: 'Privacy Policy',
    path: '/privacy',
    icon: FaShieldAlt,
    content: privacyPolicyMd,
  },
  terms: {
    label: 'Terms & Fair Use',
    path: '/terms',
    icon: FaFileContract,
    content: termsOfServiceMd,
  },
  cookies: {
    label: 'Cookies Policy',
    path: '/cookies',
    icon: FaCookieBite,
    content: cookiesPolicyMd,
  },
};

export default function PrivacyPolicy({ docType = 'privacy' }) {
  const navigate = useNavigate();
  const activeDoc = LEGAL_DOCS[docType] || LEGAL_DOCS.privacy;

  return (
    <div className="min-h-screen bg-[#071320] text-white overflow-x-hidden selection:bg-[#00c3ff]/30 selection:text-white">
      <LandingNavbar />

      <div className="pt-24 pb-16 px-6 lg:px-24 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-[#00c3ff] hover:text-white transition-colors font-bold uppercase tracking-widest text-sm cursor-pointer"
            >
              <FaArrowLeft /> Back
            </button>

            <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#0e0c1d] border border-white/10">
              {Object.entries(LEGAL_DOCS).map(([key, doc]) => {
                const Icon = doc.icon;
                const isActive = key === docType;
                return (
                  <button
                    key={key}
                    onClick={() => navigate(doc.path)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-[#00c3ff] text-slate-950 font-black'
                        : 'text-[#a0a0a0] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon />
                    <span>{doc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#0e0c1d] border border-white/10 rounded-3xl p-8 lg:p-12 shadow-2xl markdown-body">
            <ReactMarkdown>{activeDoc.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
