import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cmsService } from '../../services/cmsService';

const SITE_URL = 'https://murtihub.co.in';
const SITE_NAME = 'MurtiHub Technologies';
const DEFAULT_DESC =
  'MurtiHub Technologies builds AI/ML solutions, web platforms and digital systems for businesses and public sector organisations in India.';

// Per-route title & description. Pages not listed fall back to the defaults.
const ROUTE_META = {
  '/': { title: `${SITE_NAME} | AI, ML & Digital Engineering`, description: DEFAULT_DESC },
  '/about': { title: `About Us | ${SITE_NAME}`, description: 'Company overview, journey, team and values of MurtiHub Technologies.' },
  '/services': { title: `Services | ${SITE_NAME}`, description: 'AI/ML development, generative AI, document AI, analytics, integration, web development and support services.' },
  '/projects': { title: `Projects & Case Studies | ${SITE_NAME}`, description: 'Projects and case studies delivered by MurtiHub Technologies.' },
  '/leadership': { title: `Leadership | ${SITE_NAME}`, description: 'The leadership team of MurtiHub Technologies.' },
  '/company': { title: `Company Information | ${SITE_NAME}`, description: 'Registration, tax and statutory details of MurtiHub Technologies.' },
  '/compliance': { title: `Certifications & Compliance | ${SITE_NAME}`, description: 'Certifications, registrations and compliance policies of MurtiHub Technologies.' },
  '/partners': { title: `Partners & Products | ${SITE_NAME}`, description: 'MurtiHub Technologies partners, including MakeOnward, and products such as Laxaya AI.' },
  '/contact': { title: `Contact | ${SITE_NAME}`, description: 'Contact MurtiHub Technologies for projects, partnerships and procurement enquiries.' },
};

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

// Organization structured data built only from admin-entered company details.
function buildOrgSchema(company, brand) {
  const c = company || {};
  const filled = (v) => typeof v === 'string' && v.trim() !== '';
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand?.companyName || SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/MHLOGO.png`,
  };
  if (filled(c.legalName)) schema.legalName = c.legalName;
  if (filled(c.officialEmail)) schema.email = c.officialEmail;
  else if (filled(brand?.email)) schema.email = brand.email;
  if (filled(c.officialPhone)) schema.telephone = c.officialPhone;
  if (filled(c.gstin)) schema.taxID = c.gstin;
  if (filled(c.llpin)) schema.identifier = { '@type': 'PropertyValue', propertyID: 'LLPIN', value: c.llpin };
  if (filled(c.registeredAddress)) {
    schema.address = { '@type': 'PostalAddress', streetAddress: c.registeredAddress.replace(/\s*\n\s*/g, ', '), addressCountry: 'IN' };
  }
  return schema;
}

export default function SeoManager() {
  const { pathname } = useLocation();
  const [company, setCompany] = useState(cmsService.getCompanyProfile());
  const [brand, setBrand] = useState(cmsService.getBrand());

  useEffect(() => {
    const u1 = cmsService.subscribe('company_profile', setCompany);
    const u2 = cmsService.subscribe('brand', setBrand);
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/';
    const meta = ROUTE_META[path] || { title: SITE_NAME, description: DEFAULT_DESC };
    const url = `${SITE_URL}${path === '/' ? '' : path}`;
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', url);
    setCanonical(url);
  }, [pathname]);

  useEffect(() => {
    const id = 'org-jsonld';
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(buildOrgSchema(company, brand));
  }, [company, brand]);

  return null;
}
