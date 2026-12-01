import { Printer } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PklStoreData } from '../types/pkl';
import { formatRupiah, formatTanggalIndo } from '../utils/format';

interface LaporanPrintViewProps {
  data: PklStoreData;
}

export function LaporanPrintView({ data }: LaporanPrintViewProps) {
  const { profile, materi, keuangan, kegiatan } = data;

  const frameRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(0);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const sheet = sheetRef.current;
    if (!frame || !sheet) return;
    const measure = () => {
      setScale(Math.min(1, frame.clientWidth / sheet.offsetWidth));
      setSheetHeight(sheet.offsetHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  const materiMap = useMemo(() => new Map(materi.map((m) => [m.id, m])), [materi]);

  const sortedKegiatan = useMemo(
    () => [...kegiatan].sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
    [kegiatan],
  );

  const ledgerRows = useMemo(() => {
    const sorted = [...keuangan].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    let running = 0;
    return sorted.map((item) => {
      running += item.tipe === 'pemasukan' ? item.nominal : -item.nominal;
      return { ...item, saldo: running };
    });
  }, [keuangan]);

  const totalPemasukan = keuangan
    .filter((k) => k.tipe === 'pemasukan')
    .reduce((s, k) => s + k.nominal, 0);
  const totalPengeluaran = keuangan
    .filter((k) => k.tipe === 'pengeluaran')
    .reduce((s, k) => s + k.nominal, 0);
  const sisaSaldo = totalPemasukan - totalPengeluaran;

  return (
    <div className="space-y-5">
      {/* Print Action Bar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pratinjau Dokumen Laporan PKL
          </h2>
          <p className="text-xs text-slate-600">
            Siap dicetak atau disimpan sebagai PDF (A4) lengkap dengan kolom paraf dan pengesahan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-colors shrink-0"
        >
          <Printer className="h-4 w-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      {/* Printable A4 Sheet: fixed paper width, scaled to fit the screen */}
      <div
        ref={frameRef}
        className="a4-frame mx-auto w-full overflow-hidden"
        style={{ height: sheetHeight * scale || undefined, maxWidth: 794 }}
      >
        <div
          ref={sheetRef}
          className="a4-sheet rounded-xl border border-[#E2E8F0] bg-white p-10 shadow-sm space-y-8 text-slate-900"
          style={{ transform: `scale(${scale})` }}
        >
        {/* Kop Laporan */}
        <header className="border-b-2 border-slate-900 pb-5 text-center space-y-1.5">
          <p className="text-xs font-bold tracking-wider uppercase text-slate-600">
            Laporan Praktik Kerja Lapangan (PKL) · {profile.sekolah}
          </p>
          <h1 className="text-xl font-bold leading-snug text-slate-900">
            {profile.judulLaporan}
          </h1>
          <p className="text-xs text-slate-600">
            Periode Pelaksanaan: {formatTanggalIndo(profile.periodeMulai)} s.d.{' '}
            {formatTanggalIndo(profile.periodeSelesai)}
          </p>
        </header>

        {/* Identitas */}
        <section className="grid grid-cols-2 gap-4 text-xs border border-slate-300 rounded-lg p-4">
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">Nama Siswa</span>
              <span className="font-semibold">: {profile.namaSiswa}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">NIS / NISN</span>
              <span className="font-mono">: {profile.nisn}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">Program Keahlian</span>
              <span>: {profile.kelasJurusan}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">Guru Pembimbing</span>
              <span>: {profile.pembimbingSekolah}</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">Instansi / DU-DI</span>
              <span className="font-semibold">: {profile.namaDudi}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">Alamat DU/DI</span>
              <span>: {profile.alamatDudi}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-slate-500 shrink-0">Pembimbing DUDI</span>
              <span>: {profile.pembimbingDudi}</span>
            </div>
          </div>
        </section>

        {/* Bab 1: Program Materi */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold border-b border-slate-300 pb-1">
            I. Rekapitulasi Program Materi Keahlian
          </h2>
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-300 px-2.5 py-2 w-20">Kode</th>
                <th className="border border-slate-300 px-2.5 py-2">Materi &amp; Kompetensi</th>
                <th className="border border-slate-300 px-2.5 py-2 w-24 text-center">Realisasi</th>
                <th className="border border-slate-300 px-2.5 py-2 w-24 text-center">Status</th>
                <th className="border border-slate-300 px-2.5 py-2">Kendala &amp; Solusi</th>
              </tr>
            </thead>
            <tbody>
              {materi.map((m) => (
                <tr key={m.id}>
                  <td className="border border-slate-300 px-2.5 py-2 font-mono font-semibold align-top">
                    {m.kode}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-2 align-top">
                    <div className="font-semibold">{m.judul}</div>
                    <div className="text-slate-600 mt-0.5">{m.kompetensiDasar}</div>
                  </td>
                  <td className="border border-slate-300 px-2.5 py-2 text-center font-mono tabular-nums align-top">
                    {m.jamTerpenuhi}/{m.targetJam} jam
                  </td>
                  <td className="border border-slate-300 px-2.5 py-2 text-center font-semibold align-top">
                    {m.status}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-2 text-slate-700 align-top">
                    {m.kendalaSolusi || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Bab 2: Jurnal Kegiatan Harian */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold border-b border-slate-300 pb-1">
            II. Lampiran Jurnal Kegiatan Harian PKL
          </h2>
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-300 px-2 py-2 w-8 text-center">No</th>
                <th className="border border-slate-300 px-2 py-2 w-28">Tanggal &amp; Jam</th>
                <th className="border border-slate-300 px-2 py-2">Uraian Kegiatan &amp; Output</th>
                <th className="border border-slate-300 px-2 py-2 w-24 text-center">Paraf DUDI</th>
              </tr>
            </thead>
            <tbody>
              {sortedKegiatan.map((k, idx) => {
                const mat = materiMap.get(k.materiId);
                return (
                  <tr key={k.id}>
                    <td className="border border-slate-300 px-2 py-2 text-center font-mono align-top">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-300 px-2 py-2 font-mono align-top">
                      <div>{formatTanggalIndo(k.tanggal)}</div>
                      <div className="text-[11px] text-slate-600">
                        {k.jamMasuk}–{k.jamPulang}
                      </div>
                    </td>
                    <td className="border border-slate-300 px-2 py-2 align-top space-y-1">
                      {mat && (
                        <div className="text-[11px] font-semibold text-slate-600">
                          [{mat.kode}] {mat.judul}
                        </div>
                      )}
                      <div>{k.uraian}</div>
                      <div className="text-[11px] text-slate-600">
                        <strong>Output:</strong> {k.hasilOutput}
                      </div>
                    </td>
                    <td className="border border-slate-300 px-2 py-2 text-center align-middle font-semibold">
                      {k.parafDudi ? '✓ Sah' : 'Belum'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Bab 3: Laporan Keuangan */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold border-b border-slate-300 pb-1">
            III. Laporan Keuangan (Pemasukan &amp; Pengeluaran Selama PKL)
          </h2>
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-300 px-2 py-2 w-24">Tanggal</th>
                <th className="border border-slate-300 px-2 py-2">Uraian Transaksi</th>
                <th className="border border-slate-300 px-2 py-2 text-right w-28">
                  Pemasukan
                </th>
                <th className="border border-slate-300 px-2 py-2 text-right w-28">
                  Pengeluaran
                </th>
                <th className="border border-slate-300 px-2 py-2 text-right w-28">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {ledgerRows.map((row) => (
                <tr key={row.id}>
                  <td className="border border-slate-300 px-2 py-1.5 font-mono">
                    {formatTanggalIndo(row.tanggal)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5">
                    {row.uraian}{' '}
                    <span className="text-slate-500">({row.kategori})</span>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {row.tipe === 'pemasukan' ? formatRupiah(row.nominal) : '-'}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {row.tipe === 'pengeluaran' ? formatRupiah(row.nominal) : '-'}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono font-semibold tabular-nums">
                    {formatRupiah(row.saldo)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold">
                <td colSpan={2} className="border border-slate-300 px-2 py-2 text-right">
                  TOTAL REKAPITULASI
                </td>
                <td className="border border-slate-300 px-2 py-2 text-right font-mono tabular-nums">
                  {formatRupiah(totalPemasukan)}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-right font-mono tabular-nums">
                  {formatRupiah(totalPengeluaran)}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-right font-mono tabular-nums">
                  {formatRupiah(sisaSaldo)}
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        {/* Lembar Pengesahan */}
        <section className="print-break-inside-avoid pt-4 grid grid-cols-3 gap-6 text-center text-xs">
          <div className="space-y-16">
            <div>
              <p className="text-slate-600">Mengetahui,</p>
              <p className="font-semibold">Pembimbing DU/DI</p>
            </div>
            <p className="font-semibold underline underline-offset-4">
              {profile.pembimbingDudi}
            </p>
          </div>
          <div className="space-y-16">
            <div>
              <p className="text-slate-600">Mengetahui,</p>
              <p className="font-semibold">Guru Pembimbing</p>
            </div>
            <p className="font-semibold underline underline-offset-4">
              {profile.pembimbingSekolah}
            </p>
          </div>
          <div className="space-y-16">
            <div>
              <p className="text-slate-600">Penyusun,</p>
              <p className="font-semibold">Peserta PKL</p>
            </div>
            <p className="font-semibold underline underline-offset-4">{profile.namaSiswa}</p>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
