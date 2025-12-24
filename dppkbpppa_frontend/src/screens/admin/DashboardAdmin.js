import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  RefreshControl,
  Animated,
  Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import { STATUS_LABELS } from '../../utils/constants';
import LoadingScreen from '../../components/Loading';

const DashboardAdmin = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentPengaduan, setRecentPengaduan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  // Fungsi untuk parse data array/JSON dari backend
  const parseArrayData = (data) => {
    if (!data) return null;
    
    try {
      if (Array.isArray(data)) return data;
      if (typeof data === 'string') {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : null;
      }
      return null;
    } catch (error) {
      console.error('Error parsing array data:', error);
      return null;
    }
  };

  const loadDashboardData = async () => {
    try {
      const [statsResponse, pengaduanResponse] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllPengaduan()
      ]);

      // Parse data pengaduan
      const parsedPengaduan = pengaduanResponse.data.data.map(item => ({
        ...item,
        agama: parseArrayData(item.agama),
        pekerjaan: parseArrayData(item.pekerjaan),
        status_perkawinan: parseArrayData(item.status_perkawinan),
        jenis_kekerasan_perempuan: parseArrayData(item.jenis_kekerasan_perempuan),
        jenis_kekerasan_anak: parseArrayData(item.jenis_kekerasan_anak),
        lokasi_kekerasan: parseArrayData(item.lokasi_kekerasan)
      }));

      setStats(statsResponse.data.data);
      setRecentPengaduan(parsedPengaduan.slice(0, 5));
    } catch (error) {
      console.error('Load dashboard error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      })
    ]).start();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const getStatusColor = (status) => {
    const colors = {
      kasus_baru: '#f59e0b',
      verifikasi: '#2563eb', // Biru untuk admin
      sedang_tindak_lanjut: '#7c3aed',
      selesai: '#10b981'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusGradient = (status) => {
    const gradients = {
      kasus_baru: ['#f59e0b', '#fbbf24'],
      verifikasi: ['#2563eb', '#3b82f6'], // Biru untuk admin
      sedang_tindak_lanjut: ['#7c3aed', '#8b5cf6'],
      selesai: ['#10b981', '#34d399']
    };
    return gradients[status] || ['#6b7280', '#9ca3af'];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Helper untuk menampilkan jenis kekerasan
  const renderJenisKekerasan = (item) => {
    const jenisPerempuan = item.jenis_kekerasan_perempuan || [];
    const jenisAnak = item.jenis_kekerasan_anak || [];
    
    const allTypes = [...jenisPerempuan, ...jenisAnak];
    if (allTypes.length === 0) return 'Tidak ada jenis kekerasan';

    return allTypes.slice(0, 1).join(', ') + (allTypes.length > 1 ? '...' : '');
  };

  // Helper untuk menampilkan lokasi kekerasan
  const renderLokasiKekerasan = (item) => {
    const lokasi = item.lokasi_kekerasan || [];
    if (lokasi.length === 0) return 'Lokasi tidak diketahui';

    return lokasi[0] + (lokasi.length > 1 ? '...' : '');
  };

  const StatCard = ({ title, value, color, icon, gradient }) => (
    <Animated.View 
      style={[
        styles.statCard,
        { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }] 
        }
      ]}
    >
      <LinearGradient
        colors={gradient}
        style={styles.statGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.statContent}>
          <View style={styles.statIconContainer}>
            <Ionicons name={icon} size={24} color="#fff" />
          </View>
          <View style={styles.statTextContainer}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
          </View>
        </View>
        <View style={styles.statDecoration} />
      </LinearGradient>
    </Animated.View>
  );

  const QuickAction = ({ title, icon, colors, onPress }) => (
    <TouchableOpacity 
      style={styles.quickAction}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={colors}
        style={styles.quickActionGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.quickActionIconContainer}>
          <Ionicons name={icon} size={22} color="#fff" />
        </View>
        <Text style={styles.quickActionText}>{title}</Text>
        <View style={styles.quickActionArrow}>
          <Ionicons name="chevron-forward" size={14} color="#fff" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const PengaduanItem = ({ item, index }) => (
    <Animated.View
      key={item.id}
      style={[
        styles.pengaduanItem,
        {
          opacity: fadeAnim,
          transform: [
            { 
              translateY: slideAnim.interpolate({
                inputRange: [0, 50],
                outputRange: [0, -10 * (index + 1)]
              }) 
            }
          ]
        }
      ]}
    >
      <TouchableOpacity
        onPress={() => navigation.navigate('PengaduanDetail', { id: item.id })}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#ffffff', '#f8fafc']}
          style={styles.pengaduanGradient}
        >
          {/* Header dengan Nomor Form dan Status */}
          <View style={styles.pengaduanHeader}>
            <View style={styles.pengaduanTitleContainer}>
              <Text style={styles.nomorForm} numberOfLines={1}>
                {item.nomor_form || `#${item.id}`}
              </Text>
              <Text style={styles.pengaduanTitle} numberOfLines={2}>
                {item.nama || 'Pengaduan Tanpa Judul'}
              </Text>
            </View>
            <LinearGradient
              colors={getStatusGradient(item.status)}
              style={styles.statusBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="ellipse" size={6} color="#fff" style={styles.statusDot} />
              <Text style={styles.statusText}>
                {STATUS_LABELS[item.status] || item.status}
              </Text>
            </LinearGradient>
          </View>
          
          {/* Informasi Korban */}
          <View style={styles.korbanInfo}>
            <View style={styles.korbanRow}>
              <Ionicons name="location" size={12} color="#64748b" />
              <Text style={styles.korbanText} numberOfLines={1}>
                {item.kab_kota || 'Lokasi tidak diisi'}
              </Text>
            </View>
          </View>

          {/* Informasi Kasus */}
          <View style={styles.kasusInfo}>
            <View style={styles.kasusRow}>
              <View style={styles.kasusItem}>
                <Ionicons name="warning" size={10} color="#64748b" />
                <Text style={styles.kasusText} numberOfLines={1}>
                  {renderJenisKekerasan(item)}
                </Text>
              </View>
              <View style={styles.kasusItem}>
                <Ionicons name="business" size={10} color="#64748b" />
                <Text style={styles.kasusText} numberOfLines={1}>
                  {renderLokasiKekerasan(item)}
                </Text>
              </View>
            </View>
          </View>

          {/* Catatan Admin */}
          {item.catatan_admin && (
            <View style={styles.catatanContainer}>
              <Ionicons name="document-text" size={10} color="#64748b" />
              <Text style={styles.catatanText} numberOfLines={1}>
                {item.catatan_admin}
              </Text>
            </View>
          )}
          
          {/* Footer */}
          <View style={styles.pengaduanFooter}>
            <View style={styles.footerLeft}>
              <View style={styles.dateContainer}>
                <Ionicons name="calendar" size={10} color="#64748b" />
                <Text style={styles.pengaduanDate}>
                  {formatDate(item.created_at)}
                </Text>
              </View>
              {item.pelapor_via && (
                <View style={styles.pelaporContainer}>
                  <Ionicons 
                    name={item.pelapor_via === 'datang' ? 'person' : 'call'} 
                    size={10} 
                    color="#64748b" 
                  />
                  <Text style={styles.pelaporText}>
                    {item.pelapor_via === 'datang' ? 'Datang' : 'Telepon'}
                  </Text>
                </View>
              )}
            </View>
            <Ionicons name="chevron-forward" size={14} color="#2563eb" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  if (loading) {
    return <LoadingScreen message="Memuat dashboard..." />;
  }

  return (
    <View style={styles.container}>
      {/* Header dengan Gradient BIRU */}
      <LinearGradient
        colors={['#1e40af', '#2563eb', '#3b82f6']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#1e40af', '#2563eb']}
                style={styles.avatarGradient}
              >
                <Ionicons name="shield-checkmark" size={28} color="#fff" />
              </LinearGradient>
            </View>
            <View style={styles.userText}>
              <Text style={styles.welcome}>Selamat Datang</Text>
              <Text style={styles.userName}>{user?.name || 'Administrator'}</Text>
              <Text style={styles.userRole}>
                {user?.role === 'admin' ? 'Super Admin' : 'Staff'}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={logout}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#dc2626', '#ef4444']}
              style={styles.logoutGradient}
            >
              <Ionicons name="log-out-outline" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
        
        {/* Decorative Elements */}
        <View style={styles.headerDecoration1} />
        <View style={styles.headerDecoration2} />
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Overview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitleOverview}>📊 Overview Pengaduan</Text>
          </View>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Pengaduan"
              value={stats?.total_pengaduan || 0}
              icon="document-text"
              gradient={['#1e40af', '#2563eb', '#3b82f6']}
            />
            <StatCard
              title="Kasus Baru"
              value={stats?.kasus_baru || 0}
              icon="time"
              gradient={['#ea580c', '#f97316', '#fb923c']}
            />
            <StatCard
              title="Dalam Proses"
              value={stats?.diproses || 0}
              icon="sync"
              gradient={['#7c3aed', '#8b5cf6', '#a78bfa']}
            />
            <StatCard
              title="Selesai"
              value={stats?.selesai || 0}
              icon="checkmark-circle"
              gradient={['#059669', '#10b981', '#34d399']}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⚡ Aksi Cepat</Text>
          </View>
          <View style={styles.quickActionsGrid}>
            <QuickAction
              title="Kelola Pengaduan"
              icon="list"
              colors={['#1e40af', '#2563eb']}
              onPress={() => navigation.navigate('ManajemenPengaduan')}
            />
            <QuickAction
              title="Penanganan Kasus"
              icon="build"
              colors={['#0369a1', '#0284c7']}
              onPress={() => navigation.navigate('PenangananKasus')}
            />
            <QuickAction
              title="Lihat Statistik"
              icon="stats-chart"
              colors={['#7c3aed', '#8b5cf6']}
              onPress={() => navigation.navigate('Statistik')}
            />
            <QuickAction
              title="Profil"
              icon="person"
              colors={['#059669', '#10b981']}
              onPress={() => navigation.navigate('Profile')}
            />
          </View>
        </View>

        {/* Recent Pengaduan */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 Pengaduan Terbaru</Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('ManajemenPengaduan')}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={['#1e40af', '#2563eb']}
                style={styles.seeAllButton}
              >
                <Text style={styles.seeAllText}>Lihat Semua</Text>
                <Ionicons name="arrow-forward" size={12} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {recentPengaduan.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={56} color="#d1d5db" />
              <Text style={styles.emptyStateTitle}>Belum Ada Pengaduan</Text>
              <Text style={styles.emptyStateText}>
                Tidak ada pengaduan yang perlu ditangani saat ini
              </Text>
            </View>
          ) : (
            recentPengaduan.map((item, index) => (
              <PengaduanItem 
                key={item.id} 
                item={item} 
                index={index}
              />
            ))
          )}
        </View>

        {/* System Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🖥️ Info Sistem</Text>
          <LinearGradient
            colors={['#ffffff', '#f8fafc']}
            style={styles.systemInfo}
          >
            <View style={styles.systemItem}>
              <View style={styles.systemIconContainer}>
                <Ionicons name="time" size={18} color="#2563eb" />
              </View>
              <View style={styles.systemTextContainer}>
                <Text style={styles.systemLabel}>Terakhir Update</Text>
                <Text style={styles.systemValue}>
                  {new Date().toLocaleTimeString('id-ID')}
                </Text>
              </View>
            </View>
            <View style={styles.systemItem}>
              <View style={styles.systemIconContainer}>
                <Ionicons name="server" size={18} color="#2563eb" />
              </View>
              <View style={styles.systemTextContainer}>
                <Text style={styles.systemLabel}>Status Sistem</Text>
                <View style={styles.statusContainer}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.systemStatus}>Online</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Footer Space */}
        <View style={styles.footer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FFFF', // Soft cream background
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  avatarGradient: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userText: {
    flex: 1,
  },
  welcome: {
    fontSize: 13,
    color: '#dbeafe',
    fontWeight: '500',
    marginBottom: 2,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  userRole: {
    fontSize: 12,
    color: '#bfdbfe',
    fontWeight: '500',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  logoutButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  logoutGradient: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerDecoration1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerDecoration2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(37, 99, 235, 0.3)',
  },
  catatanContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  catatanText: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 4,
    flex: 1,
    fontStyle: 'italic',
  },
  content: {
    flex: 1,
    marginTop: -1,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    letterSpacing: 0.3,
    marginTop: -10,
    marginBottom: 6
  },
  sectionTitleOverview: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    letterSpacing: 0.3,
    marginTop: 20,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  seeAllText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 14,
    borderRadius: 18,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  statGradient: {
    padding: 16,
    borderRadius: 18,
    overflow: 'hidden',
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  statTitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  statDecoration: {
    position: 'absolute',
    top: -15,
    right: -15,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickAction: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },
  quickActionGradient: {
    padding: 14,
    borderRadius: 16,
    minHeight: 90,
    justifyContent: 'space-between',
  },
  quickActionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 14,
  },
  quickActionArrow: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  pengaduanItem: {
    marginBottom: 10,
    borderRadius: 14,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  pengaduanGradient: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  pengaduanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  pengaduanTitleContainer: {
    flex: 1,
    marginRight: 10,
  },
  nomorForm: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 4,
  },
  pengaduanTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    lineHeight: 20,
    marginBottom: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statusDot: {
    marginRight: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  korbanInfo: {
    marginBottom: 8,
  },
  korbanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  korbanText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '500',
    marginLeft: 6,
    flex: 1,
  },
  kasusInfo: {
    marginBottom: 8,
  },
  kasusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kasusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0.48,
  },
  kasusText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
    marginLeft: 4,
    flex: 1,
  },
  pengaduanFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  pengaduanDate: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 4,
    fontWeight: '500',
  },
  pelaporContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pelaporText: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 4,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: 'rgba(37, 99, 235, 0.04)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(37, 99, 235, 0.1)',
    borderStyle: 'dashed',
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 12,
    marginBottom: 6,
  },
  emptyStateText: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },
  systemInfo: {
    padding: 16,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  systemItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  systemIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  systemTextContainer: {
    flex: 1,
  },
  systemLabel: {
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 2,
  },
  systemValue: {
    fontSize: 13,
    color: '#1e293b',
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563eb',
    marginRight: 6,
  },
  systemStatus: {
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '600',
  },
  footer: {
    height: 30,
  },
});

export default DashboardAdmin;