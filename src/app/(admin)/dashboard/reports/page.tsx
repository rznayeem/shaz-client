import { getAdvancedReportsAction } from '@/actions/analyticsActions';
import { ReportsClient } from '@/components/dashboard/reports/reports-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Reports & Analytics | Admin Dashboard',
  description: 'Advanced business reports — revenue, profit, loss, trends, and performance analysis',
};

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    period?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    source?: string;
    paymentMethod?: string;
    district?: string;
  }>;
}) {
  const params = await searchParams;
  const period = params?.period || '30d';
  const { data } = await getAdvancedReportsAction({
    period,
    startDate: params?.startDate,
    endDate: params?.endDate,
    status: params?.status,
    source: params?.source,
    paymentMethod: params?.paymentMethod,
    district: params?.district,
  });

  return (
    <ReportsClient
      initialData={data}
      initialPeriod={period}
      initialFilters={{
        status: params?.status || 'ALL',
        source: params?.source || 'ALL',
        paymentMethod: params?.paymentMethod || 'ALL',
        district: params?.district || 'ALL',
        startDate: params?.startDate || '',
        endDate: params?.endDate || '',
      }}
    />
  );
}
