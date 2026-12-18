import React from 'react';

export default function Terms() {
  const sections = [
    {
      title: 'Service overview',
      text: 'Shanzzpay provides digital payment and money movement services. By using our platform, you agree to conduct transactions in compliance with applicable local and international laws.'
    },
    {
      title: 'Account responsibility',
      text: 'You are responsible for keeping your login credentials, device access, and verification methods secure. Any unauthorized activity on your account must be reported immediately.'
    },
    {
      title: 'Payments and fees',
      text: 'Transfers may be subject to processing and service fees depending on the mode of transfer, currency, and destination country. Fees will be disclosed before the transaction is completed.'
    },
    {
      title: 'Processing times',
      text: 'Payment times depend on transfer type, destination, verification status, and network conditions. Shanzzpay will use reasonable efforts to complete transactions promptly but cannot guarantee instant processing in all cases.'
    },
    {
      title: 'Limitations and disputes',
      text: 'Shanzzpay is not a bank and does not guarantee payment completion in every scenario, especially where account details are incorrect or compliance checks fail. Users are responsible for providing accurate transfer information.'
    }
  ];

  return (
    <div className="legal-page" style={{ maxWidth: '1000px', margin: '4rem auto', padding: '0', overflow: 'hidden' }}>
      <div style={{ background: 'var(--sz-navy)', color: 'var(--white)', padding: '3rem 2rem', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '2.8rem' }}>Terms & Conditions</h1>
      </div>

      <div style={{ padding: '2.5rem 2rem 3rem' }}>
        <p style={{ color: 'var(--sz-text-light)', marginBottom: '2rem' }}>
          By accessing or using Shanzzpay, you agree to the terms below. These terms are designed to ensure secure, transparent, and compliant financial activity.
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
          <h3 style={{ color: 'var(--sz-navy)', marginBottom: '0.75rem' }}>Modifications</h3>
          <p style={{ margin: 0, color: 'var(--sz-text-light)' }}>
            We may update these terms from time to time. Continued use of the platform after changes are posted constitutes acceptance of the revised terms.
          </p>
        </div>
      </div>
    </div>
  );
}
