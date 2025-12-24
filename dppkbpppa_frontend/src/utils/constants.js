export const API_BASE_URL = 'http://172.20.10.3:8000/api';
export const STORAGE_BASE_URL = 'http://172.20.10.3:8000/storage';

export const STATUS_OPTIONS = [
  { label: 'Kasus Baru', value: 'kasus_baru' },
  { label: 'Verifikasi', value: 'verifikasi' },
  { label: 'Sedang Tindak Lanjut', value: 'sedang_tindak_lanjut' },
  { label: 'Selesai', value: 'selesai' },
];

export const PENANGANAN_OPTIONS = [
  { label: 'Bimbingan Psikolog', value: 'bimbingan_psikolog' },
  { label: 'Bimbingan Hukum', value: 'bimbingan_hukum' },
  { label: 'Medis', value: 'medis' },
  { label: 'Lainnya', value: 'lainnya' },
];

export const STATUS_LABELS = {
  kasus_baru: 'Kasus Baru',
  verifikasi: 'Verifikasi', 
  sedang_tindak_lanjut: 'Sedang Tindak Lanjut',
  selesai: 'Selesai'
};

export const PENANGANAN_LABELS = {
  bimbingan_psikolog: 'Bimbingan Psikolog',
  bimbingan_hukum: 'Bimbingan Hukum',
  medis: 'Medis',
  lainnya: 'Lainnya'
};