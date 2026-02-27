// ================================
// 📊 TBS TERIMA FORM COMPONENT
// ================================

import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuthStore } from '../stores/authStore';
import { useDataStore } from '../stores/dataStore';
import { useSyncStore } from '../stores/syncStore';
import { tbsApi, petugasApi, rekananApi } from '../services/api';
import { addToQueue } from '../services/offlineQueue';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { Loader2, Camera, X, MapPin } from 'lucide-react';
import type { TbsTerima } from '../services/mockDatabase';

const REKANAN_LIST = [
  'CV Sawit Jaya',
  'CV Agro Mandiri',
  'PT Sumber Berkah',
  'CV Mitra Tani',
  'Koperasi Sawit Makmur'
];

interface TbsFormProps {
  onSuccess?: () => void;
}

export function TbsForm({ onSuccess }: TbsFormProps) {
  const { user, token } = useAuthStore();
  const { addTbsOptimistic, petugasList, rekananList, fetchPetugas, fetchRekanan } = useDataStore();
  const { updateQueueCount, isOnline } = useSyncStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    petugas: '',
    ntr_kirim: '',
    divisi_afdeling: '',
    sopir: '',
    unit: '',
    nama_rekanan: '',
    tandan_kirim: '',
    tandan_terima: '',
    brondol_kirim: '',
    brondol_terima: '',
    bruto: '',
    tarra: '',
    potongan: '',
    harga: '',
    keterangan: '',
    foto_slip_timbang: null as string | null
  });

  // Load real data
  useEffect(() => {
    if (petugasList.length === 0) fetchPetugas();
    if (rekananList.length === 0) fetchRekanan();
  }, [petugasList.length, rekananList.length, fetchPetugas, fetchRekanan]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        toast.error('Ukuran foto maksimal 4MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
        setFormData(prev => ({ ...prev, foto_slip_timbang: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setPreviewImage(null);
    setFormData(prev => ({ ...prev, foto_slip_timbang: null }));
  };

  // Auto calculations
  const bruto = parseFloat(formData.bruto) || 0;
  const tarra = parseFloat(formData.tarra) || 0;
  const potongan = parseFloat(formData.potongan) || 0;
  const harga = parseFloat(formData.harga) || 0;
  
  const netto1 = bruto - tarra;
  const netto2 = netto1 - potongan;
  const total = netto2 * harga;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !token) {
      toast.error('Anda harus login terlebih dahulu');
      return;
    }

    if (!formData.petugas) {
      toast.error('Pilih petugas terlebih dahulu');
      return;
    }

    const tTerima = parseInt(formData.tandan_terima) || 0;
    const bTerima = parseInt(formData.brondol_terima) || 0;

    if (tTerima <= 0 && bTerima <= 0) {
      toast.error('Tandan atau Brondol harus diisi minimal salah satu');
      return;
    }

    if (!formData.foto_slip_timbang) {
      toast.error('Foto slip timbang wajib diisi');
      return;
    }

    setIsSubmitting(true);

    try {
      const client_id = uuid();
      
      // Get selected petugas details
      const selectedPetugas = petugasList.find(p => p.nama === formData.petugas);
      if (!selectedPetugas) {
        toast.error('Petugas tidak ditemukan');
        setIsSubmitting(false);
        return;
      }

      // Default location if none provided
      const lokasi = "-6.200000, 106.816666";

      const payload = {
        client_id,
        ntr_kirim: formData.ntr_kirim,
        tanggal: formData.tanggal,
        petugas: formData.petugas,
        divisi_afdeling: formData.divisi_afdeling,
        sopir: formData.sopir,
        unit: formData.unit,
        nama_rekanan: formData.nama_rekanan,
        tandan_kirim: parseInt(formData.tandan_kirim) || 0,
        tandan_terima: tTerima,
        brondol_kirim: parseInt(formData.brondol_kirim) || 0,
        brondol_terima: bTerima,
        bruto: bruto || 0,
        tarra: tarra || 0,
        netto1: netto1 || 0,
        potongan: potongan || 0,
        netto2: netto2 || 0,
        netto_kirim: netto1 || 0, // Using netto1 as netto_kirim for now
        harga: harga || 0,
        total: total || 0,
        keterangan: formData.keterangan,
        foto_slip_timbang: formData.foto_slip_timbang,
        lokasi,
        nama_pt: selectedPetugas.perusahaan,
        regional: selectedPetugas.regional,
        email_user: user.email, // Use current user email
        userId: selectedPetugas.id_petugas || selectedPetugas.id // align with petugas table
      };

      const optimisticTbs: TbsTerima = {
        id: client_id,
        id_tbs: client_id,
        client_id,
        ntr_kirim: formData.ntr_kirim,
        ntr_terima: undefined,
        tanggal: new Date(formData.tanggal),
        petugas: formData.petugas,
        divisi_afdeling: formData.divisi_afdeling,
        sopir: formData.sopir,
        unit: formData.unit,
        nama_rekanan: formData.nama_rekanan,
        tandan_kirim: parseInt(formData.tandan_kirim) || 0,
        tandan_terima: tTerima,
        brondol_kirim: parseInt(formData.brondol_kirim) || 0,
        brondol_terima: bTerima,
        bruto: bruto || 0,
        tarra: tarra || 0,
        netto1: netto1 || 0,
        potongan: potongan || 0,
        netto2: netto2 || 0,
        harga: harga || 0,
        total: total || 0,
        keterangan: formData.keterangan,
        foto_slip_timbang: formData.foto_slip_timbang || undefined,
        lokasi,
        nama_pt: selectedPetugas.perusahaan,
        regional: selectedPetugas.regional,
        email_user: selectedPetugas.email,
        userId: selectedPetugas.id_user,
        createdAt: new Date()
      };

      // ALWAYS save locally first as per user request for immediate visibility
      await addToQueue({
        method: 'POST',
        endpoint: '/api/tbs',
        payload
      });

      addTbsOptimistic({ ...optimisticTbs, isPending: true });
      await updateQueueCount();
      
      // Trigger sync immediately if online
      useSyncStore.getState().performSync();

      toast.success('📦 Data tersimpan di lokal (Siap disinkronkan)');
      
      resetForm();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Terjadi kesalahan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      tanggal: new Date().toISOString().split('T')[0],
      petugas: '',
      ntr_kirim: '',
      divisi_afdeling: '',
      sopir: '',
      unit: '',
      nama_rekanan: '',
      tandan_kirim: '',
      tandan_terima: '',
      brondol_kirim: '',
      brondol_terima: '',
      bruto: '',
      tarra: '',
      potongan: '',
      harga: '',
      keterangan: '',
      foto_slip_timbang: null
    });
    setPreviewImage(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Input Data TBS Terima</CardTitle>
        <CardDescription>
          Pencatatan TBS yang diterima di pabrik
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tanggal">Tanggal</Label>
              <Input
                id="tanggal"
                name="tanggal"
                type="date"
                value={formData.tanggal}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="petugas">Petugas</Label>
              <Select 
                value={formData.petugas} 
                onValueChange={(value) => handleSelectChange('petugas', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Petugas" />
                </SelectTrigger>
                <SelectContent>
                  {petugasList.map(p => (
                    <SelectItem key={p.id_petugas || p.id} value={p.nama}>{p.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ntr_kirim">NTR Kirim</Label>
              <Input
                id="ntr_kirim"
                name="ntr_kirim"
                placeholder="NTR-K-XXXXXXXX"
                value={formData.ntr_kirim}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="divisi_afdeling">Divisi / Afdeling</Label>
              <Input
                id="divisi_afdeling"
                name="divisi_afdeling"
                placeholder="Divisi 1 - Afdeling A"
                value={formData.divisi_afdeling}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sopir">Sopir</Label>
              <Input
                id="sopir"
                name="sopir"
                placeholder="Nama Sopir"
                value={formData.sopir}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                name="unit"
                placeholder="TRUCK-001"
                value={formData.unit}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 3 */}
          <div className="space-y-2">
            <Label htmlFor="nama_rekanan">Nama Rekanan</Label>
            <Select 
              value={formData.nama_rekanan} 
              onValueChange={(value) => handleSelectChange('nama_rekanan', value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih Rekanan" />
              </SelectTrigger>
              <SelectContent>
                {rekananList.length > 0 ? (
                  rekananList.map(r => (
                    <SelectItem key={r.id_rekanan || r.id} value={r.nama_pks || r.id_rekanan}>{r.nama_pks || r.id_rekanan}</SelectItem>
                  ))
                ) : (
                  <SelectItem value="MOCK" disabled>Tidak ada data rekanan</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Row 4 - Tandan & Brondol */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tandan_kirim">Tandan Kirim</Label>
              <Input
                id="tandan_kirim"
                name="tandan_kirim"
                type="number"
                placeholder="1000"
                value={formData.tandan_kirim}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tandan_terima">Tandan Terima</Label>
              <Input
                id="tandan_terima"
                name="tandan_terima"
                type="number"
                placeholder="995"
                value={formData.tandan_terima}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brondol_kirim">Brondol Kirim</Label>
              <Input
                id="brondol_kirim"
                name="brondol_kirim"
                type="number"
                placeholder="50"
                value={formData.brondol_kirim}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brondol_terima">Brondol Terima</Label>
              <Input
                id="brondol_terima"
                name="brondol_terima"
                type="number"
                placeholder="48"
                value={formData.brondol_terima}
                onChange={handleChange}
                min="0"
              />
            </div>
          </div>

          {/* Row 5 - Berat */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bruto">Bruto (kg)</Label>
              <Input
                id="bruto"
                name="bruto"
                type="number"
                step="0.01"
                placeholder="15000"
                value={formData.bruto}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tarra">Tarra (kg)</Label>
              <Input
                id="tarra"
                name="tarra"
                type="number"
                step="0.01"
                placeholder="500"
                value={formData.tarra}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="potongan">Potongan (kg)</Label>
              <Input
                id="potongan"
                name="potongan"
                type="number"
                step="0.01"
                placeholder="250"
                value={formData.potongan}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="harga">Harga/kg (Rp)</Label>
              <Input
                id="harga"
                name="harga"
                type="number"
                step="0.01"
                placeholder="2500"
                value={formData.harga}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
          </div>

          {/* Calculated Values */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div>
              <p className="text-sm text-gray-600">Netto 1</p>
              <p className="text-lg font-semibold text-green-700">
                {netto1.toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg
              </p>
              <p className="text-xs text-gray-500">Bruto - Tarra</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Netto 2</p>
              <p className="text-lg font-semibold text-green-700">
                {netto2.toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg
              </p>
              <p className="text-xs text-gray-500">Netto1 - Potongan</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-lg font-semibold text-green-700">
                Rp {total.toLocaleString('id-ID', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500">Netto2 × Harga</p>
            </div>
          </div>

          {/* Foto Slip Timbang */}
          <div className="space-y-2">
            <Label htmlFor="foto_slip_timbang">Foto Slip Timbang (Wajib)</Label>
            {!previewImage ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 hover:bg-green-50 transition-colors">
                <input
                  id="foto_slip_timbang"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label 
                  htmlFor="foto_slip_timbang" 
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Camera className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">
                    Klik untuk Ambil Foto Slip
                  </span>
                </label>
              </div>
            ) : (
              <div className="relative">
                <img 
                  src={previewImage} 
                  alt="Preview Slip" 
                  className="w-full h-48 object-cover rounded-lg border border-gray-200"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={removeImage}
                  className="absolute top-2 right-2 shadow-md"
                >
                  <X className="w-4 h-4 mr-2" />
                  Hapus
                </Button>
              </div>
            )}
          </div>

          {/* Keterangan */}
          <div className="space-y-2">
            <Label htmlFor="keterangan">Keterangan</Label>
            <Textarea
              id="keterangan"
              name="keterangan"
              placeholder="Catatan tambahan..."
              value={formData.keterangan}
              onChange={handleChange}
              rows={3}
              className="resize-none"
            />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              'Simpan Penerimaan TBS'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}