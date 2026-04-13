import { Suspense } from 'react';
import { Spinner } from '@/components/ui/Spinner';

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Spinner /></div>}>
      {children}
    </Suspense>
  );
}
