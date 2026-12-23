import { useLanguageStore } from '../store';
import translations from '../translations';
import { EnquiryDialog } from './EnquiryDialog';

interface RequestPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageName: string;
  price: string;
}

export function RequestPackageModal({ isOpen, onClose, packageName, price }: RequestPackageModalProps) {
  const { language } = useLanguageStore();
  const t = translations[language].api.requestModal;

  return (
    <EnquiryDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`${t.title} ${packageName}`}
      form="Request package"
      extra={{ selected_package: packageName, package_price: price }}
    />
  );
}
