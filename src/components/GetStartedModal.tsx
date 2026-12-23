import { useState } from 'react';
import { useCopy } from '../copy';
import { EnquiryDialog } from './EnquiryDialog';

// Names used in the enquiry email, in the order of copy.form.services.
const SERVICES = ['API Access', 'Custom Website', 'Auction Extension'];

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
  service?: number;
}

export function GetStartedModal({ isOpen, onClose, service = 0 }: GetStartedModalProps) {
  const c = useCopy().form;
  const [selected, setSelected] = useState(service);

  return (
    <EnquiryDialog isOpen={isOpen} onClose={onClose} title={c.title} form="Get started" extra={{ selected_service: SERVICES[selected] }}>
      <label className="block text-sm font-medium text-gray-700">
        {c.service}
        <select
          value={selected}
          onChange={(e) => setSelected(Number(e.target.value))}
          className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          {c.services.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>
      </label>
    </EnquiryDialog>
  );
}
