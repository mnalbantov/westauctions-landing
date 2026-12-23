import { useState } from 'react';
import { trackForm } from './analytics';
import { CONTACT_EMAIL } from './config';

export type Enquiry = {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  message: string;
};

export const emptyEnquiry: Enquiry = { companyName: '', contactName: '', email: '', phone: '', message: '' };

export type SendState = 'idle' | 'sending' | 'sent' | 'failed';

// Sends an enquiry form by email and reports its steps to the statistics (never its content).
export function useEnquiry(form: string) {
  const [state, setState] = useState<SendState>('idle');

  const send = async (enquiry: Enquiry, extra: Record<string, string>) => {
    setState('sending');
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: 'service_y9x738s',
          template_id: 'template_iy2ofgk',
          user_id: 'ekvraUa7xQHbKXrgK',
          template_params: {
            to_email: CONTACT_EMAIL,
            from_name: enquiry.contactName,
            company_name: enquiry.companyName,
            phone: enquiry.phone,
            message: enquiry.message,
            reply_to: enquiry.email,
            ...extra,
          },
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setState('sent');
      trackForm(form, 'sent');
    } catch (error) {
      console.error('Error sending enquiry:', error);
      setState('failed');
      trackForm(form, 'failed');
    }
  };

  return { state, send, reset: () => setState('idle') };
}
