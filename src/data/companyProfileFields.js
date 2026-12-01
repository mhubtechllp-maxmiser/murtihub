// ============================================================================
// COMPANY PROFILE — FIELD SCHEMA
// ============================================================================
// Shared by the public /company page and the admin editor.
// IMPORTANT: there are deliberately NO default values here. Every value shown
// on the public site must be entered by an admin from an official document
// (LLP Incorporation Certificate, GST certificate, Udyam certificate, etc.).
// Empty fields are hidden on the public site.
// ============================================================================

export const companyProfileSections = [
  {
    id: 'identity',
    title: 'Legal Identity',
    fields: [
      { key: 'legalName', label: 'Registered Legal Name', hint: 'Exactly as on the LLP Incorporation Certificate' },
      { key: 'brandName', label: 'Trade / Brand Name', hint: 'e.g. MurtiHub' },
      { key: 'entityType', label: 'Constitution of Business', hint: 'e.g. Limited Liability Partnership (LLP Act, 2008)' },
      { key: 'llpin', label: 'LLPIN', hint: 'LLP Identification Number, format AAA-1234', mono: true },
      { key: 'incorporationDate', label: 'Date of Incorporation', hint: 'As on the Incorporation Certificate, e.g. 12 March 2024' },
      { key: 'rocJurisdiction', label: 'Registrar of Companies (ROC)', hint: 'e.g. ROC Delhi' },
    ],
  },
  {
    id: 'tax',
    title: 'Tax & Statutory Registrations',
    fields: [
      { key: 'gstin', label: 'GSTIN', hint: '15-character GST number', mono: true },
      { key: 'pan', label: 'PAN (Entity)', hint: 'Entity PAN', mono: true },
      { key: 'tan', label: 'TAN', hint: 'Optional', mono: true },
    ],
  },
  {
    id: 'msme',
    title: 'MSME, Startup & Government Procurement',
    fields: [
      { key: 'udyam', label: 'Udyam Registration No.', hint: 'UDYAM-XX-00-0000000', mono: true },
      { key: 'udyamCategory', label: 'MSME Category', hint: 'Micro / Small / Medium, as on Udyam certificate' },
      { key: 'dpiit', label: 'DPIIT Startup Recognition No.', hint: 'DIPP number, if recognised', mono: true },
      { key: 'gemSellerId', label: 'GeM Seller / Service Provider ID', hint: 'If registered on GeM', mono: true },
    ],
  },
  {
    id: 'address',
    title: 'Offices & Contact',
    fields: [
      { key: 'registeredAddress', label: 'Registered Office Address', hint: 'As filed with MCA', multiline: true },
      { key: 'operationsAddress', label: 'Operations / Delivery Office', hint: 'Optional, if different', multiline: true },
      { key: 'officialEmail', label: 'Official Email' },
      { key: 'officialPhone', label: 'Official Phone' },
    ],
  },
];

export const emptyCompanyProfile = () => ({
  ...Object.fromEntries(
    companyProfileSections.flatMap((s) => s.fields.map((f) => [f.key, '']))
  ),
  partners: [],
});

export const MCA_MASTER_DATA_URL =
  'https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html';

export const hasValue = (v) => typeof v === 'string' ? v.trim() !== '' : v != null;
