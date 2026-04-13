import { Spinner } from '@/components/ui/Spinner';

export default function Loading() {
  return (
    <div className="w-full max-w-sm flex items-center justify-center py-20">
      <Spinner size="md" />
    </div>
  );
}
