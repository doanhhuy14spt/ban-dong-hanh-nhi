import { ReportDetailClient } from "@/components/parent/ReportDetailClient";

interface ReportPageProps {
  params: Promise<{
    id: string;
  }>;
}

/**
 * Tuân thủ Quy tắc Chống Lỗi Phiên bản #1 (MASTER BLUEPRINT 2.1):
 * Trên Next.js 16.4.2, tham số trang động `params` là Promise bất đồng bộ — bắt buộc dùng `await params`.
 */
export default async function AssessmentReportPage({
  params,
}: ReportPageProps) {
  const { id } = await params;
  return <ReportDetailClient assessmentId={id} />;
}
