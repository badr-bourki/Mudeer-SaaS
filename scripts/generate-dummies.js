const fs = require('fs');
const path = require('path');

const pages = [
  'src/pages/auth/ForgotPasswordPage.tsx',
  'src/pages/auth/OnboardingPage.tsx',
  'src/pages/clients/ClientProfilePage.tsx',
  'src/pages/invoices/InvoiceDetailPage.tsx',
  'src/pages/invoices/InvoiceEditPage.tsx',
  'src/pages/reports/TVAReportPage.tsx',
  'src/pages/reports/ISReportPage.tsx',
  'src/pages/reports/AnnualReportPage.tsx',
  'src/pages/settings/CompanySettingsPage.tsx',
  'src/pages/settings/UserProfilePage.tsx',
  'src/pages/settings/BillingSettingsPage.tsx',
  'src/pages/NotFoundPage.tsx',
  'src/pages/TrialExpiredPage.tsx'
];

pages.forEach(p => {
  const fullPath = path.join('c:/Users/CG/OneDrive/Desktop/Mudeer', p);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  
  const componentName = path.basename(p, '.tsx');
  fs.writeFileSync(fullPath, `export default function ${componentName}() { return <div>${componentName}</div> }`);
});

console.log('Dummy pages created');
