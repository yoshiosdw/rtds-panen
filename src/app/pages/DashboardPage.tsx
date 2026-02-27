// ================================
// 🏠 DASHBOARD PAGE
// ================================

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { useDataStore } from '../stores/dataStore';
import { enableAutoSync, forceSyncNow } from '../services/syncService';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { SyncIndicator } from '../components/SyncIndicator';
import { PanenForm } from '../components/PanenForm';
import { TbsForm } from '../components/TbsForm';
import { GiatPejabatForm } from '../components/GiatPejabatForm';
import { ChatForm } from '../components/ChatForm';
import { DataTable } from '../components/DataTable';
import { BottomNav } from '../components/BottomNav';
import { LogOut, Leaf, RefreshCw, Plus, X, Shield, MessageSquare, ClipboardList, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router';
import { usePwaStore } from '../stores/pwaStore';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  
  // Data Store using stable selectors
  const panenList = useDataStore(state => state.panenList);
  const panenLoading = useDataStore(state => state.panenLoading);
  const panenMeta = useDataStore(state => state.panenMeta);
  const tbsList = useDataStore(state => state.tbsList);
  const tbsLoading = useDataStore(state => state.tbsLoading);
  const tbsMeta = useDataStore(state => state.tbsMeta);
  const chatList = useDataStore(state => state.chatList);
  const chatLoading = useDataStore(state => state.chatLoading);
  const chatMeta = useDataStore(state => state.chatMeta);
  const giatList = useDataStore(state => state.giatList);
  const giatLoading = useDataStore(state => state.giatLoading);
  const giatMeta = useDataStore(state => state.giatMeta);
  
  const fetchPanen = useDataStore(state => state.fetchPanen);
  const fetchTbs = useDataStore(state => state.fetchTbs);
  const fetchChat = useDataStore(state => state.fetchChat);
  const fetchGiat = useDataStore(state => state.fetchGiat);
  const fetchPetugas = useDataStore(state => state.fetchPetugas);
  const fetchRekanan = useDataStore(state => state.fetchRekanan);
  const refreshAll = useDataStore(state => state.refreshAll);

  const [refreshing, setRefreshing] = useState(false);
  const [showPanenForm, setShowPanenForm] = useState(false);
  const [showTbsForm, setShowTbsForm] = useState(false);
  const [showChatForm, setShowChatForm] = useState(false);
  const [showGiatForm, setShowGiatForm] = useState(false);
  const [editingGiat, setEditingGiat] = useState<any | null>(null);
  
  // PWA Global Store
  const { deferredPrompt, showInstallBtn, clearPrompt } = usePwaStore();

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      console.warn('❌ Attempted to install but no deferredPrompt available');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log('👤 PWA Install Outcome:', outcome);
    if (outcome === 'accepted') {
      clearPrompt();
    }
  };
  // 'admin HO' is treated the same as 'HO', 'admin PT' same as 'PT'
  const normalizeRole = (r?: any) => {
    if (!r) return '';
    const name = typeof r === 'string' ? r : r.name;
    if (!name) return '';
    const lower = name.trim().toLowerCase();
    if (lower === 'admin ho' || lower === 'superadmin') return 'HO';
    if (lower === 'admin pt') return 'PT';
    return name;
  };
  const effectiveRole = normalizeRole(user?.role);
  const effectiveLevel = normalizeRole(user?.level);
  const giatRoles = ['HO', 'PT', 'RH', 'GM', 'MGR', 'KA', 'KPAP'];
  const isGiatUser = user && (giatRoles.includes(effectiveRole) || giatRoles.includes(effectiveLevel));
  const isPanenTbsUser = user && !['GM', 'MGR', 'KA', 'PEJABAT'].includes(effectiveRole) && !['GM', 'MGR', 'KA', 'PEJABAT'].includes(effectiveLevel);
  const [activeTab, setActiveTab] = useState(effectiveRole === 'GM' || effectiveLevel === 'GM' || effectiveRole === 'PEJABAT' ? 'giat' : 'panen');

  // Pagination & Sorting state
  const [panenParams, setPanenParams] = useState({ page: 1, sortBy: 'tanggal', order: 'desc' as 'asc' | 'desc' });
  const [tbsParams, setTbsParams] = useState({ page: 1, sortBy: 'tanggal', order: 'desc' as 'asc' | 'desc' });
  const [chatParams, setChatParams] = useState({ page: 1, sortBy: 'createdAt', order: 'desc' as 'asc' | 'desc' });
  const [giatParams, setGiatParams] = useState({ page: 1, sortBy: 'tanggal', order: 'desc' as 'asc' | 'desc' });

  // 1. Auth Guard Effect
  useEffect(() => {
    if (!isAuthenticated) {
      console.log('DashboardPage: Not authenticated, redirecting to /');
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // 2. Data Fetching Effect
  useEffect(() => {
    if (!isAuthenticated) return;

    console.log('DashboardPage: Fetching data...');
    // Enable auto-sync
    enableAutoSync();

    // Fetch initial data
    fetchPanen(panenParams);
    fetchTbs(tbsParams);
    fetchChat(chatParams);
    fetchGiat(giatParams);
    fetchPetugas();
    fetchRekanan();
  }, [isAuthenticated, fetchPanen, fetchTbs, fetchChat, fetchGiat, fetchPetugas, fetchRekanan, panenParams, tbsParams, chatParams, giatParams]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSort = (type: 'panen' | 'tbs' | 'chat' | 'giat', field: string) => {
    if (type === 'panen') {
      setPanenParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    } else if (type === 'tbs') {
      setTbsParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    } else if (type === 'chat') {
      setChatParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    } else if (type === 'giat') {
      setGiatParams(prev => ({
        ...prev,
        sortBy: field,
        order: prev.sortBy === field && prev.order === 'desc' ? 'asc' : 'desc'
      }));
    }
  };

  const handleFormSuccess = (type: 'panen' | 'tbs' | 'chat' | 'giat') => {
    // Close form after successful submission
    if (type === 'panen') {
      setShowPanenForm(false);
      fetchPanen(panenParams);
    } else if (type === 'tbs') {
      setShowTbsForm(false);
      fetchTbs(tbsParams);
    } else if (type === 'chat') {
      setShowChatForm(false);
      fetchChat(chatParams);
    } else if (type === 'giat') {
      setShowGiatForm(false);
      fetchGiat(giatParams);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b fixed top-0 left-0 right-0 z-30">
        <div className="container mx-auto px-4 py-2 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-sm md:text-base">Plantation System</h1>
                <p className="text-[10px] md:text-sm text-gray-600 truncate max-w-[120px] md:max-w-none">
                  {user.nama} • {user.regionalName || user.regional}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <SyncIndicator />
              
              <div className="hidden md:flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    setRefreshing(true);
                    const result = await forceSyncNow();
                    setRefreshing(false);
                    if (result.synced > 0) {
                      toast.success(`✅ Berhasil sinkronisasi ${result.synced} data`);
                      refreshAll();
                    } else if (result.total === 0) {
                      toast.info('Data sudah sinkron');
                    } else if (result.failed > 0) {
                      toast.error(`Gagal sinkronisasi ${result.failed} data`);
                    }
                  }}
                  disabled={refreshing}
                  className="gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>Sinkron</span>
                </Button>

                {normalizeRole(user.role).toLowerCase() === 'ho' && (
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/admin" className="gap-2">
                      <Shield className="w-4 h-4" />
                      Manajemen
                    </Link>
                  </Button>
                )}
              </div>

              {showInstallBtn && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleInstallClick}
                  className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100 gap-1 md:gap-2 px-2 md:px-3 animate-pulse"
                >
                  <Download className="w-4 h-4" />
                  <span className="text-[10px] md:text-sm">Unduh App</span>
                </Button>
              )}

              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 md:mr-2" />
                <span className="hidden md:inline">Keluar</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-2 md:py-6 pt-20 md:pt-24">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 md:space-y-6">
          {(() => {
            const tabs = [
              { id: 'panen', show: isPanenTbsUser },
              { id: 'tbs', show: isPanenTbsUser },
              { id: 'giat', show: isGiatUser },
              { id: 'chat', show: true }
            ].filter(t => t.show);
            
            return (
              <TabsList className="flex w-full max-w-md gap-1 h-auto p-1 bg-muted rounded-xl">
                {isPanenTbsUser && <TabsTrigger value="panen" className="px-1 py-1.5 text-xs flex-1">Panen</TabsTrigger>}
                {isPanenTbsUser && <TabsTrigger value="tbs" className="px-1 py-1.5 text-xs flex-1">Penerimaan TBS</TabsTrigger>}
                {isGiatUser && <TabsTrigger value="giat" className="px-1 py-1.5 text-xs flex-1">Giat Pejabat</TabsTrigger>}
                <TabsTrigger value="chat" className="px-1 py-1.5 text-xs flex-1">Chat</TabsTrigger>
              </TabsList>
            );
          })()}

          {/* Panen Tab */}
          {isPanenTbsUser && (
            <TabsContent value="panen" className="space-y-4 md:space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Data Panen</h2>
                  <p className="text-sm text-gray-600 mt-1">Pencatatan hasil panen harian</p>
                </div>
                <Button 
                  onClick={() => setShowPanenForm(!showPanenForm)}
                  size="lg"
                  className="gap-2"
                >
                  {showPanenForm ? (
                    <>
                      <X className="h-5 w-5" />
                      Tutup
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Tambah Data
                    </>
                  )}
                </Button>
              </div>

              {showPanenForm && (
                <div className="animate-in slide-in-from-top-4 duration-300">
                  <PanenForm onSuccess={() => handleFormSuccess('panen')} />
                </div>
              )}

              <DataTable 
                type="panen" 
                data={panenList} 
                loading={panenLoading}
                meta={panenMeta}
                onPageChange={(page) => setPanenParams(prev => ({ ...prev, page }))}
                onSortChange={(field) => handleSort('panen', field)}
                sortField={panenParams.sortBy}
                sortOrder={panenParams.order}
              />
            </TabsContent>
          )}

          {/* TBS Tab */}
          {isPanenTbsUser && (
            <TabsContent value="tbs" className="space-y-4 md:space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Data Penerimaan TBS</h2>
                  <p className="text-sm text-gray-600 mt-1">Pencatatan penerimaan TBS di pabrik</p>
                </div>
                <Button 
                  onClick={() => setShowTbsForm(!showTbsForm)}
                  size="lg"
                  className="gap-2"
                >
                  {showTbsForm ? (
                    <>
                      <X className="h-5 w-5" />
                      Tutup
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Tambah Data
                    </>
                  )}
                </Button>
              </div>

              {showTbsForm && (
                <div className="animate-in slide-in-from-top-4 duration-300">
                  <TbsForm onSuccess={() => handleFormSuccess('tbs')} />
                </div>
              )}

              <DataTable 
                type="tbs" 
                data={tbsList} 
                loading={tbsLoading}
                meta={tbsMeta}
                onPageChange={(page) => setTbsParams(prev => ({ ...prev, page }))}
                onSortChange={(field) => handleSort('tbs', field)}
                sortField={tbsParams.sortBy}
                sortOrder={tbsParams.order}
              />
            </TabsContent>
          )}

          {/* GIAT PEJABAT Tab */}
          <TabsContent value="giat" className="space-y-4 md:space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Giat Pejabat</h2>
                <p className="text-sm text-gray-600 mt-1">Pencatatan giat harian GM / Manager</p>
              </div>
              {(['GM', 'MGR', 'KA'].includes(effectiveRole) || ['GM', 'MGR', 'KA'].includes(effectiveLevel)) && (
                <Button 
                  onClick={() => {
                    setShowGiatForm(!showGiatForm);
                    setEditingGiat(null);
                  }}
                  size="lg"
                  className="gap-2"
                >
                  {showGiatForm ? (
                    <>
                      <X className="h-5 w-5" />
                      Tutup
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Tambah Giat
                    </>
                  )}
                </Button>
              )}
            </div>

            {showGiatForm && (
              <div className="animate-in slide-in-from-top-4 duration-300">
                <GiatPejabatForm 
                  initialData={editingGiat}
                  onSuccess={() => {
                    handleFormSuccess('giat');
                    setEditingGiat(null);
                  }}
                  onCancel={() => {
                    setShowGiatForm(false);
                    setEditingGiat(null);
                  }}
                />
              </div>
            )}

            <DataTable 
              type="giat" 
              data={giatList} 
              loading={giatLoading}
              meta={giatMeta}
              onPageChange={(page) => setGiatParams(prev => ({ ...prev, page }))}
              onSortChange={(field) => handleSort('giat', field)}
              sortField={giatParams.sortBy}
              sortOrder={giatParams.order}
              userRole={effectiveRole}
              onEdit={(item) => {
                setEditingGiat(item);
                setShowGiatForm(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </TabsContent>
          
          {/* Chat Tab */}
          <TabsContent value="chat" className="space-y-4 md:space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chat / Laporan</h2>
                <p className="text-sm text-gray-600 mt-1">Layanan komunikasi dan pelaporan operasional</p>
              </div>
              <Button 
                onClick={() => setShowChatForm(!showChatForm)}
                size="lg"
                className="gap-2"
              >
                {showChatForm ? (
                  <>
                    <X className="h-5 w-5" />
                    Tutup
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5" />
                    Kirim Laporan
                  </>
                )
                }
              </Button>
            </div>

            {showChatForm && (
              <div className="animate-in slide-in-from-top-4 duration-300">
                <ChatForm onSuccess={() => handleFormSuccess('chat')} />
              </div>
            )}

            <DataTable 
              type="chat" 
              data={chatList} 
              loading={chatLoading}
              meta={chatMeta}
              onPageChange={(page) => setChatParams(prev => ({ ...prev, page }))}
              onSortChange={(field) => handleSort('chat', field)}
              sortField={chatParams.sortBy}
              sortOrder={chatParams.order}
            />
          </TabsContent>


        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12 mb-8 md:mb-0">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-600">
            <p>
              copyright@2026, RTDS-INDONESIA
            </p>
            <p className="mt-2 text-xs">
              ✨ Production-ready PWA with offline sync
            </p>
          </div>
        </div>
      </footer>

      <BottomNav />

      {/* Floating Chat Button */}
      <button 
        onClick={() => setActiveTab('chat')}
        className="fixed bottom-20 right-4 w-14 h-14 bg-green-600 text-white rounded-full shadow-2xl flex items-center justify-center z-40 hover:bg-green-700 transition-all md:hidden animate-bounce"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    </div>
  );
}