import type { CertificateItem } from './types';

/**
 * Verified Oracle certificates using the exact original uploaded PDF files.
 * Do NOT alter titles, issuers, dates, IDs, or replace the PDFs.
 */
export const CERTIFICATIONS_DATA: CertificateItem[] = [
  {
    id: 'oracle-java-se11',
    title: 'Oracle Certified Professional: Java SE 11 Developer',
    shortTitle: 'Java SE 11 Developer',
    badgeTier: 'Professional',
    issuer: 'Oracle University',
    issuedDate: 'November 20, 2024',
    certificateId: '100929971OCPJSE11',
    signatory: 'Damien Carey',
    signatoryTitle: 'Senior Vice President, Oracle University',
    pdfPath: '/assets/certificates/oracle-java-se11.pdf',
    description:
      'Original Oracle Corporation Certificate of Recognition awarding Dharani Nivash the Oracle Certified Professional: Java SE 11 Developer credential.',
  },
  {
    id: 'oracle-database-sql',
    title: 'Oracle Database SQL Certified Specialist',
    shortTitle: 'Database SQL Specialist',
    badgeTier: 'Specialist',
    issuer: 'Oracle University',
    issuedDate: 'November 12, 2024',
    certificateId: '100929971OCSSQL12C',
    signatory: 'Damien Carey',
    signatoryTitle: 'Senior Vice President, Oracle University',
    pdfPath: '/assets/certificates/oracle-database-sql.pdf',
    description:
      'Original Oracle Corporation Certificate of Recognition awarding Dharani Nivash the Oracle Database SQL Certified Specialist credential.',
  },
];
