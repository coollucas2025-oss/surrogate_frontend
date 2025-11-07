import { redirect } from 'next/navigation'

export default function ReportsRootPage() {
  // Redirect to the open reports page
  redirect('/admin/reports/open')
} 