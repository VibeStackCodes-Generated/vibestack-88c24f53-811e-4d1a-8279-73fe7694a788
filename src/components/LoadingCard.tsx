import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoadingCard() {
  return (
    <Card className="bg-card/40 backdrop-blur-sm border-border/30 p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <Skeleton className="h-5 w-28 mb-2" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
      <Skeleton className="h-10 w-20 mb-2" />
      <Skeleton className="h-4 w-24 mb-4" />
      <Skeleton className="h-3 w-32 mb-3" />
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-18" />
        <Skeleton className="h-4 w-14" />
      </div>
    </Card>
  );
}
