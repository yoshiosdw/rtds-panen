// ================================
// 🌴 PANEN FORM COMPONENT
// ================================

import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuthStore } from '../stores/authStore';
import { useDataStore } from '../stores/dataStore';
import { useSyncStore } from '../stores/syncStore';
import { panenApi, petugasApi } from '../services/api';
import { addToQueue } from '../services/offlineQueue';
import { mockDB } from '../services/mockDatabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import type { Panen } from '../services/mockDatabase';

interface PanenFormProps {
  onSuccess?: () => void;
}

export function PanenForm({ onSuccess }: PanenFormProps) {
  const { user, token } = useAuthStore();
  const { addPanenOptimistic, petugasList, fetchPetugas } = useDataStore();
  const { updateQueueCount, isOnline } = useSyncStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    petugas: '',
    afdeling: '',
    jumlah_tenaga_kerja: '',
    luas_panen: '',
    tandan_panen: '',
    brondol_panen: '',
    keterangan: ''
  });

  // Load petugas list
  useEffect(() => {
    if (petugasList.length === 0) {
      fetchPetugas();
    }
  }, [petugasList.length, fetchPetugas]);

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

    const tPanen = parseInt(formData.tandan_panen) || 0;
    const bPanen = parseInt(formData.brondol_panen) || 0;

    if (tPanen <= 0 && bPanen <= 0) {
      toast.error('Tandan atau Brondol harus diisi minimal salah satu');
      return;
    }

    setIsSubmitting(true);

    try {
      const client_id = uuid();
      
      // Get petugas data
      const selectedPetugas = petugasList.find(p => p.nama === formData.petugas) || mockDB.findUserByName(formData.petugas);
      
      if (!selectedPetugas) {
        toast.error('Petugas tidak ditemukan');
        setIsSubmitting(false);
        return;
      }

      // Get mock location
      const lokasi = mockDB.getMockLocation();

      const payload = {
        client_id,
        tanggal: formData.tanggal,
        petugas: formData.petugas,
        afdeling: formData.afdeling,
        jumlah_tenaga_kerja: parseInt(formData.jumlah_tenaga_kerja) || 0,
        luas_panen: parseFloat(formData.luas_panen) || 0,
        tandan_panen: tPanen,
        brondol_panen: bPanen,
        keterangan: formData.keterangan,
        lokasi,
        nama_pt: selectedPetugas.perusahaan,
        regional: selectedPetugas.regional,
        email_user: selectedPetugas.email,
        userId: selectedPetugas.id_user
      };

      const optimisticPanen: Panen = {
        id: client_id,
        id_panen: client_id,
        client_id,
        ntr_panen: undefined,
        tanggal: new Date(formData.tanggal),
        petugas: formData.petugas,
        afdeling: formData.afdeling,
        jumlah_tenaga_kerja: parseInt(formData.jumlah_tenaga_kerja) || 0,
        luas_panen: parseFloat(formData.luas_panen) || 0,
        tandan_panen: tPanen,
        brondol_panen: bPanen,
        keterangan: formData.keterangan,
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
        endpoint: '/api/panen',
        payload
      });

      addPanenOptimistic({ ...optimisticPanen, isPending: true });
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
      afdeling: '',
      jumlah_tenaga_kerja: '',
      luas_panen: '',
      tandan_panen: '',
      brondol_panen: '',
      keterangan: ''
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Input Data Panen</CardTitle>
        <CardDescription>
          Catat hasil panen harian
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tanggal">Tanggal Panen</Label>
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
                  {petugasList.map((p, idx) => (
                    <SelectItem key={p.id_petugas || p.id_user || p.id || `petugas-${idx}`} value={p.nama}>{p.nama}</SelectItem>
                  ))}
                  {petugasList.length === 0 && (
                    <SelectItem value="loading" disabled>Memuat data petugas...</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="afdeling">Afdeling</Label>
              <Input
                id="afdeling"
                name="afdeling"
                placeholder="Afdeling A"
                value={formData.afdeling}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jumlah_tenaga_kerja">Jumlah Tenaga Kerja</Label>
              <Input
                id="jumlah_tenaga_kerja"
                name="jumlah_tenaga_kerja"
                type="number"
                placeholder="25"
                value={formData.jumlah_tenaga_kerja}
                onChange={handleChange}
                required
                min="1"
              />
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="luas_panen">Luas Panen (Ha)</Label>
              <Input
                id="luas_panen"
                name="luas_panen"
                type="number"
                step="0.01"
                placeholder="15.5"
                value={formData.luas_panen}
                onChange={handleChange}
                required
                min="0.01"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tandan_panen">Tandan Panen</Label>
              <Input
                id="tandan_panen"
                name="tandan_panen"
                type="number"
                placeholder="1250"
                value={formData.tandan_panen}
                onChange={handleChange}
                min="0"
              />
            </div>
          </div>

          {/* Row 4 */}
          <div className="space-y-2">
            <Label htmlFor="brondol_panen">Brondol Panen</Label>
            <Input
              id="brondol_panen"
              name="brondol_panen"
              type="number"
              placeholder="45"
              value={formData.brondol_panen}
              onChange={handleChange}
              min="0"
            />
          </div>

          {/* Keterangan */}
          <div className="space-y-2">
            <Label htmlFor="keterangan">Keterangan</Label>
            <Textarea
              id="keterangan"
              name="keterangan"
              placeholder="Catatan tambahan tentang hasil panen..."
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
              'Simpan Data Panen'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}