// ================================
// 💬 CHAT/LAPORAN FORM COMPONENT
// ================================

import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuthStore } from '../stores/authStore';
import { useDataStore } from '../stores/dataStore';
import { useSyncStore } from '../stores/syncStore';
import { chatApi } from '../services/mockApi';
import { addToQueue } from '../services/offlineQueue';
import { mockDB } from '../services/mockDatabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { Loader2, Send, Upload, Camera } from 'lucide-react';
import type { Chat } from '../services/mockDatabase';

const APLIKASI_LIST = [
  'PANEN',
  'TBS',
  'UMUM',
  'MAINTENANCE',
  'KEAMANAN'
];

interface ChatFormProps {
  onSuccess?: () => void;
}

export function ChatForm({ onSuccess }: ChatFormProps) {
  const { user, token } = useAuthStore();
  const { addChatOptimistic, petugasList, fetchPetugas } = useDataStore();
  const { updateQueueCount, isOnline } = useSyncStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    pelapor: '',
    aplikasi: '',
    nomer_aplikasi: '',
    laporan: '',
    foto_laporan: null as File | null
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 4MB)
      if (file.size > 4 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 4MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error('File harus berupa gambar');
        return;
      }

      setFormData(prev => ({ ...prev, foto_laporan: file }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, foto_laporan: null }));
    setPreviewImage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !token) {
      toast.error('Anda harus login terlebih dahulu');
      return;
    }

    if (!formData.pelapor) {
      toast.error('Pilih pelapor terlebih dahulu');
      return;
    }

    setIsSubmitting(true);

    try {
      const client_id = `chat_${uuid()}`;
      
      // Get pelapor data
      const selectedPelapor = mockDB.findUserByName(formData.pelapor);
      if (!selectedPelapor) {
        toast.error('Pelapor tidak ditemukan');
        setIsSubmitting(false);
        return;
      }

      // Get mock location
      const lokasi = mockDB.getMockLocation();

      // Convert image to base64 (in production, upload to server)
      let fotoBase64 = null;
      if (formData.foto_laporan) {
        const reader = new FileReader();
        fotoBase64 = await new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(formData.foto_laporan!);
        });
      }

      const payload = {
        client_id,
        pelapor: formData.pelapor,
        aplikasi: formData.aplikasi,
        nomer_aplikasi: formData.nomer_aplikasi,
        laporan: formData.laporan,
        foto_laporan: fotoBase64,
        status: 'OPEN',
        lokasi,
        email_user: selectedPelapor.email,
        userId: selectedPelapor.id_user
      };

      const optimisticChat: Chat = {
        id: client_id,
        id_chat: client_id,
        client_id,
        pelapor: formData.pelapor,
        aplikasi: formData.aplikasi,
        nomer_aplikasi: formData.nomer_aplikasi,
        laporan: formData.laporan,
        foto_laporan: fotoBase64,
        status: 'OPEN',
        tanggal: new Date(),
        lokasi,
        email_user: selectedPelapor.email,
        userId: selectedPelapor.id_user,
        createdAt: new Date()
      };

      // ALWAYS save locally first as per user request for immediate visibility
      await addToQueue({
        method: 'POST',
        endpoint: '/api/chat',
        payload
      });

      addChatOptimistic({ ...optimisticChat, isPending: true });
      await updateQueueCount();
      
      // Trigger sync immediately if online
      useSyncStore.getState().performSync();

      toast.success('📦 Laporan tersimpan di lokal (Akan terkirim saat online)');
      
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
      pelapor: '',
      aplikasi: '',
      nomer_aplikasi: '',
      laporan: '',
      foto_laporan: null
    });
    setPreviewImage(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kirim Laporan</CardTitle>
        <CardDescription>
          Komunikasi dan laporan operasional
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pelapor">Pelapor</Label>
              <Select 
                value={formData.pelapor} 
                onValueChange={(value) => handleSelectChange('pelapor', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Pelapor" />
                </SelectTrigger>
                <SelectContent>
                  {petugasList.map(p => (
                    <SelectItem key={p.id} value={p.nama}>{p.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="aplikasi">Aplikasi</Label>
              <Select 
                value={formData.aplikasi} 
                onValueChange={(value) => handleSelectChange('aplikasi', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Aplikasi" />
                </SelectTrigger>
                <SelectContent>
                  {APLIKASI_LIST.map(app => (
                    <SelectItem key={app} value={app}>{app}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2 */}
          <div className="space-y-2">
            <Label htmlFor="nomer_aplikasi">Nomer Aplikasi</Label>
            <Input
              id="nomer_aplikasi"
              name="nomer_aplikasi"
              placeholder="NTR-P-20260219-001 (opsional)"
              value={formData.nomer_aplikasi}
              onChange={handleChange}
            />
          </div>

          {/* Laporan */}
          <div className="space-y-2">
            <Label htmlFor="laporan">Laporan</Label>
            <Textarea
              id="laporan"
              name="laporan"
              placeholder="Tuliskan laporan atau pesan..."
              value={formData.laporan}
              onChange={handleChange}
              required
              rows={5}
              className="resize-none"
            />
          </div>

          {/* Foto Upload */}
          <div className="space-y-2">
            <Label htmlFor="foto_laporan">Foto Laporan (Opsional)</Label>
            
            {!previewImage ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <input
                  id="foto_laporan"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label 
                  htmlFor="foto_laporan" 
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Camera className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">
                    Klik untuk Ambil Foto
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    PNG, JPG, max 5MB
                  </span>
                </label>
              </div>
            ) : (
              <div className="relative">
                <img 
                  src={previewImage} 
                  alt="Preview" 
                  className="w-full h-48 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={removeImage}
                  className="absolute top-2 right-2"
                >
                  Hapus
                </Button>
              </div>
            )}
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Status:</span>
            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
              OPEN
            </Badge>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Kirim Laporan
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}