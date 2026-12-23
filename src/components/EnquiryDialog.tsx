import { FormEvent, Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { CheckCircle2, X } from 'lucide-react';
import { useCopy } from '../copy';
import { useLanguageStore } from '../store';
import translations from '../translations';
import { trackForm } from '../lib/analytics';
import { CONTACT_EMAIL } from '../lib/config';
import { emptyEnquiry, Enquiry, useEnquiry } from '../lib/enquiry';

interface EnquiryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  form: string; // name in the statistics
  extra: Record<string, string>;
  children?: ReactNode;
}

const inputClass =
  'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500';

export function EnquiryDialog({ isOpen, onClose, title, form, extra, children }: EnquiryDialogProps) {
  const { language } = useLanguageStore();
  const t = translations[language].api.requestModal;
  const c = useCopy().form;
  const [data, setData] = useState<Enquiry>(emptyEnquiry);
  const { state, send, reset } = useEnquiry(form);
  const started = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    started.current = false;
    trackForm(form, 'opened');
  }, [isOpen, form]);

  const change = (name: keyof Enquiry, value: string) => {
    if (!started.current) {
      started.current = true;
      trackForm(form, 'started');
    }
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void send(data, extra);
  };

  const afterClose = () => {
    if (state === 'sent') setData(emptyEnquiry);
    reset();
  };

  const field = (name: keyof Enquiry, label: string, type: string, autoComplete: string, required = true) => (
    <label className="block text-sm font-medium text-gray-700">
      {label}
      <input
        type={type}
        name={name}
        autoComplete={autoComplete}
        required={required}
        value={data[name]}
        onChange={(e) => change(name, e.target.value)}
        className={inputClass}
      />
    </label>
  );

  return (
    <Transition appear show={isOpen} as={Fragment} afterLeave={afterClose}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="relative w-full max-w-md rounded-2xl bg-white p-6 text-left shadow-xl">
                <Dialog.Title as="h3" className="mb-4 pr-8 text-lg font-medium leading-6 text-gray-900">
                  {title}
                </Dialog.Title>
                <button type="button" onClick={onClose} aria-label={c.close} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>

                {state === 'sent' ? (
                  <div className="py-6 text-center" role="status">
                    <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-emerald-600" />
                    <p className="text-lg font-semibold text-gray-900">{c.sentTitle}</p>
                    <p className="mt-1 text-gray-600">{c.sentText}</p>
                    <button type="button" onClick={onClose} className="btn-primary mt-6">
                      {c.close}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submit} className="space-y-4">
                    {field('companyName', t.companyName, 'text', 'organization')}
                    {field('contactName', t.contactName, 'text', 'name')}
                    {field('email', t.email, 'email', 'email')}
                    {field('phone', t.phone, 'tel', 'tel', false)}
                    {children}
                    <label className="block text-sm font-medium text-gray-700">
                      {t.message}
                      <textarea name="message" rows={4} value={data.message} onChange={(e) => change('message', e.target.value)} className={inputClass} />
                    </label>
                    {state === 'failed' && (
                      <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                        {c.failed}{' '}
                        <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium underline">
                          {CONTACT_EMAIL}
                        </a>
                        .
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={state === 'sending'}
                      className="w-full rounded-md bg-primary-600 px-4 py-2 text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60"
                    >
                      {state === 'sending' ? c.sending : t.submit}
                    </button>
                  </form>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
