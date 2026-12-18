import React from 'react';

export default function PrivacyPolicy() {
  const sections = [
    {
      title: 'Information we collect',
      text: 'We collect the information needed to provide secure money movement services, including your name, email, phone number, profile details, KYC documents when applicable, transaction history, and account activity related to your use of the platform.'
    },
    {
      title: 'How we use your data',
      text: 'We use your data to create and maintain your account, validate transactions, prevent fraud, deliver customer support, improve platform performance, and meet legal and regulatory requirements.'
    },
    {
      title: 'Security',
      text: 'We use layered security controls such as encrypted transport, account verification, secure storage practices, and two-factor authentication to protect your financial information.'
    },
    {
      title: 'Sharing of information',
      text: 'We do not sell personal data. We may share information with payment partners, fraud-prevention systems, and compliance service providers only when required to operate the service securely and legally.'
    },
    {
      title: 'Your rights',
      text: 'You can access and update your account information, request the correction of inaccurate data, and ask for information about how your data is processed. You may also contact us to withdraw marketing consent where applicable.'
    }
  ];

  return (
    <div className="legal-page" style={{ maxWidth: '1000px', margin: '4rem auto', padding: '0', overflow: 'hidden' }}>
      <div style={{ background: 'var(--sz-navy)', color: 'var(--white)', padding: '3rem 2rem', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '2.8rem' }}>Privacy Policy</h1>
      </div>

      <div style={{ padding: '2.5rem 2rem 3rem' }}>
        <p style={{ color: 'var(--sz-text-light)', marginBottom: '2rem' }}>
          At Shanzzpay, protecting your privacy is a core part of our financial platform. This policy explains how we collect, use, store, and protect personal information.
        </p>

        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {sections.map((section) => (
            <div key={section.title} style={{ border: '1px solid var(--sz-border)', borderRadius: '14px', padding: '1.5rem', background: 'var(--sz-gray-bg)' }}>
              <h3 style={{ margin: '0 0 0.75rem', color: 'var(--sz-navy)', fontSize: '1.2rem' }}>{section.title}</h3>
              <p style={{ margin: 0, color: 'var(--sz-text-light)', lineHeight: 1.75 }}>{section.text}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--sz-border)', paddingTop: '1.5rem' }}>
          <h3 style={{ color: 'var(--sz-navy)', marginBottom: '0.75rem' }}>Contact</h3>
          <p style={{ margin: 0, color: 'var(--sz-text-light)' }}>
            If you have any questions about this policy, please contact us through the support section or our contact page.
          </p>
        </div>
      </div>
    </div>
  );
}
