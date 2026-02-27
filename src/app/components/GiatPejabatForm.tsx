// ================================
// 👮 GIAT GM FORM COMPONENT
// ================================

import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuthStore } from '../stores/authStore';
import { useDataStore } from '../stores/dataStore';
import { useSyncStore } from '../stores/syncStore';
import { giatPejabatApi } from '../services/api';
import { addToQueue } from '../services/offlineQueue';
import { mockDB } from '../services/mockDatabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { Loader2, Camera, X, MapPin } from 'lucide-react';
import type { GiatPejabat } from '../services/mockDatabase';

interface GiatPejabatFormProps {
  onSuccess?: () => void;
  initialData?: GiatPejabat | null;
  onCancel?: () => void;
}

export function GiatPejabatForm({ onSuccess, initialData, onCancel }: GiatPejabatFormProps) {
  const { user, token } = useAuthStore();
  const { addGiatOptimistic, updateGiatOptimistic } = useDataStore();
  const { updateQueueCount } = useSyncStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null, null]);
  
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    kegiatan: '',
    peserta: '',
    usulan_masukan: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        tanggal: initialData.tanggal ? new Date(initialData.tanggal).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        kegiatan: initialData.kegiatan || '',
        peserta: initialData.peserta || '',
        usulan_masukan: initialData.usulan_masukan || '',
      });
      setPhotos([
        initialData.foto1 || null,
        initialData.foto2 || null,
        initialData.foto3 || null,
        initialData.foto4 || null,
        initialData.foto5 || null,
      ]);
    }
  }, [initialData]);

  const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        toast.error('Ukuran foto maksimal 4MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const newPhotos = [...photos];
        newPhotos[index] = reader.result as string;
        setPhotos(newPhotos);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = [...photos];
    newPhotos[index] = null;
    setPhotos(newPhotos);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !token) {
      toast.error('Anda harus login terlebih dahulu');
      return;
    }

    if (!photos[0]) {
      toast.error('Foto ke-1 wajib diisi');
      return;
    }

    setIsSubmitting(true);

    try {
      const client_id = uuid();
      const lokasi = mockDB.getMockLocation(); // In real app, use navigator.geolocation

      const payload = {
        client_id,
        tanggal: formData.tanggal,
        nama_pejabat: user.nama,
        jabatan: user.wilayah_coverage || user.level || (typeof user.role === 'string' ? user.role : user.role?.name) || 'user',
        kpap: (user as any).kpapId || user.perusahaan,
        region: (user as any).regionId || user.regional,
        distrik: (user as any).distrikId || user.wilayah_coverage,
        foto1: photos[0],
        foto2: photos[1],
        foto3: photos[2],
        foto4: photos[3],
        foto5: photos[4],
        lokasi,
        kegiatan: formData.kegiatan,
        peserta: formData.peserta,
        usulan_masukan: formData.usulan_masukan,
        userId: user.id_user
      };

      const optimisticGiat: GiatPejabat = {
        id: client_id,
        client_id,
        tanggal: new Date(formData.tanggal),
        nama_pejabat: user.nama,
        jabatan: user.wilayah_coverage || user.level || (typeof user.role === 'string' ? user.role : user.role?.name) || 'user',
        kpap: (user as any).kpapId || user.perusahaan,
        region: (user as any).regionId || user.regional,
        distrik: (user as any).distrikId || user.wilayah_coverage,
        kpapName: (user as any).kpapName,
        regionName: (user as any).regionName,
        distrikName: (user as any).distrikName,
        foto1: photos[0],
        foto2: photos[1] || undefined,
        foto3: photos[2] || undefined,
        foto4: photos[3] || undefined,
        foto5: photos[4] || undefined,
        lokasi,
        kegiatan: formData.kegiatan,
        peserta: formData.peserta,
        usulan_masukan: formData.usulan_masukan,
        userId: user.id_user,
        createdAt: new Date()
      };

      if (initialData) {
        await addToQueue({
          method: 'PATCH',
          endpoint: `/api/giat-pejabat/${initialData.id}`,
          payload
        });
        updateGiatOptimistic({ 
          ...initialData, 
          ...payload, 
          tanggal: new Date(payload.tanggal), 
          isPending: true,
          foto2: payload.foto2 || undefined,
          foto3: payload.foto3 || undefined,
          foto4: payload.foto4 || undefined,
          foto5: payload.foto5 || undefined
        });
        toast.success('📦 Update Giat tersimpan (Siap disinkronkan)');
      } else {
        await addToQueue({
          method: 'POST',
          endpoint: '/api/giat-pejabat',
          payload
        });
        addGiatOptimistic({ ...optimisticGiat, isPending: true });
        toast.success('📦 Giat tersimpan (Siap disinkronkan)');
      }

      await updateQueueCount();
      
      // Trigger sync
      useSyncStore.getState().performSync();
      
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
      kegiatan: '',
      peserta: '',
      usulan_masukan: '',
    });
    setPhotos([null, null, null, null, null]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialData ? 'Edit Giat Pejabat' : 'Input Giat Pejabat'}</CardTitle>
        <CardDescription>
          {initialData ? 'Ubah data giat yang sudah ada' : 'Catat giat harian'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tanggal">Tanggal</Label>
              <Input
                id="tanggal"
                type="date"
                value={formData.tanggal}
                onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Nama Pejabat</Label>
              <Input value={user?.nama || ''} disabled className="bg-gray-50 opacity-100" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>KPAP</Label>
              <Input value={(user as any)?.kpapName || '-'} disabled className="bg-gray-50 opacity-100" />
            </div>
            <div className="space-y-2">
              <Label>Region</Label>
              <Input value={(user as any)?.regionName || '-'} disabled className="bg-gray-50 opacity-100" />
            </div>
            <div className="space-y-2">
              <Label>Distrik</Label>
              <Input value={(user as any)?.distrikName || '-'} disabled className="bg-gray-50 opacity-100" />
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-gray-100 italic text-gray-700">
            <div className="space-y-2">
              <Label htmlFor="kegiatan">Kegiatan *</Label>
              <Textarea 
                id="kegiatan" 
                placeholder="Rincian kegiatan yang dilakukan..." 
                value={formData.kegiatan}
                onChange={(e) => setFormData({ ...formData, kegiatan: e.target.value })}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="peserta">Peserta *</Label>
              <Input 
                id="peserta" 
                placeholder="Daftar peserta yang hadir..." 
                value={formData.peserta}
                onChange={(e) => setFormData({ ...formData, peserta: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="usulan_masukan">Usulan dan Masukan *</Label>
              <Textarea 
                id="usulan_masukan" 
                placeholder="Usulan, tindak lanjut, atau masukan..." 
                value={formData.usulan_masukan}
                onChange={(e) => setFormData({ ...formData, usulan_masukan: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Foto Dokumentasi (Min. 1 Foto)</Label>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
              {photos.map((photo, index) => (
                <div key={index} className="relative aspect-square">
                  {photo ? (
                    <div className="w-full h-full relative group">
                      <img 
                        src={photo} 
                        alt={`Preview ${index + 1}`} 
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-500 hover:bg-green-50 transition-all">
                      <Camera className="w-6 h-6 text-gray-400" />
                      <span className="text-[10px] text-gray-500 mt-1">Foto {index + 1} {index === 0 && '*'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        capture="environment"
                        className="hidden" 
                        onChange={(e) => handleFileChange(index, e)}
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-200">
            <MapPin className="w-4 h-4 text-green-600" />
            <span>Lokasi akan diambil otomatis saat penyimpanan</span>
          </div>

          <div className="flex gap-3">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1 h-12 text-base">
                Batal
              </Button>
            )}
            <Button type="submit" disabled={isSubmitting} className="flex-1 h-12 text-base font-semibold">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                initialData ? 'Simpan Perubahan' : 'Simpan Giat'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
