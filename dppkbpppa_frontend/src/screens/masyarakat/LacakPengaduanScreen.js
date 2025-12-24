import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl,
  TouchableOpacity,
  Animated,
  Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { pengaduanAPI, trackingAPI } from '../../services/api';
import { STATUS_LABELS, PENANGANAN_LABELS } from '../../utils/constants';
import LoadingScreen from '../../components/Loading';

const LacakPengaduanScreen = ({ navigation }) => {
  const [pengaduan, setPengaduan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  const loadPengaduan = async () => {
    try {
      const response = await pengaduanAPI.getMyPengaduan();
      setPengaduan(response.data.data);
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
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Helper untuk menampilkan jenis kekerasan
  const renderJenisKekerasan = (item) => {
    const jenisPerempuan = item.jenis_kekerasan_perempuan || [];
    const jenisAnak = item.jenis_kekerasan_anak || [];
    
    const allTypes = [...jenisPerempuan, ...jenisAnak];
    if (allTypes.length === 0) return 'Tidak ada jenis kekerasan';

    return allTypes.slice(0, 2).join(', ') + (allTypes.length > 2 ? '...' : '');
  };

  const PengaduanCard = ({ item, index }) => (
    <Animated.View
      style={[
        styles.pengaduanCard,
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
          <View style={styles.cardHeader}>
            <View style={styles.titleContainer}>
              <Text style={styles.nomorForm} numberOfLines={1}>
                {item.nomor_form || `#${item.id}`}
              </Text>
              <Text style={styles.pengaduanTitle} numberOfLines={2}>
                {item.nama || 'Pengaduan Tanpa Judul'}
              </Text>
              <View style={styles.dateBadge}>
                <Ionicons name="calendar-outline" size={20} color="#64748b" />
                <Text style={styles.dateBadgeText}>
                  {formatDate(item.created_at)}
                </Text>
              </View>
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
            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={14} color="black" />
              <Text style={styles.infoText} numberOfLines={1}>
                {item.nama || 'Nama tidak diisi'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={14} color="black" />
              <Text style={styles.infoText} numberOfLines={1}>
                {item.kab_kota || 'Lokasi tidak diisi'}
              </Text>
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
                <Ionicons name="build" size={12} color="#fff" />
                <Text style={styles.penangananText}>
                  {PENANGANAN_LABELS[item.jenis_penanganan]}
                </Text>
              </LinearGradient>
            </View>
          )}
          
          <View style={styles.progressContainer}>
            <View style={styles.progressItem}>
              <Ionicons name="time-outline" size={17} color="#64748b" />
              <Text style={styles.progressText}>
                Dibuat: {formatTime(item.created_at)}
              </Text>
            </View>
          </View>

          {/* Catatan Admin */}
          {item.catatan_admin && (
            <View style={styles.catatanContainer}>
              <View style={styles.catatanHeader}>
                <Ionicons name="document-text" size={12} color="#64748b" />
                <Text style={styles.catatanLabel}>Catatan Admin:</Text>
              </View>
              <Text style={styles.catatanText} numberOfLines={2}>
                {item.catatan_admin}
              </Text>
            </View>
          )}
          
          {/* Footer dengan Action */}
          <View style={styles.cardFooter}>
            <View style={styles.footerLeft}>
              <Text style={styles.footerHint}>
                Ketuk untuk melihat detail lengkap
              </Text>
            </View>
            <LinearGradient
              colors={['#2563eb', '#3b82f6']}
              style={styles.arrowContainer}
            >
              <Ionicons name="chevron-forward" size={16} color="#fff" />
            </LinearGradient>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  if (loading) {
    return <LoadingScreen message="Memuat pengaduan..." />;
  }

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
            <Text style={styles.title}>Lacak Pengaduan</Text>
            <Text style={styles.subtitle}>
              Pantau status pengaduan kekerasan yang telah diajukan
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="document-text" size={28} color="#fff" />
          </View>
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
        {pengaduan.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={80} color="#94a3b8" />
            <Text style={styles.emptyStateTitle}>Belum Ada Pengaduan</Text>
            <Text style={styles.emptyStateText}>
              Anda belum mengajukan pengaduan kekerasan.{'\n'}
              Ajukan pengaduan untuk mendapatkan bantuan.
            </Text>
            <TouchableOpacity 
              style={styles.emptyStateButton}
              onPress={() => navigation.navigate('BuatPengaduan')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#2563eb', '#3b82f6']}
                style={styles.emptyStateGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="add-circle" size={20} color="#fff" />
                <Text style={styles.emptyStateButtonText}>Buat Pengaduan Baru</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.pengaduanList}>
            <View style={styles.statsHeader}>
              <Text style={styles.statsTitle}>
                📊 Total {pengaduan.length} Pengaduan
              </Text>
              <View style={styles.statsBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#64748b" />
                <Text style={styles.statsText}>
                  {pengaduan.filter(p => p.status === 'selesai').length} selesai
                </Text>
              </View>
            </View>
            
            {pengaduan.map((item, index) => (
              <PengaduanCard 
                key={item.id} 
                item={item} 
                index={index}
              />
            ))}
          </View>
        )}
        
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
  content: {
    flex: 1,
    marginTop: -1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
    marginTop: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#475569',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  emptyStateButton: {
    borderRadius: 16,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyStateGradient: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyStateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  pengaduanList: {
    padding: 20,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b', // Biru gelap untuk kontras
  },
  statsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statsText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    marginLeft: 4,
  },
  pengaduanCard: {
    marginBottom: 16,
    borderRadius: 20,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  pengaduanGradient: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  nomorForm: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 4,
  },
  pengaduanTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1e293b', // Hitam untuk kontras
    lineHeight: 24,
    marginBottom: 8,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  dateBadgeText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    marginLeft: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  statusDot: {
    marginRight: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  korbanInfo: {
    backgroundColor: '#ADD8E6',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#55555',
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  penangananSection: {
    marginBottom: 12,
  },
  penangananBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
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
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
    marginLeft: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  footerLeft: {
    flex: 1,
  },
  footerHint: {
    fontSize: 13,
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  catatanContainer: {
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  catatanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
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
    lineHeight: 14,
    fontStyle: 'italic',
  },
  footer: {
    height: 40,
  },
});

export default LacakPengaduanScreen;