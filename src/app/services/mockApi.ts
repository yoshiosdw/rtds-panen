// ================================
// 📡 MOCK API SERVICE
// ================================
// Simulates Fastify backend endpoints
// Ready to switch to real API via ENV variable

import { mockDB, User, Panen, TbsTerima, Chat } from './mockDatabase';

// Simulate network delay
const MOCK_DELAY = 300;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock JWT token generation
function generateMockToken(user: User): string {
  const payload = {
    id_user: user.id_user,
    email: user.email,
    perusahaan: user.perusahaan,
    regional: user.regional
  };
  // In production, this would be a real JWT
  return btoa(JSON.stringify(payload));
}

function verifyMockToken(token: string): any {
  try {
    return JSON.parse(atob(token));
  } catch {
    return null;
  }
}

// API Response Types
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface LoginRequest {
  email: string;
  password?: string;
}

interface LoginResponse {
  token: string;
  user: Omit<User, 'password'>;
}

// ================================
// AUTH ENDPOINTS
// ================================

export const authApi = {
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    await delay(MOCK_DELAY);

    const user = mockDB.findUserByEmail(credentials.email);

    if (!user) {
      return {
        success: false,
        error: 'User tidak ditemukan'
      };
    }

    // In production, verify password with bcrypt
    // For mock, just accept any email

    const token = generateMockToken(user);
    const { password, ...userWithoutPassword } = user;

    return {
      success: true,
      data: {
        token,
        user: userWithoutPassword
      }
    };
  },

  async verify(token: string): Promise<ApiResponse<Omit<User, 'password'>>> {
    await delay(100);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Token tidak valid'
      };
    }

    const user = mockDB.findUserById(payload.id_user);
    if (!user) {
      return {
        success: false,
        error: 'User tidak ditemukan'
      };
    }

    const { password, ...userWithoutPassword } = user;
    return {
      success: true,
      data: userWithoutPassword
    };
  }
};

// ================================
// PANEN ENDPOINTS
// ================================

export interface CreatePanenRequest {
  client_id: string;
  tanggal: string | Date;
  petugas: string;
  afdeling: string;
  jumlah_tenaga_kerja: number;
  luas_panen: number;
  tandan_panen: number;
  brondol_panen: number;
  keterangan: string;
  lokasi: string;
  nama_pt: string;
  regional: string;
  email_user: string;
  userId: string;
}

export const panenApi = {
  async create(
    data: CreatePanenRequest,
    token: string
  ): Promise<ApiResponse<Panen>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    // Check if already exists (idempotent)
    const existing = mockDB.findPanenByClientId(data.client_id);
    if (existing) {
      return {
        success: true,
        data: existing,
        message: 'Data sudah tersinkronisasi'
      };
    }

    const newPanen = mockDB.createPanen({
      client_id: data.client_id,
      tanggal: new Date(data.tanggal),
      petugas: data.petugas,
      afdeling: data.afdeling,
      jumlah_tenaga_kerja: data.jumlah_tenaga_kerja,
      luas_panen: data.luas_panen,
      tandan_panen: data.tandan_panen,
      brondol_panen: data.brondol_panen,
      keterangan: data.keterangan,
      lokasi: data.lokasi,
      nama_pt: data.nama_pt,
      regional: data.regional,
      email_user: data.email_user,
      userId: data.userId
    });

    return {
      success: true,
      data: newPanen,
      message: 'Data panen berhasil disimpan'
    };
  },

  async getAll(token: string): Promise<ApiResponse<Panen[]>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const data = mockDB.getAllPanen();

    return {
      success: true,
      data
    };
  },

  async getByUser(token: string): Promise<ApiResponse<Panen[]>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const data = mockDB.getPanenByUser(payload.id_user);

    return {
      success: true,
      data
    };
  }
};

// ================================
// TBS ENDPOINTS
// ================================

export interface CreateTbsRequest {
  client_id: string;
  ntr_kirim: string;
  tanggal: string | Date;
  petugas: string;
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
  netto1: number;
  potongan: number;
  netto2: number;
  harga: number;
  total: number;
  keterangan: string;
  lokasi: string;
  nama_pt: string;
  regional: string;
  email_user: string;
  userId: string;
}

export const tbsApi = {
  async create(
    data: CreateTbsRequest,
    token: string
  ): Promise<ApiResponse<TbsTerima>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    // Check if already exists (idempotent)
    const existing = mockDB.findTbsByClientId(data.client_id);
    if (existing) {
      return {
        success: true,
        data: existing,
        message: 'Data sudah tersinkronisasi'
      };
    }

    const newTbs = mockDB.createTbs({
      client_id: data.client_id,
      ntr_kirim: data.ntr_kirim,
      tanggal: new Date(data.tanggal),
      petugas: data.petugas,
      divisi_afdeling: data.divisi_afdeling,
      sopir: data.sopir,
      unit: data.unit,
      nama_rekanan: data.nama_rekanan,
      tandan_kirim: data.tandan_kirim,
      tandan_terima: data.tandan_terima,
      brondol_kirim: data.brondol_kirim,
      brondol_terima: data.brondol_terima,
      bruto: data.bruto,
      tarra: data.tarra,
      netto1: data.netto1,
      potongan: data.potongan,
      netto2: data.netto2,
      harga: data.harga,
      total: data.total,
      keterangan: data.keterangan,
      lokasi: data.lokasi,
      nama_pt: data.nama_pt,
      regional: data.regional,
      email_user: data.email_user,
      userId: data.userId
    });

    return {
      success: true,
      data: newTbs,
      message: 'Data TBS berhasil disimpan'
    };
  },

  async getAll(token: string): Promise<ApiResponse<TbsTerima[]>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const data = mockDB.getAllTbs();

    return {
      success: true,
      data
    };
  },

  async getByUser(token: string): Promise<ApiResponse<TbsTerima[]>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const data = mockDB.getTbsByUser(payload.id_user);

    return {
      success: true,
      data
    };
  }
};

// ================================
// CHAT ENDPOINTS
// ================================

export interface CreateChatRequest {
  client_id: string;
  pelapor: string;
  aplikasi: string;
  nomer_aplikasi: string;
  laporan: string;
  foto_laporan: string | null;
  status: string;
  lokasi: string;
  email_user: string;
  userId: string;
}

export const chatApi = {
  async create(
    data: CreateChatRequest,
    token: string
  ): Promise<ApiResponse<Chat>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    // Check if already exists (idempotent)
    const existing = mockDB.findChatByClientId(data.client_id);
    if (existing) {
      return {
        success: true,
        data: existing,
        message: 'Data sudah tersinkronisasi'
      };
    }

    const newChat = mockDB.createChat({
      client_id: data.client_id,
      pelapor: data.pelapor,
      aplikasi: data.aplikasi,
      nomer_aplikasi: data.nomer_aplikasi,
      laporan: data.laporan,
      foto_laporan: data.foto_laporan,
      status: data.status,
      lokasi: data.lokasi,
      email_user: data.email_user,
      userId: data.userId
    });

    return {
      success: true,
      data: newChat,
      message: 'Laporan berhasil dikirim'
    };
  },

  async getAll(token: string): Promise<ApiResponse<Chat[]>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const data = mockDB.getAllChat();

    return {
      success: true,
      data
    };
  },

  async getByUser(token: string): Promise<ApiResponse<Chat[]>> {
    await delay(MOCK_DELAY);

    const payload = verifyMockToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const data = mockDB.getChatByUser(payload.id_user);

    return {
      success: true,
      data
    };
  }
};