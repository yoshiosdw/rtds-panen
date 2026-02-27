import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, UserPlus, Users, Briefcase, ArrowUpDown, ArrowUp, ArrowDown, Shield } from 'lucide-react';
import { apiService, petugasApi, hierarkiApi, authApi, rekananApi, roleApi } from '../services/api';
import { BottomNav } from '../components/BottomNav';
import { Pagination } from '../components/Pagination';
import { SearchableSelect } from '../components/ui/searchable-select';
import { Trash2, Edit2, PlusCircle } from 'lucide-react';

export default function ManagementPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  
  const normalizeRole = (r?: any) => {
    if (!r) return '';
    const name = typeof r === 'string' ? r : r.name;
    return name || '';
  };
  
  const [loading, setLoading] = useState(false);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [petugasList, setPetugasList] = useState<any[]>([]);
  const [rekananList, setRekananList] = useState<any[]>([]);
  const [rolesList, setRolesList] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);

  // Metadata states
  const [usersMeta, setUsersMeta] = useState<any>(null);
  const [petugasMeta, setPetugasMeta] = useState<any>(null);
  const [rekananMeta, setRekananMeta] = useState<any>(null);

  // Params states
  const [usersParams, setUsersParams] = useState({ page: 1, sortBy: 'id_user', order: 'desc' as 'asc' | 'desc' });
  const [petugasParams, setPetugasParams] = useState({ page: 1, sortBy: 'nama', order: 'asc' as 'asc' | 'desc' });
  const [rekananParams, setRekananParams] = useState({ page: 1, sortBy: 'nama_pks', order: 'asc' as 'asc' | 'desc' });

  // Form states
  const [userForm, setUserForm] = useState({
    nama: '',
    email: '',
    password: '',
    role_id: '',
    perusahaan: '',
    regional: '',
    regionalName: ''
  });

  const [roleForm, setRoleForm] = useState({
    id: null as number | null,
    name: ''
  });

  const [petugasForm, setPetugasForm] = useState({
    id_petugas: '',
    nama: '',
    nik: '',
    jabatan: '',
    perusahaan: '',
    regional: '',
    regionalName: ''
  });

  const [rekananForm, setRekananForm] = useState({
    id_rekanan: '',
    nama_pks: '',
    jenis_rekanan: 'PKS',
    alamat: ''
  });

  useEffect(() => {
    const roleName = normalizeRole(user?.role).toLowerCase();
    if (!isAuthenticated || (roleName !== 'superadmin' && roleName !== 'admin ho')) {
      navigate('/', { replace: true });
      return;
    }
    fetchData();
  }, [isAuthenticated, user, navigate, usersParams, petugasParams, rekananParams]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uRes, pRes, rRes, cRes, rlRes] = await Promise.all([
        authApi.getUsers(usersParams),
        petugasApi.getAll(petugasParams),
        rekananApi.getAll(rekananParams),
        hierarkiApi.getCompanies(),
        roleApi.getAll()
      ]);
      if (uRes.success) {
        setUsersList(uRes.data);
        setUsersMeta(uRes.meta);
      }
      if (pRes.success) {
        setPetugasList(pRes.data);
        setPetugasMeta(pRes.meta);
      }
      if (rRes.success) {
        setRekananList(rRes.data);
        setRekananMeta(rRes.meta);
      }
      if (cRes.success) setCompanies(cRes.data);
      if (rlRes.success && Array.isArray(rlRes.data)) {
        setRolesList(rlRes.data);
        if (rlRes.data.length > 0 && !userForm.role_id) {
          setUserForm(prev => ({ ...prev, role_id: String(rlRes.data[0].id) }));
        }
      }
    } catch (error) {
      toast.error('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (type: 'users' | 'petugas' | 'rekanan', field: string) => {
    if (type === 'users') {
      setUsersParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    } else if (type === 'petugas') {
      setPetugasParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    } else if (type === 'rekanan') {
      setRekananParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    }
  };

  const SortHead = ({ type, field, children }: { type: 'users' | 'petugas' | 'rekanan', field: string, children: React.ReactNode }) => {
    const params = type === 'users' ? usersParams : type === 'petugas' ? petugasParams : rekananParams;
    const isSorted = params.sortBy === field;
    return (
      <TableHead>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => handleSort(type, field)}
          className="-ml-4 h-8 gap-1 font-bold"
        >
          {children}
          {isSorted ? (
            params.order === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-30" />
          )}
        </Button>
      </TableHead>
    );
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.createUser({
        ...userForm,
        id_user: `USR_${Date.now()}`
      });
      toast.success('User berhasil dibuat');
      setUserForm({ nama: '', email: '', password: '', role_id: rolesList[0]?.id || '', perusahaan: '', regional: '', regionalName: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal membuat user');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (roleForm.id) {
        await roleApi.update(roleForm.id, { name: roleForm.name });
        toast.success('Role berhasil diperbarui');
      } else {
        await roleApi.create({ name: roleForm.name });
        toast.success('Role berhasil dibuat');
      }
      setRoleForm({ id: null, name: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan role');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus role ini?')) return;
    setLoading(true);
    try {
      await roleApi.delete(id);
      toast.success('Role berhasil dihapus');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menghapus role');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePetugas = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.post('/petugas', petugasForm);
      toast.success('Petugas berhasil dibuat');
      setPetugasForm({ id_petugas: '', nama: '', nik: '', jabatan: '', perusahaan: '', regional: '', regionalName: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal membuat petugas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRekanan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.post('/rekanan', rekananForm);
      toast.success('Rekanan berhasil dibuat');
      setRekananForm({ id_rekanan: '', nama_pks: '', jenis_rekanan: 'PKS', alamat: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal membuat rekanan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24">
      <header className="bg-white border-b py-2 md:py-4 fixed top-0 left-0 right-0 z-30">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="w-8 h-8 md:w-10 md:h-10">
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
            <h1 className="text-base md:text-xl font-bold">Manajemen Sistem</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-1 pt-20 md:pt-24">
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users" className="gap-2">
              <Users className="w-4 h-4" /> User
            </TabsTrigger>
            <TabsTrigger value="petugas" className="gap-2">
              <Briefcase className="w-4 h-4" /> Petugas
            </TabsTrigger>
            <TabsTrigger value="rekanan" className="gap-2">
              <Users className="w-4 h-4" /> Rekanan
            </TabsTrigger>
            <TabsTrigger value="roles" className="gap-2">
              <Shield className="w-4 h-4" /> Role
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-1 h-fit">
                <CardHeader>
                  <CardTitle>Tambah User Baru</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nama Lengkap</Label>
                      <Input required value={userForm.nama} onChange={e => setUserForm({...userForm, nama: e.target.value})} placeholder="Nama Sesuai KTP" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input type="email" required value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} placeholder="email@perusahaan.com" />
                      </div>
                      <div className="space-y-2">
                        <Label>Password</Label>
                        <Input type="password" required value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} placeholder="••••••••" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Role</Label>
                      <SearchableSelect
                        options={(Array.isArray(rolesList) ? rolesList : []).map(r => ({ value: String(r.id), label: r.name }))}
                        value={String(userForm.role_id)}
                        onValueChange={(v) => setUserForm({...userForm, role_id: v})}
                        placeholder="Pilih Role"
                        searchPlaceholder="Cari role..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Perusahaan</Label>
                        <SearchableSelect
                          options={companies.map(c => ({ value: String(c.id), label: c.nama }))}
                          value={String(userForm.perusahaan)}
                          onValueChange={async (val) => {
                            const res = await hierarkiApi.getAncestor(val);
                            setUserForm({
                              ...userForm,
                              perusahaan: val,
                              regional: res.success ? res.data.regional?.id || '' : '',
                              regionalName: res.success ? res.data.regional?.nama || '' : ''
                            });
                          }}
                          placeholder="Pilih Perusahaan"
                          searchPlaceholder="Cari perusahaan..."
                          emptyText="Perusahaan tidak ditemukan."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Regional</Label>
                        <Input readOnly value={userForm.regionalName} placeholder="Terisi otomatis" />
                      </div>
                    </div>

                    <Button disabled={loading} className="w-full">
                      {loading ? <Loader2 className="animate-spin mr-2" /> : <UserPlus className="mr-2 w-4 h-4" />}
                      Simpan User
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 overflow-hidden">
                <CardHeader>
                  <CardTitle>Daftar User</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-6 space-y-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <SortHead type="users" field="nama">Nama</SortHead>
                          <SortHead type="users" field="email">Email</SortHead>
                          <SortHead type="users" field="role">Role</SortHead>
                          <TableHead>Regional</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Array.isArray(usersList) && usersList.map(u => (
                          <TableRow key={u.id_user}>
                            <TableCell className="font-medium whitespace-nowrap">
                              <div className="uppercase">{u.nama}</div>
                              <div className="text-[10px] text-gray-500 font-normal uppercase">{u.perusahaanName || u.perusahaan}</div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">{u.email}</TableCell>
                            <TableCell>
                              <Badge variant={normalizeRole(u.role).toLowerCase().includes('admin') ? 'default' : 'secondary'}>
                                {normalizeRole(u.role)}
                              </Badge>
                            </TableCell>
                            <TableCell className="whitespace-nowrap uppercase">{u.regionalName || u.regional}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {usersMeta && (
                    <Pagination 
                      currentPage={usersMeta.page}
                      totalPages={usersMeta.totalPages}
                      onPageChange={(page) => setUsersParams(prev => ({ ...prev, page }))}
                      loading={loading}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="petugas">
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-1 h-fit">
                <CardHeader>
                  <CardTitle>Tambah Petugas Baru</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreatePetugas} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>ID Petugas</Label>
                        <Input placeholder="PET001" required value={petugasForm.id_petugas} onChange={e => setPetugasForm({...petugasForm, id_petugas: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label>NIK</Label>
                        <Input required value={petugasForm.nik} onChange={e => setPetugasForm({...petugasForm, nik: e.target.value})} placeholder="16 Digit NIK" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Nama Lengkap</Label>
                      <Input required value={petugasForm.nama} onChange={e => setPetugasForm({...petugasForm, nama: e.target.value})} placeholder="Nama Sesuai KTP" />
                    </div>

                    <div className="space-y-2">
                      <Label>Jabatan</Label>
                      <Input required value={petugasForm.jabatan} onChange={e => setPetugasForm({...petugasForm, jabatan: e.target.value})} placeholder="Contoh: Mandor" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Perusahaan</Label>
                        <SearchableSelect
                          options={companies.map(c => ({ value: String(c.id), label: c.nama }))}
                          value={String(petugasForm.perusahaan)}
                          onValueChange={async (val) => {
                            const res = await hierarkiApi.getAncestor(val);
                            setPetugasForm({
                              ...petugasForm,
                              perusahaan: val,
                              regional: res.success ? res.data.regional?.id || '' : '',
                              regionalName: res.success ? res.data.regional?.nama || '' : ''
                            });
                          }}
                          placeholder="Pilih Perusahaan"
                          searchPlaceholder="Cari perusahaan..."
                          emptyText="Perusahaan tidak ditemukan."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Regional</Label>
                        <Input readOnly value={petugasForm.regionalName} placeholder="Terisi otomatis" />
                      </div>
                    </div>

                    <Button disabled={loading} className="w-full">
                      {loading ? <Loader2 className="animate-spin mr-2" /> : 'Simpan Petugas'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 overflow-hidden">
                <CardHeader>
                  <CardTitle>Daftar Petugas</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-6 space-y-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <SortHead type="petugas" field="id_petugas">ID</SortHead>
                          <SortHead type="petugas" field="nama">Nama</SortHead>
                          <SortHead type="petugas" field="nik">NIK</SortHead>
                          <TableHead>Regional</TableHead>
                          <SortHead type="petugas" field="status">Status</SortHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Array.isArray(petugasList) && petugasList.map(p => (
                          <TableRow key={p.id_petugas}>
                            <TableCell className="font-mono text-xs whitespace-nowrap">{p.id_petugas}</TableCell>
                            <TableCell className="font-medium whitespace-nowrap">
                              <div className="uppercase">{p.nama}</div>
                              <div className="text-[10px] text-gray-500 font-normal uppercase">{p.perusahaanName || p.perusahaan}</div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">{p.nik}</TableCell>
                            <TableCell className="whitespace-nowrap uppercase">{p.regionalName || p.regional}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{p.status}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {petugasMeta && (
                    <Pagination 
                      currentPage={petugasMeta.page}
                      totalPages={petugasMeta.totalPages}
                      onPageChange={(page) => setPetugasParams(prev => ({ ...prev, page }))}
                      loading={loading}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="rekanan">
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-1 h-fit">
                <CardHeader>
                  <CardTitle>Tambah Rekanan Baru</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateRekanan} className="space-y-4">
                    <div className="space-y-2">
                      <Label>ID Rekanan</Label>
                      <Input placeholder="REK001" required value={rekananForm.id_rekanan} onChange={e => setRekananForm({...rekananForm, id_rekanan: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Nama PKS / Rekanan</Label>
                      <Input required value={rekananForm.nama_pks} onChange={e => setRekananForm({...rekananForm, nama_pks: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Jenis Rekanan</Label>
                      <SearchableSelect
                        options={[
                          { value: 'PKS', label: 'PKS' },
                          { value: 'Transportir', label: 'Transportir' },
                          { value: 'Supplier', label: 'Supplier' },
                          { value: 'Kontraktor', label: 'Kontraktor' },
                          { value: 'Lainnya', label: 'Lainnya' },
                        ]}
                        value={rekananForm.jenis_rekanan}
                        onValueChange={(v) => setRekananForm({...rekananForm, jenis_rekanan: v})}
                        placeholder="Pilih Jenis Rekanan"
                        searchPlaceholder="Cari jenis..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Alamat</Label>
                      <Input value={rekananForm.alamat} onChange={e => setRekananForm({...rekananForm, alamat: e.target.value})} />
                    </div>
                    <Button disabled={loading} className="w-full">
                      {loading ? <Loader2 className="animate-spin mr-2" /> : 'Simpan Rekanan'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 overflow-hidden">
                <CardHeader>
                  <CardTitle>Daftar Rekanan</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-6 space-y-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <SortHead type="rekanan" field="id_rekanan">ID</SortHead>
                          <SortHead type="rekanan" field="nama_pks">Nama</SortHead>
                          <SortHead type="rekanan" field="jenis_rekanan">Jenis</SortHead>
                          <TableHead>Alamat</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Array.isArray(rekananList) && rekananList.map(r => (
                          <TableRow key={r.id_rekanan}>
                            <TableCell className="font-mono text-xs whitespace-nowrap">{r.id_rekanan}</TableCell>
                            <TableCell className="font-medium whitespace-nowrap uppercase">{r.nama_pks}</TableCell>
                            <TableCell className="whitespace-nowrap uppercase">{r.jenis_rekanan}</TableCell>
                            <TableCell className="max-w-xs truncate uppercase">{r.alamat}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {rekananMeta && (
                    <Pagination 
                      currentPage={rekananMeta.page}
                      totalPages={rekananMeta.totalPages}
                      onPageChange={(page) => setRekananParams(prev => ({ ...prev, page }))}
                      loading={loading}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="roles">
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-1 h-fit">
                <CardHeader>
                  <CardTitle>{roleForm.id ? 'Edit Role' : 'Tambah Role Baru'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateOrUpdateRole} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nama Role</Label>
                      <Input required value={roleForm.name} onChange={e => setRoleForm({...roleForm, name: e.target.value})} placeholder="Contoh: Manager" />
                    </div>
                    <div className="flex gap-2">
                       {roleForm.id && (
                        <Button type="button" variant="outline" onClick={() => setRoleForm({ id: null, name: '' })}>
                          Batal
                        </Button>
                      )}
                      <Button disabled={loading} className="flex-1">
                        {loading ? <Loader2 className="animate-spin mr-2" /> : (roleForm.id ? 'Update Role' : 'Simpan Role')}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 overflow-hidden">
                <CardHeader>
                  <CardTitle>Daftar Role</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-6 space-y-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Nama Role</TableHead>
                          <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Array.isArray(rolesList) && rolesList.map(r => (
                          <TableRow key={r.id}>
                            <TableCell>{r.id}</TableCell>
                            <TableCell className="font-medium uppercase">{r.name}</TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button variant="ghost" size="icon" onClick={() => setRoleForm({ id: r.id, name: r.name })}>
                                <Edit2 className="w-4 h-4 text-blue-600" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteRole(r.id)}>
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav />
    </div>
  );
}
