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
import { adminAPI } from '../../services/api';
import { STATUS_LABELS, PENANGANAN_LABELS } from '../../utils/constants';
import LoadingScreen from '../../components/Loading';

const PenangananKasusScreen = ({ navigation }) => {
  const [pengaduan, setPengaduan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('semua');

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

  const loadPengaduan = async () => {
    try {
      const response = await adminAPI.getAllPengaduan();
      
      // Parse data pengaduan
      const parsedPengaduan = response.data.data.map(item => ({
        ...item,
        agama: parseArrayData(item.agama),
        pekerjaan: parseArrayData(item.pekerjaan),
        status_perkawinan: parseArrayData(item.status_perkawinan),
        jenis_kekerasan_perempuan: parseArrayData(item.jenis_kekerasan_perempuan),
        jenis_kekerasan_anak: parseArrayData(item.jenis_kekerasan_anak),
        lokasi_kekerasan: parseArrayData(item.lokasi_kekerasan)
      }));

      setPengaduan(parsedPengaduan);
    } catch (error) {
      console.error('Load pengaduan error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPengaduan();
    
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
    loadPengaduan();
  };

  const getStatusColor = (status) => {
    const colors = {
      kasus_baru: '#f59e0b',
      verifikasi: '#2563eb',
      sedang_tindak_lanjut: '#7c3aed',
      selesai: '#10b981'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusGradient = (status) => {
    const gradients = {
      kasus_baru: ['#f59e0b', '#fbbf24'],
      verifikasi: ['#2563eb', '#3b82f6'],
      sedang_tindak_lanjut: ['#7c3aed', '#8b5cf6'],
      selesai: ['#10b981', '#34d399']
    };
    return gradients[status] || ['#6b7280', '#9ca3af'];
  };

  const getPenangananColor = (penanganan) => {
    const colors = {
      bimbingan_psikolog: '#ec4899',
      bimbingan_hukum: '#06b6d4',
      medis: '#f59e0b',
      lainnya: '#84cc16'
    };
    return colors[penanganan] || '#8E8E93';
  };

  const getPenangananGradient = (penanganan) => {
    const gradients = {
      bimbingan_psikolog: ['#ec4899', '#f472b6'],
      bimbingan_hukum: ['#06b6d4', '#22d3ee'],
      medis: ['#f59e0b', '#fbbf24'],
      lainnya: ['#84cc16', '#a3e635']
    };
    return gradients[penanganan] || ['#6b7280', '#9ca3af'];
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

  const getFilteredPengaduan = () => {
    const sedangDitangani = pengaduan.filter(item => item.status === 'sedang_tindak_lanjut');
    
    switch (activeTab) {
      case 'semua':
        return sedangDitangani;
      case 'psikolog':
        return sedangDitangani.filter(item => item.jenis_penanganan === 'bimbingan_psikolog');
      case 'hukum':
        return sedangDitangani.filter(item => item.jenis_penanganan === 'bimbingan_hukum');
      case 'medis':
        return sedangDitangani.filter(item => item.jenis_penanganan === 'medis');
      default:
        return sedangDitangani;
    }
  };

  const tabs = [
    { key: 'semua', label: 'Semua Kasus', icon: 'list', gradient: ['#2563eb', '#3b82f6'] },
    { key: 'psikolog', label: 'Bimbingan Psikolog', icon: 'heart', gradient: ['#ec4899', '#f472b6'] },
    { key: 'hukum', label: 'Bimbingan Hukum', icon: 'scale', gradient: ['#06b6d4', '#22d3ee'] },
    { key: 'medis', label: 'Medis', icon: 'medical', gradient: ['#f59e0b', '#fbbf24'] },
  ];

  const TabButton = ({ tab, isActive, onPress }) => (
    <TouchableOpacity
      style={styles.tabButton}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={isActive ? tab.gradient : ['#ffffff', '#f8fafc']}
        style={[
          styles.tabGradient,
          isActive && styles.tabGradientActive
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons 
          name={tab.icon} 
          size={18} 
          color={isActive ? '#fff' : '#64748b'} 
        />
        <Text style={[
          styles.tabText,
          isActive && styles.tabTextActive
        ]}>
          {tab.label}
        </Text>
        {isActive && (
          <View style={styles.tabIndicator} />
        )}
      </LinearGradient>
    </TouchableOpacity>
  );

  const StatItem = ({ number, label, gradient }) => (
    <View style={styles.statItem}>
      <LinearGradient
        colors={gradient}
        style={styles.statGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.statNumber}>{number}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </View>
  );

  const KasusCard = ({ item, index }) => (
    <Animated.View
      key={item.id}
      style={[
        styles.kasusCard,
        {
          opacity: fadeAnim,
          transform: [
            { 
              translateY: slideAnim.interpolate({
                inputRange: [0, 50],
                outputRange: [0, -12 * (index + 1)]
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
          style={styles.kasusGradient}
        >
          {/* Header dengan Nomor Form dan Status */}
          <View style={styles.cardHeader}>
            <View style={styles.headerLeft}>
              <Text style={styles.nomorForm} numberOfLines={1}>
                {item.nomor_form || `#${item.id}`}
              </Text>
              <Text style={styles.kasusTitle} numberOfLines={2}>
                {item.nama || 'Pengaduan Tanpa Judul'}
              </Text>
            </View>
            <View style={styles.badgeContainer}>
              <LinearGradient
                colors={getStatusGradient(item.status)}
                style={styles.statusBadge}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="ellipse" size={6} color="#fff" />
                <Text style={styles.statusText}>
                  {STATUS_LABELS[item.status]}
                </Text>
              </LinearGradient>
            </View>
          </View>

          {/* Informasi Korban */}
          <View style={styles.korbanInfo}>
            <View style={styles.korbanRow}>
              <Ionicons name="person" size={12} color="#64748b" />
              <Text style={styles.korbanText} numberOfLines={1}>
                {item.nama || 'Nama tidak diisi'}
              </Text>
            </View>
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

          {/* Jenis Penanganan */}
          {item.jenis_penanganan && (
            <View style={styles.penangananSection}>
              <LinearGradient
                colors={getPenangananGradient(item.jenis_penanganan)}
                style={styles.penangananBadge}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="build" size={14} color="#fff" />
                <Text style={styles.penangananText}>
                  {PENANGANAN_LABELS[item.jenis_penanganan]}
                </Text>
              </LinearGradient>
            </View>
          )}

          {/* Kronologi */}
          <Text style={styles.kasusKronologi} numberOfLines={2}>
            {item.kronologi || 'Tidak ada kronologi'}
          </Text>

          {/* Footer dengan Tanggal dan Actions */}
          <View style={styles.cardFooter}>
            <View style={styles.footerLeft}>
              <View style={styles.dateContainer}>
                <Ionicons name="calendar-outline" size={12} color="#64748b" />
                <Text style={styles.kasusDate}>
                  {formatDate(item.created_at)}
                </Text>
              </View>
            </View>
            
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate('PengaduanDetail', { id: item.id })}
              >
                <LinearGradient
                  colors={['#2563eb', '#3b82f6']}
                  style={styles.actionGradient}
                >
                  <Ionicons name="eye" size={14} color="#fff" />
                  <Text style={styles.actionText}>Detail</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate('ManajemenPengaduan')}
              >
                <LinearGradient
                  colors={['#7c3aed', '#8b5cf6']}
                  style={styles.actionGradient}
                >
                  <Ionicons name="create" size={14} color="#fff" />
                  <Text style={styles.actionText}>Kelola</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          {/* Catatan Admin */}
          {item.catatan_admin && (
            <View style={styles.catatanSection}>
              <View style={styles.catatanHeader}>
                <Ionicons name="document-text" size={12} color="#64748b" />
                <Text style={styles.catatanLabel}>Catatan Admin:</Text>
              </View>
              <Text style={styles.catatanText} numberOfLines={2}>
                {item.catatan_admin}
              </Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  if (loading) {
    return <LoadingScreen message="Memuat data penanganan..." />;
  }

  const filteredPengaduan = getFilteredPengaduan();

  return (
    <View style={styles.container}>
      {/* Header dengan Gradient */}
      <LinearGradient
        colors={['#1e40af', '#2563eb', '#3b82f6']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Penanganan Kasus</Text>
            <Text style={styles.subtitle}>
              Monitor dan kelola kasus yang sedang dalam penanganan
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="build" size={28} color="#fff" />
          </View>
        </View>
        
        {/* Decorative Elements */}
        <View style={styles.headerDecoration1} />
        <View style={styles.headerDecoration2} />
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScrollContent}
        >
          {tabs.map((tab) => (
            <TabButton
              key={tab.key}
              tab={tab}
              isActive={activeTab === tab.key}
              onPress={() => setActiveTab(tab.key)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <StatItem
          number={filteredPengaduan.length}
          label="Total Kasus"
          gradient={['#2563eb', '#3b82f6']}
        />
        <StatItem
          number={pengaduan.filter(item => item.status === 'sedang_tindak_lanjut' && !item.jenis_penanganan).length}
          label="Belum Ditangani"
          gradient={['#dc2626', '#ef4444']}
        />
        <StatItem
          number={pengaduan.filter(item => item.status === 'selesai').length}
          label="Selesai"
          gradient={['#059669', '#10b981']}
        />
      </View>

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
        {filteredPengaduan.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle" size={80} color="#94a3b8" />
            <Text style={styles.emptyStateTitle}>
              {activeTab === 'semua' 
                ? 'Tidak ada kasus yang sedang ditangani' 
                : `Tidak ada kasus dengan penanganan ${tabs.find(t => t.key === activeTab)?.label.toLowerCase()}`
              }
            </Text>
            <Text style={styles.emptyStateText}>
              Semua kasus telah selesai ditangani atau belum membutuhkan penanganan khusus.
            </Text>
          </View>
        ) : (
          filteredPengaduan.map((item, index) => (
            <KasusCard 
              key={item.id} 
              item={item} 
              index={index}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FFFF', 
  },
  header: {
    paddingTop: 60,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 14,
    color: '#dbeafe',
    fontWeight: '500',
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
  },
  headerDecoration1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerDecoration2: {
    position: 'absolute',
    bottom: -25,
    left: -25,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(37, 99, 235, 0.3)',
  },
  tabContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tabScrollContent: {
    paddingHorizontal: 20,
  },
  tabButton: {
    marginRight: 10,
  },
  tabGradient: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    minWidth: 120,
  },
  tabGradientActive: {
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  tabText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginLeft: 6,
  },
  tabTextActive: {
    color: '#ffffff',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -2,
    left: '25%',
    width: '50%',
    height: 2,
    backgroundColor: '#fff',
    borderRadius: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  statGradient: {
    padding: 14,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    minWidth: 80,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    marginTop: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
    marginTop: 40,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  kasusCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  kasusGradient: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  nomorForm: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 4,
  },
  kasusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    lineHeight: 22,
    marginBottom: 4,
  },
  badgeContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 5,
  },
  korbanInfo: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  korbanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  korbanText: {
    fontSize: 12,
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
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
    marginLeft: 4,
    flex: 1,
  },
  penangananSection: {
    marginBottom: 10,
  },
  penangananBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  penangananText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 5,
  },
  kasusKronologi: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  footerLeft: {
    flex: 1,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  kasusDate: {
    fontSize: 13,
    color: '#64748b',
    marginLeft: 4,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: 8,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  actionGradient: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  catatanSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  catatanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  catatanLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 4,
  },
  catatanText: {
    fontSize: 11,
    color: '#6b7280',
    lineHeight: 16,
    fontStyle: 'italic',
  },
});

export default PenangananKasusScreen;