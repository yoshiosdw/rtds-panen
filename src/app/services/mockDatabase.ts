// ================================
// 🧠 MOCK DATABASE (IN-MEMORY)
// ================================
// This simulates the backend database structure
// Ready to be replaced with real Prisma + PostgreSQL

import { v4 as uuid } from 'uuid';

// Type Definitions (matches Prisma schema)
export interface User {
  id_user: string;
  nama: string;
  email: string;
  password: string;
  perusahaan: string;
  regional: string;
  createdAt: Date;
}

export interface Panen {
  id: string;
  isPending?: boolean;
  id_panen?: string;
  client_id: string;
  ntr_panen?: string; // Auto trigger backend
  tanggal: Date;
  petugas: string; // nama petugas
  afdeling: string;
  jumlah_tenaga_kerja: number;
  luas_panen: number; // decimal
  tandan_panen: number;
  brondol_panen: number;
  keterangan: string;
  lokasi: string; // Auto longlat
  nama_pt: string; // Auto dari petugas
  regional: string; // Auto dari petugas
  email_user: string; // Auto dari petugas
  userId: string;
  createdAt: Date;
}

export interface TbsTerima {
  id: string;
  isPending?: boolean;
  id_tbs?: string;
  client_id: string;
  ntr_kirim: string;
  ntr_terima?: string; // Auto backend
  tanggal: Date;
  petugas: string; // nama petugas
  divisi_afdeling: string;
  sopir: string;
  unit: string;
  nama_rekanan: string;
  tandan_kirim: number;
  tandan_terima: number;
  brondol_kirim: number;
  brondol_terima: number;
  bruto: number;
  tarra: number;
  netto1: number; // Auto: bruto - tarra
  potongan: number;
  netto2: number; // Auto: netto1 - potongan
  harga: number;
  total: number; // Auto: netto2 × harga
  foto_slip_timbang?: string;
  keterangan: string;
  lokasi: string; // Auto longlat
  nama_pt: string; // Auto dari petugas
  regional: string; // Auto dari petugas
  email_user: string; // Auto dari petugas
  userId: string;
  createdAt: Date;
}

export interface Chat {
  id: string;
  isPending?: boolean;
  id_chat?: string;
  client_id: string;
  pelapor: string; // nama pelapor
  aplikasi: string;
  nomer_aplikasi: string;
  laporan: string;
  pesan?: string; // Backwards compatibility / synchronization
  foto_laporan: string | null;
  status: string; // Default "OPEN"
  tanggal: Date; // Auto server
  lokasi: string; // Auto longlat
  email_user: string; // Auto dari pelapor
  userId: string;
  createdAt: Date;
}

export interface GiatPejabat {
  id: string;
  isPending?: boolean;
  client_id: string;
  no_visit?: string;
  tanggal: Date;
  nama_pejabat: string;
  jabatan: string;
  kpap: string;
  region: string;
  distrik: string;
  foto1: string;
  foto2?: string;
  foto3?: string;
  foto4?: string;
  foto5?: string;
  lokasi: string;
  kegiatan: string;
  peserta: string;
  usulan_masukan: string;
  kpapName?: string;
  regionName?: string;
  distrikName?: string;
  userId: string;
  createdAt: Date;
}

// In-Memory Storage
class MockDatabase {
  users: User[] = [
    {
      id_user: 'u1',
      nama: 'Andi Saputra',
      email: 'andi@ptmks.com',
      password: 'hashed_password_123',
      perusahaan: 'PT Maju Kelapa Sawit',
      regional: 'Sumatera Utara',
      createdAt: new Date('2024-01-01')
    },
    {
      id_user: 'u2',
      nama: 'Budi Santoso',
      email: 'budi@ptmks.com',
      password: 'hashed_password_456',
      perusahaan: 'PT Maju Kelapa Sawit',
      regional: 'Riau',
      createdAt: new Date('2024-01-02')
    },
    {
      id_user: 'u3',
      nama: 'Siti Rahayu',
      email: 'siti@ptabc.com',
      password: 'hashed_password_789',
      perusahaan: 'PT Agro Berkah Cinta',
      regional: 'Kalimantan Tengah',
      createdAt: new Date('2024-01-03')
    },
    {
      id_user: 'u4',
      nama: 'Doni Prakoso',
      email: 'doni@ptmks.com',
      password: 'hashed_password_101',
      perusahaan: 'PT Maju Kelapa Sawit',
      regional: 'Sumatera Utara',
      createdAt: new Date('2024-01-04')
    },
    {
      id_user: 'u5',
      nama: 'Eka Putri',
      email: 'eka@ptabc.com',
      password: 'hashed_password_102',
      perusahaan: 'PT Agro Berkah Cinta',
      regional: 'Kalimantan Tengah',
      createdAt: new Date('2024-01-05')
    }
  ];

  panen: Panen[] = [
    {
      id: uuid(),
      id_panen: uuid(),
      client_id: 'demo_panen_1',
      ntr_panen: 'NTR-P-20260215-001',
      tanggal: new Date('2026-02-15'),
      petugas: 'Andi Saputra',
      afdeling: 'Afdeling A',
      jumlah_tenaga_kerja: 25,
      luas_panen: 15.5,
      tandan_panen: 1250,
      brondol_panen: 45,
      keterangan: 'Panen normal, kualitas baik',
      lokasi: '3.5952,98.6722',
      nama_pt: 'PT Maju Kelapa Sawit',
      regional: 'Sumatera Utara',
      email_user: 'andi@ptmks.com',
      userId: 'u1',
      createdAt: new Date('2026-02-15T08:30:00')
    }
  ];

  tbs: TbsTerima[] = [
    {
      id: uuid(),
      id_tbs: uuid(),
      client_id: 'demo_tbs_1',
      ntr_kirim: 'NTR-K-20260215-001',
      ntr_terima: 'NTR-T-20260215-001',
      tanggal: new Date('2026-02-15'),
      petugas: 'Budi Santoso',
      divisi_afdeling: 'Divisi 1 - Afdeling B',
      sopir: 'Pak Joko',
      unit: 'TRUCK-001',
      nama_rekanan: 'CV Sawit Jaya',
      tandan_kirim: 1000,
      tandan_terima: 995,
      brondol_kirim: 50,
      brondol_terima: 48,
      bruto: 15000,
      tarra: 500,
      netto1: 14500,
      potongan: 250,
      netto2: 14250,
      harga: 2500,
      total: 35625000,
      keterangan: 'TBS kualitas prima',
      lokasi: '0.5333,101.4500',
      nama_pt: 'PT Maju Kelapa Sawit',
      regional: 'Riau',
      email_user: 'budi@ptmks.com',
      userId: 'u2',
      createdAt: new Date('2026-02-15T14:00:00')
    }
  ];

  chat: Chat[] = [
    {
      id: uuid(),
      id_chat: uuid(),
      client_id: 'demo_chat_1',
      pelapor: 'Andi Saputra',
      aplikasi: 'PANEN',
      nomer_aplikasi: 'NTR-P-20260215-001',
      laporan: 'Panen hari ini berjalan lancar. Kualitas TBS sangat baik.',
      foto_laporan: null,
      status: 'OPEN',
      tanggal: new Date('2026-02-15T16:30:00'),
      lokasi: '3.5952,98.6722',
      email_user: 'andi@ptmks.com',
      userId: 'u1',
      createdAt: new Date('2026-02-15T16:30:00')
    }
  ];

  // User Methods
  findUserByEmail(email: string): User | undefined {
    return this.users.find(u => u.email === email);
  }

  findUserById(id_user: string): User | undefined {
    return this.users.find(u => u.id_user === id_user);
  }

  findUserByName(nama: string): User | undefined {
    return this.users.find(u => u.nama === nama);
  }

  getAllUsers(): User[] {
    return this.users;
  }

  // Panen Methods
  createPanen(data: Omit<Panen, 'id_panen' | 'createdAt' | 'ntr_panen'>): Panen {
    const newPanen: Panen = {
      id_panen: uuid(),
      ntr_panen: this.generateNTR('P'),
      ...data,
      createdAt: new Date()
    };
    this.panen.push(newPanen);
    return newPanen;
  }

  findPanenByClientId(client_id: string): Panen | undefined {
    return this.panen.find(p => p.client_id === client_id);
  }

  getAllPanen(): Panen[] {
    return this.panen.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getPanenByUser(userId: string): Panen[] {
    return this.panen
      .filter(p => p.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // TBS Methods
  createTbs(data: Omit<TbsTerima, 'id_tbs' | 'createdAt' | 'ntr_terima'>): TbsTerima {
    const newTbs: TbsTerima = {
      id_tbs: uuid(),
      ntr_terima: this.generateNTR('T'),
      ...data,
      createdAt: new Date()
    };
    this.tbs.push(newTbs);
    return newTbs;
  }

  findTbsByClientId(client_id: string): TbsTerima | undefined {
    return this.tbs.find(t => t.client_id === client_id);
  }

  getAllTbs(): TbsTerima[] {
    return this.tbs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getTbsByUser(userId: string): TbsTerima[] {
    return this.tbs
      .filter(t => t.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Chat Methods
  createGiat(data: Omit<GiatPejabat, 'no_visit' | 'createdAt'>): GiatPejabat {
    const newGiat: GiatPejabat = {
      no_visit: `GPJ${Date.now()}`,
      ...data,
      createdAt: new Date()
    };
    // @ts-ignore
    this.giat = this.giat || [];
    // @ts-ignore
    this.giat.push(newGiat);
    return newGiat;
  }

  createChat(data: Omit<Chat, 'id_chat' | 'createdAt' | 'tanggal'>): Chat {
    const newChat: Chat = {
      id_chat: uuid(),
      tanggal: new Date(),
      ...data,
      createdAt: new Date()
    };
    this.chat.push(newChat);
    return newChat;
  }

  findChatByClientId(client_id: string): Chat | undefined {
    return this.chat.find(c => c.client_id === client_id);
  }

  getAllChat(): Chat[] {
    return this.chat.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getChatByUser(userId: string): Chat[] {
    return this.chat
      .filter(c => c.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Helper: Generate NTR number
  private generateNTR(type: 'P' | 'T' | 'K'): string {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `NTR-${type}-${dateStr}-${random}`;
  }

  // Mock geolocation
  getMockLocation(): string {
    const lats = ['3.5952', '0.5333', '-1.2379'];
    const lngs = ['98.6722', '101.4500', '116.8529'];
    const idx = Math.floor(Math.random() * lats.length);
    return `${lats[idx]},${lngs[idx]}`;
  }

  // Reset for testing
  reset() {
    this.panen = [];
    this.tbs = [];
    this.chat = [];
  }
}

// Singleton instance
export const mockDB = new MockDatabase();