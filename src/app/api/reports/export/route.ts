import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDateTime } from '@/lib/utils';

export async function GET(req: Request) {
  const user = await getSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const format = searchParams.get('format');
  const month = searchParams.get('month');
  const start = month ? new Date(`${month}-01T00:00:00`) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  const items = await db.attendance.findMany({ where: { date: { gte: start, lt: end } }, include: { user: true }, orderBy: [{ date: 'desc' }, { user: { name: 'asc' } }] });

  if (format === 'excel') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Absensi');
    sheet.columns = [
      { header: 'Nama', key: 'name', width: 24 },
      { header: 'NIP/NIS', key: 'employeeId', width: 16 },
      { header: 'Tanggal', key: 'date', width: 16 },
      { header: 'Masuk', key: 'checkInAt', width: 24 },
      { header: 'Pulang', key: 'checkOutAt', width: 24 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Lokasi', key: 'location', width: 24 },
    ];
    items.forEach((item) => {
      sheet.addRow({
        name: item.user.name,
        employeeId: item.user.employeeId,
        date: new Date(item.date).toLocaleDateString('id-ID'),
        checkInAt: formatDateTime(item.checkInAt),
        checkOutAt: formatDateTime(item.checkOutAt),
        status: item.status,
        location: item.latitude && item.longitude ? `${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}` : '-',
      });
    });
    const buffer = await workbook.xlsx.writeBuffer();
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="laporan-absensi.xlsx"`,
      },
    });
  }

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const chunks: Buffer[] = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  doc.fontSize(18).text('Laporan Absensi', { align: 'center' });
  doc.moveDown();
  items.forEach((item, index) => {
    doc.fontSize(11).text(`${index + 1}. ${item.user.name} (${item.user.employeeId})`);
    doc.fontSize(10).text(`Tanggal: ${new Date(item.date).toLocaleDateString('id-ID')} | Masuk: ${formatDateTime(item.checkInAt)} | Pulang: ${formatDateTime(item.checkOutAt)} | Status: ${item.status}`);
    doc.moveDown(0.5);
  });
  doc.end();
  await new Promise((resolve) => doc.on('end', resolve));
  return new NextResponse(Buffer.concat(chunks), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="laporan-absensi.pdf"`,
    },
  });
}
