export type TabId = 'home' | 'dashboard' | 'materi' | 'keuangan' | 'kegiatan' | 'laporan';

export type MateriStatus = 'Belum Mulai' | 'Berjalan' | 'Selesai';

export type TransaksiTipe = 'pemasukan' | 'pengeluaran';

export type KategoriKeuangan =
  | 'Uang Saku'
  | 'Insentif DUDI'
  | 'Kos & Tempat Tinggal'
  | 'Makan & Minum'
  | 'Transport & Bensin'
  | 'Kuota & Perlengkapan'
  | 'Cetak & Laporan'
  | 'Lainnya';

export interface PklProfile {
  namaSiswa: string;
  nisn: string;
  kelasJurusan: string;
  sekolah: string;
  namaDudi: string;
  alamatDudi: string;
  pembimbingDudi: string;
  pembimbingSekolah: string;
  periodeMulai: string;
  periodeSelesai: string;
  judulLaporan: string;
}

export interface MateriItem {
  id: string;
  kode: string;
  judul: string;
  kompetensiDasar: string;
  targetJam: number;
  jamTerpenuhi: number;
  status: MateriStatus;
  catatan: string;
  kendalaSolusi: string;
}

export interface KeuanganItem {
  id: string;
  tanggal: string;
  uraian: string;
  kategori: KategoriKeuangan;
  tipe: TransaksiTipe;
  nominal: number;
}

export interface KegiatanItem {
  id: string;
  tanggal: string;
  jamMasuk: string;
  jamPulang: string;
  materiId: string;
  uraian: string;
  hasilOutput: string;
  kendala: string;
  parafDudi: boolean;
}

export interface PklStoreData {
  profile: PklProfile;
  materi: MateriItem[];
  keuangan: KeuanganItem[];
  kegiatan: KegiatanItem[];
}
