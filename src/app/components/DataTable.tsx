import { useState } from 'react';
import { format, isSameDay } from 'date-fns';
import { id } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Calendar, CloudOff, RefreshCw, ArrowUpDown, ArrowUp, ArrowDown, Edit } from 'lucide-react';
import type { Panen, TbsTerima, Chat, GiatPejabat } from '../services/mockDatabase';
import { Pagination } from './Pagination';
import { getImageUrl } from '../services/api';

interface DataTableProps {
  type: 'panen' | 'tbs' | 'chat' | 'giat';
  data: Panen[] | TbsTerima[] | Chat[] | GiatPejabat[];
  loading: boolean;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange?: (page: number) => void;
  onSortChange?: (field: string) => void;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  userRole?: string;
  onEdit?: (item: any) => void;
}

export function DataTable({ 
  type, 
  data, 
  loading, 
  meta, 
  onPageChange, 
  onSortChange,
  sortField,
  sortOrder,
  userRole,
  onEdit
}: DataTableProps) {
  const [filterDate, setFilterDate] = useState<string>('');

  const getTitle = () => {
    switch (type) {
      case 'panen': return 'Data Panen';
      case 'tbs': return 'Penerimaan TBS';
      case 'chat': return 'Riwayat Chat';
      case 'giat': return 'Giat Pejabat';
    }
  };

  const getDescription = () => {
    switch (type) {
      case 'panen': return 'Riwayat pencatatan panen';
      case 'tbs': return 'Riwayat penerimaan TBS';
      case 'chat': return 'Riwayat komunikasi';
      case 'giat': return 'Pencatatan giat harian Pejabat / Manager';
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    return sortOrder === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  const SortHead = ({ field, children, className }: { field: string, children: React.ReactNode, className?: string }) => (
    <TableHead className={className}>
      <Button 
        variant="ghost" 
        onClick={() => onSortChange?.(field)}
        className="-ml-4 h-8 data-[state=open]:bg-accent"
      >
        {children}
        <SortIcon field={field} />
      </Button>
    </TableHead>
  );

  const filteredData = filterDate 
    ? data.filter(item => isSameDay(new Date(item.tanggal), new Date(filterDate)))
    : data;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{getTitle()}</CardTitle>
              <CardDescription>{getDescription()}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle>{getTitle()}</CardTitle>
            <CardDescription>
              {getDescription()} • {meta?.total || filteredData.length} entries
            </CardDescription>
          </div>
          
          <div className="flex items-center gap-2 max-w-xs w-full">
            <Calendar className="w-4 h-4 text-gray-400" />
            <Input 
              type="date" 
              value={filterDate} 
              onChange={(e) => setFilterDate(e.target.value)}
              className="h-9"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {type === 'panen' && (
                  <>
                    <SortHead field="tanggal">Tanggal</SortHead>
                    <SortHead field="ntr_panen">NTR</SortHead>
                    <SortHead field="petugas">Petugas</SortHead>
                    <TableHead>Afdeling</TableHead>
                    <TableHead>Tenaga Kerja</TableHead>
                    <TableHead>Luas (Ha)</TableHead>
                    <SortHead field="tandan_panen">Tandan</SortHead>
                    <TableHead>Brondol</TableHead>
                    <TableHead>Perusahaan</TableHead>
                    <TableHead>Regional</TableHead>
                  </>
                )}
                {type === 'tbs' && (
                  <>
                    <SortHead field="tanggal">Tanggal</SortHead>
                    <TableHead>NTR Kirim</TableHead>
                    <SortHead field="ntr_terima">NTR Terima</SortHead>
                    <SortHead field="petugas">Petugas</SortHead>
                    <SortHead field="nama_rekanan">Rekanan</SortHead>
                    <TableHead>Tandan</TableHead>
                    <TableHead>Netto 2</TableHead>
                    <SortHead field="total">Total</SortHead>
                    <TableHead>Regional</TableHead>
                    <TableHead>Foto</TableHead>
                  </>
                )}
                {type === 'chat' && (
                  <>
                    <SortHead field="createdAt">Waktu</SortHead>
                    <TableHead>Pelapor</TableHead>
                    <TableHead>Aplikasi</TableHead>
                    <TableHead>No. Aplikasi</TableHead>
                    <TableHead>Laporan</TableHead>
                    <TableHead>Status</TableHead>
                  </>
                )}
                {type === 'giat' && (
                  <>
                    <SortHead field="tanggal">Tanggal</SortHead>
                    <SortHead field="no_visit">No. Visit</SortHead>
                    <SortHead field="nama_pejabat">Nama Pejabat</SortHead>
                    <TableHead>Jabatan</TableHead>
                    <TableHead>KPAP</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Distrik</TableHead>
                    <TableHead>Kegiatan</TableHead>
                    <TableHead>Peserta</TableHead>
                     <TableHead>Usulan & Masukan</TableHead>
                    <TableHead>Foto</TableHead>
                    {(type === 'giat' && ['HO', 'PT'].includes(userRole || '')) && <TableHead className="w-[50px]">Aksi</TableHead>}
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {type === 'panen' && (filteredData as Panen[]).map((item) => (
                <TableRow key={item.id || item.client_id} className={item.isPending ? 'opacity-60 bg-gray-50/50' : ''}>
                  <TableCell className="whitespace-nowrap flex items-center gap-2">
                    {item.isPending && <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />}
                    {format(new Date(item.tanggal), 'dd MMM yyyy', { locale: id })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isPending ? 'outline' : 'secondary'} className="text-xs">
                      {item.isPending ? 'Pending Sync' : (item.ntr_panen || 'Pending')}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{item.petugas}</TableCell>
                  <TableCell>{item.afdeling}</TableCell>
                  <TableCell className="text-center">{item.jumlah_tenaga_kerja}</TableCell>
                  <TableCell className="text-right">
                    {Number(item.luas_panen).toLocaleString('id-ID', { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-green-700">
                    {item.tandan_panen.toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell className="text-right">{item.brondol_panen}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{(item as any).nama_ptName || item.nama_pt}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{(item as any).regionalName || item.regional}</TableCell>
                </TableRow>
              ))}

              {type === 'tbs' && (filteredData as TbsTerima[]).map((item) => (
                <TableRow key={item.id || item.client_id} className={item.isPending ? 'opacity-60 bg-gray-50/50' : ''}>
                  <TableCell className="whitespace-nowrap flex items-center gap-2">
                    {item.isPending && <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />}
                    {format(new Date(item.tanggal), 'dd MMM yyyy', { locale: id })}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{item.ntr_kirim}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isPending ? 'outline' : 'secondary'} className="text-xs">
                      {item.isPending ? 'Pending Sync' : (item.ntr_terima || 'Pending')}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{item.petugas}</TableCell>
                  <TableCell className="text-sm whitespace-nowrap">{item.nama_rekanan}</TableCell>
                  <TableCell className="text-right">
                    <div className="text-xs text-gray-600">
                      K: {item.tandan_kirim}
                    </div>
                    <div className="font-medium">
                      T: {item.tandan_terima}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {Number(item.netto2).toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg
                  </TableCell>
                  <TableCell className="text-right font-semibold text-green-700">
                    Rp {Number(item.total).toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{(item as any).regionalName || item.regional}</TableCell>
                  <TableCell>
                    {item.foto_slip_timbang && (
                      <div className="group relative">
                        <img 
                          src={getImageUrl(item.foto_slip_timbang)} 
                          alt="Slip Timbang" 
                          className="w-8 h-8 rounded border object-cover cursor-zoom-in group-hover:scale-150 transition-transform"
                        />
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}

              {type === 'chat' && (filteredData as Chat[]).map((item) => (
                <TableRow key={item.id || item.client_id} className={item.isPending ? 'opacity-60 bg-gray-50/50' : ''}>
                  <TableCell className="text-sm whitespace-nowrap flex items-center gap-2">
                    {item.isPending && <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />}
                    {format(new Date(item.createdAt || Date.now()), 'dd MMM HH:mm', { locale: id })}
                  </TableCell>
                  <TableCell className="font-medium">{(item as any).pelapor || item.email_user}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{(item as any).aplikasi || 'Web'}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {(item as any).nomer_aplikasi || '-'}
                  </TableCell>
                  <TableCell className="max-w-md">
                    <p className="line-clamp-2 text-sm">{item.pesan}</p>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={item.isPending ? 'outline' : (item.status === 'OPEN' ? 'default' : 'secondary')}
                      className={item.status === 'OPEN' && !item.isPending ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : ''}
                    >
                      </Badge>
                  </TableCell>
                </TableRow>
              ))}

              {type === 'giat' && (filteredData as GiatPejabat[]).map((item) => (
                <TableRow key={item.id || item.client_id} className={item.isPending ? 'opacity-60 bg-gray-50/50' : ''}>
                  <TableCell className="whitespace-nowrap flex items-center gap-2">
                    {item.isPending && <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />}
                    {format(new Date(item.tanggal), 'dd MMM yyyy', { locale: id })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isPending ? 'outline' : 'secondary'} className="text-xs">
                      {item.isPending ? 'Pending Sync' : (item.no_visit || 'Pending')}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{item.nama_pejabat}</TableCell>
                  <TableCell className="whitespace-nowrap">{item.jabatan}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{(item as any).kpapName || item.kpap}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{(item as any).regionName || item.region}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{(item as any).distrikName || item.distrik}</TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="line-clamp-2 text-sm">{item.kegiatan}</p>
                  </TableCell>
                  <TableCell className="max-w-[150px]">
                    <p className="line-clamp-2 text-sm">{item.peserta}</p>
                  </TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="line-clamp-2 text-sm">{item.usulan_masukan}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {item.foto1 ? '📷 Ada' : '❌ Tidak'}
                      </Badge>
                      {item.foto1 && (
                        <div className="group relative">
                          <img 
                            src={getImageUrl(item.foto1)} 
                            alt="Visit Photo" 
                            className="w-8 h-8 rounded border object-cover cursor-zoom-in group-hover:scale-150 transition-transform"
                          />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  {['HO', 'PT'].includes(userRole || '') && (
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onEdit?.(item)}
                        title="Edit Data"
                      >
                        <Edit className="h-4 w-4 text-blue-600" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {meta && onPageChange && (
          <Pagination 
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={onPageChange}
            loading={loading}
          />
        )}
      </CardContent>
    </Card>
  );
}