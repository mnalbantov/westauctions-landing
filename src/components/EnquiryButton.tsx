import { ReactNode, useState } from 'react';
import { GetStartedModal } from './GetStartedModal';

// A button that opens the enquiry form. `service`: 0 = API, 1 = website, 2 = extension.
export function EnquiryButton({ className, service = 0, children }: { className?: string; service?: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <GetStartedModal isOpen={open} onClose={() => setOpen(false)} service={service} />
    </>
  );
}
