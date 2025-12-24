import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl,
  Alert,
  Animated,
  Easing,
  TouchableOpacity,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { pengaduanAPI, trackingAPI } from '../../services/api';
import { STATUS_LABELS, STORAGE_BASE_URL, PENANGANAN_LABELS } from '../../utils/constants';
import LoadingScreen from '../../components/Loading';
import Button from '../../components/Button';
import PhotoGallery from '../../components/PhotoGallery';

const PengaduanDetailScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const [pengaduan, setPengaduan] = useState(null);
  const [trackings, setTrackings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  // Fungsi untuk parse data array/JSON dari backend
  const parseArrayData = (data) => {
    if (!data) return null;
    
    try {
      // Jika data sudah berupa array, langsung return
      if (Array.isArray(data)) return data;
      
      // Jika data adalah string JSON, parse dulu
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

  // Fungsi untuk parse data dampak (object)
  const parseDampakData = (dampak) => {
    if (!dampak) return null;
    
    try {
      // Jika dampak sudah berupa object, langsung return
      if (typeof dampak === 'object' && !Array.isArray(dampak)) return dampak;
      
      // Jika dampak adalah string JSON, parse dulu
      if (typeof dampak === 'string') {
        return JSON.parse(dampak);
      }
      
      return null;
    } catch (error) {
      console.error('Error parsing dampak data:', error);
      return null;
    }
  };

  // Fungsi untuk buka gallery
  const openGallery = (index = 0) => {
    setSelectedPhotoIndex(index);
    setGalleryVisible(true);
  };

  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));

  const loadData = async () => {
    try {
      const [pengaduanResponse, trackingResponse] = await Promise.all([
        pengaduanAPI.getDetail(id),
        trackingAPI.getByPengaduan(id)
      ]);

      // Parse data yang diterima dari backend
      const pengaduanData = pengaduanResponse.data.data;
      
      // Parse semua field array dan object
      const parsedPengaduan = {
        ...pengaduanData,
        agama: parseArrayData(pengaduanData.agama),
        pekerjaan: parseArrayData(pengaduanData.pekerjaan),
        status_perkawinan: parseArrayData(pengaduanData.status_perkawinan),
        jenis_kekerasan_perempuan: parseArrayData(pengaduanData.jenis_kekerasan_perempuan),
        jenis_kekerasan_anak: parseArrayData(pengaduanData.jenis_kekerasan_anak),
        lokasi_kekerasan: parseArrayData(pengaduanData.lokasi_kekerasan),
        dampak: parseDampakData(pengaduanData.dampak)
      };

      setPengaduan(parsedPengaduan);
      setTrackings(trackingResponse.data.data);
    } catch (error) {
      console.error('Load detail error:', error);
      Alert.alert('❌ Error', 'Gagal memuat detail pengaduan');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      })
    ]).start();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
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

  const getPenangananGradient = (jenis_penanganan) => {
    const gradients = {
      bimbingan_psikolog: ['#ec4899', '#f472b6'],
      bimbingan_hukum: ['#06b6d4', '#22d3ee'],
      medis: ['#f59e0b', '#fbbf24'],
      lainnya: ['#84cc16', '#a3e635']
    };
    return gradients[jenis_penanganan] || ['#6b7280', '#9ca3af'];
  };

  const getStatusIcon = (status) => {
    const icons = {
      kasus_baru: 'time',
      verifikasi: 'checkmark-circle',
      sedang_tindak_lanjut: 'sync',
      selesai: 'checkmark-done'
    };
    return icons[status] || 'ellipse';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return '-';
    }
  };

  // Helper untuk menampilkan array data
  const renderArrayData = (data) => {
    if (!data || !Array.isArray(data) || data.length === 0) return '-';
    return data.join(', ');
  };

  // Helper untuk menampilkan dampak
  const renderDampak = (dampak) => {
    const parsedDampak = parseDampakData(dampak);
    if (!parsedDampak || typeof parsedDampak !== 'object') return null;
    
    const dampakItems = Object.entries(parsedDampak)
      .filter(([key, value]) => value && value.toString().trim() !== '')
      .map(([key, value]) => ({ key, value }));

    if (dampakItems.length === 0) return null;

    return (
      <View style={styles.dampakContainer}>
        <Text style={styles.dampakTitle}>Dampak yang Dialami:</Text>
        {dampakItems.map((item, index) => (
          <View key={index} style={styles.dampakItem}>
            <Text style={styles.dampakLabel}>
              {item.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:
            </Text>
            <Text style={styles.dampakValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    );
  };

  const TrackingItem = ({ tracking, index, isLast }) => (
    <Animated.View 
      style={[
        styles.trackingItem,
        {
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }
      ]}
    >
      <View style={styles.trackingLeft}>
        <LinearGradient
          colors={getStatusGradient(tracking.status)}
          style={styles.trackingDot}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {isLast && (
            <Ionicons name="checkmark" size={12} color="#fff" />
          )}
        </LinearGradient>
        {!isLast && <View style={styles.trackingLine} />}
      </View>
      
      <View style={styles.trackingContent}>
        <View style={styles.trackingHeader}>
          <Text style={styles.trackingStatus}>
            {STATUS_LABELS[tracking.status]}
          </Text>
          <Text style={styles.trackingDate}>
            {formatDate(tracking.created_at)}
          </Text>
        </View>
        <Text style={styles.trackingDescription}>
          {tracking.deskripsi}
        </Text>
      </View>
    </Animated.View>
  );

  const InfoRow = ({ label, value }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '-'}</Text>
    </View>
  );

  if (loading) {
    return <LoadingScreen message="Memuat detail pengaduan..." />;
  }

  if (!pengaduan) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={80} color="#ef4444" />
          <Text style={styles.errorTitle}>Pengaduan Tidak Ditemukan</Text>
          <Text style={styles.errorText}>
            Data pengaduan yang Anda cari tidak dapat ditemukan atau telah dihapus.
          </Text>
          <Button
            title="Kembali ke Daftar"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          />
        </View>
      </View>
    );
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
            <Text style={styles.title}>Detail Pengaduan</Text>
            <Text style={styles.subtitle}>
              Informasi lengkap pengaduan kekerasan
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="document-text" size={28} color="#fff" />
          </View>
        </View>
        
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <View style={styles.statusLeft}>
            <Text style={styles.nomorForm}>
              {pengaduan.nomor_form || `#${pengaduan.id}`}
            </Text>
            <LinearGradient
              colors={getStatusGradient(pengaduan.status)}
              style={styles.statusBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons 
                name={getStatusIcon(pengaduan.status)} 
                size={18} 
                color="#fff" 
              />
              <Text style={styles.statusText}>
                {STATUS_LABELS[pengaduan.status]}
              </Text>
            </LinearGradient>
          </View>
          <Text style={styles.dateText}>
            {formatDate(pengaduan.created_at)}
          </Text>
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
        <Animated.View 
          style={[
            styles.mainContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Informasi Umum */}
          {/* <View style={styles.section}>
            <Text style={styles.sectionTitle}>📋 Informasi Umum</Text>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.infoCard}
            >
              <InfoRow label="Relawan/Petugas" value={pengaduan.relawan_petugas} />
            </LinearGradient>
          </View> */}

          {/* Identitas Korban */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👤 Identitas Korban</Text>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.detailCard}
            >
              <InfoRow label="Nama Lengkap" value={pengaduan.nama} />
              <InfoRow label="NIK" value={pengaduan.nik} />
              <InfoRow 
                label="Jenis Kelamin" 
                value={pengaduan.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} 
              />
              <InfoRow label="Tempat/Tgl Lahir" value={pengaduan.tempat_tgl_lahir} />
              <InfoRow label="No. Telepon" value={pengaduan.no_tel} />
              <InfoRow label="Alamat Lengkap" value={pengaduan.alamat} />
              {/* <InfoRow label="Kab/Kota" value={pengaduan.kab_kota} />
              <InfoRow label="Kelurahan" value={pengaduan.kelurahan} />
              <InfoRow label="Kecamatan" value={pengaduan.kecamatan} /> */}
              <InfoRow label="Pendidikan" value={pengaduan.pendidikan} />
              <InfoRow label="Agama" value={renderArrayData(pengaduan.agama)} />
              <InfoRow label="Pekerjaan" value={renderArrayData(pengaduan.pekerjaan)} />
              <InfoRow label="Status Perkawinan" value={renderArrayData(pengaduan.status_perkawinan)} />
            </LinearGradient>
          </View>

          {/* Jenis Kasus dan Dampak */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚨 Jenis Kasus dan Dampak</Text>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.kasusCard}
            >
              <View style={styles.kasusSection}>
                <Text style={styles.kasusSubtitle}>Kekerasan terhadap Perempuan</Text>
                <Text style={styles.kasusValue}>
                  {renderArrayData(pengaduan.jenis_kekerasan_perempuan) || 'Tidak ada'}
                </Text>
              </View>
              
              <View style={styles.kasusSection}>
                <Text style={styles.kasusSubtitle}>Kekerasan terhadap Anak</Text>
                <Text style={styles.kasusValue}>
                  {renderArrayData(pengaduan.jenis_kekerasan_anak) || 'Tidak ada'}
                </Text>
              </View>
              
              <View style={styles.kasusSection}>
                <Text style={styles.kasusSubtitle}>Lokasi Kekerasan</Text>
                <Text style={styles.kasusValue}>
                  {renderArrayData(pengaduan.lokasi_kekerasan)}
                  {pengaduan.lokasi_kekerasan_lainnya && ` (${pengaduan.lokasi_kekerasan_lainnya})`}
                </Text>
              </View>

              {/* Dampak */}
              {renderDampak(pengaduan.dampak)}
            </LinearGradient>
          </View>

          {/* Kronologi */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📖 Kronologi Kejadian</Text>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.kronologiCard}
            >
              <Text style={styles.kronologiText}>
                {pengaduan.kronologi || 'Tidak ada kronologi yang diisi'}
              </Text>
            </LinearGradient>
          </View>

          {/* Identitas Pelaku */}
          {pengaduan.pelaku_nama && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>👥 Identitas Pelaku</Text>
              <LinearGradient
                colors={['#1e293b', '#334155']}
                style={styles.pelakuCard}
              >
                <InfoRow label="Nama Pelaku" value={pengaduan.pelaku_nama} />
                <InfoRow 
                  label="Jenis Kelamin" 
                  value={pengaduan.pelaku_jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} 
                />
                <InfoRow label="Tempat/Tgl Lahir" value={pengaduan.pelaku_tempat_tgl_lahir} />
                <InfoRow label="No. Telepon" value={pengaduan.pelaku_no_tel} />
                <InfoRow label="Alamat Lengkap" value={pengaduan.pelaku_alamat} />
                {/* <InfoRow label="Kab/Kota" value={pengaduan.pelaku_kab_kota} />
                <InfoRow label="Kelurahan" value={pengaduan.pelaku_kel} />
                <InfoRow label="Kecamatan" value={pengaduan.pelaku_kec} /> */}
                <InfoRow label="Pendidikan" value={pengaduan.pelaku_pendidikan} />
                <InfoRow label="Agama" value={pengaduan.pelaku_agama} />
                <InfoRow label="Pekerjaan" value={pengaduan.pelaku_pekerjaan} />
                <InfoRow label="Status Perkawinan" value={pengaduan.pelaku_status_perkawinan} />
                <InfoRow label="Hubungan dengan Korban" value={pengaduan.hubungan_dengan_korban} />
              </LinearGradient>
            </View>
          )}

          {/* Foto Bukti */}
          {pengaduan.photos && pengaduan.photos.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📸 Foto Bukti ({pengaduan.photos.length})</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.photosContainer}
              >
                {pengaduan.photos.map((photo, index) => (
                  <TouchableOpacity 
                    key={photo.id} 
                    style={styles.photoItem}
                    onPress={() => openGallery(index)}
                  >
                    <Image 
                      source={{ uri: photo.url || `${STORAGE_BASE_URL}/${photo.photo_path}` }}
                      style={styles.photoImage}
                      resizeMode="cover"
                    />
                    <View style={styles.photoOverlay}>
                      <Ionicons name="expand" size={20} color="#fff" />
                    </View>
                    <Text style={styles.photoName} numberOfLines={1}>
                      {photo.photo_name || `Foto ${index + 1}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              <Text style={styles.photoHint}>
                Tap foto untuk melihat detail dan download
              </Text>
            </View>
          )}

          {/* Photo Gallery Modal */}
          <PhotoGallery
            photos={pengaduan.photos || []}
            visible={galleryVisible}
            onClose={() => setGalleryVisible(false)}
            initialIndex={selectedPhotoIndex}
          />

          {/* Tracking History */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔄 Riwayat Status</Text>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.trackingCard}
            >
              {trackings.length === 0 ? (
                <View style={styles.emptyTracking}>
                  <Ionicons name="time" size={48} color="#64748b" />
                  <Text style={styles.emptyTrackingTitle}>Belum Ada Riwayat</Text>
                  <Text style={styles.emptyTrackingText}>
                    Status pengaduan Anda akan diperbarui segera
                  </Text>
                </View>
              ) : (
                trackings.map((tracking, index) => (
                  <TrackingItem
                    key={tracking.id}
                    tracking={tracking}
                    index={index}
                    isLast={index === trackings.length - 1}
                  />
                ))
              )}
            </LinearGradient>
          </View>

          {/* Jenis Penanganan - SECTION BARU */}
          {pengaduan.jenis_penanganan && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🛠️ Jenis Penanganan</Text>
              <LinearGradient
                colors={getPenangananGradient(pengaduan.jenis_penanganan)}
                style={styles.penangananCard}
              >
                <View style={styles.penangananHeader}>
                  <Ionicons name="build" size={24} color="#fff" />
                  <Text style={styles.penangananTitle}>
                    {PENANGANAN_LABELS[pengaduan.jenis_penanganan]}
                  </Text>
                </View>
                <Text style={styles.penangananDescription}>
                  Kasus ini sedang ditangani dengan {PENANGANAN_LABELS[pengaduan.jenis_penanganan].toLowerCase()}
                </Text>
              </LinearGradient>
            </View>
          )}

          {/* Catatan Admin */}
          {pengaduan.catatan_admin && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📝 Catatan Admin</Text>
              <LinearGradient
                colors={['#1e293b', '#334155']}
                style={styles.catatanAdminCard}
              >
                <View style={styles.catatanAdminHeader}>
                  <Ionicons name="document-text" size={20} color="#60a5fa" />
                  <Text style={styles.catatanAdminTitle}>Catatan dari Admin</Text>
                </View>
                <Text style={styles.catatanAdminText}>{pengaduan.catatan_admin}</Text>
              </LinearGradient>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.section}>
            <Button
              title="📋 Kembali ke Daftar"
              onPress={() => navigation.goBack()}
              variant="outline"
              style={styles.backButton}
            />
          </View>

          {/* Footer Space */}
          <View style={styles.footer} />
        </Animated.View>
      </ScrollView>
    </View>
  );
};

// Styles tetap sama seperti sebelumnya...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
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
    marginBottom: 15,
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
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nomorForm: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  penangananCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  penangananHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  penangananTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginLeft: 12,
  },
  penangananDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
  },
  dateText: {
    fontSize: 12,
    color: '#bfdbfe',
    fontWeight: '500',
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
  catatanAdminCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  catatanAdminHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  catatanAdminTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginLeft: 10,
  },
  catatanAdminText: {
    fontSize: 14,
    color: '#e2e8f0',
    lineHeight: 20,
    textAlign: 'justify',
  },
  headerDecoration2: {
    position: 'absolute',
    bottom: -25,
    left: -25,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(220, 38, 38, 0.2)',
  },
  content: {
    flex: 1,
    marginTop: -10,
  },
  mainContent: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  titleCard: {
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  titleContent: {
    flex: 1,
    marginLeft: 12,
  },
  judulText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f1f5f9',
    lineHeight: 24,
  },
  pelaporVia: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    fontWeight: '500',
  },
  infoCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  detailCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  kasusCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  kasusSection: {
    marginBottom: 16,
  },
  kasusSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 4,
  },
  kasusValue: {
    fontSize: 14,
    color: '#f1f5f9',
    lineHeight: 20,
  },
  dampakContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  dampakTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
  },
  dampakItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    paddingLeft: 8,
  },
  dampakLabel: {
    fontSize: 12,
    color: '#cbd5e1',
    fontWeight: '500',
    textTransform: 'capitalize',
    flex: 1,
  },
  dampakValue: {
    fontSize: 12,
    color: '#f1f5f9',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  kronologiCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  kronologiText: {
    fontSize: 14,
    color: '#e2e8f0',
    lineHeight: 22,
    textAlign: 'justify',
  },
  pelakuCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  photosContainer: {
    marginBottom: 8,
  },
  photoItem: {
    marginRight: 12,
    alignItems: 'center',
    position: 'relative',
  },
  photoImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  photoName: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    maxWidth: 120,
    textAlign: 'center',
  },
  photoOverlay: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
    padding: 4,
  },
  photoHint: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  trackingCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  emptyTracking: {
    alignItems: 'center',
    padding: 30,
  },
  emptyTrackingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyTrackingText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  trackingItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  trackingLeft: {
    alignItems: 'center',
    marginRight: 16,
  },
  trackingDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  trackingLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#334155',
    marginTop: 4,
  },
  trackingContent: {
    flex: 1,
    paddingBottom: 16,
  },
  trackingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  trackingStatus: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f1f5f9',
    flex: 1,
  },
  trackingDate: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  trackingDescription: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 18,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  infoLabel: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#f1f5f9',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#0f172a',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginTop: 20,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  backButton: {
    marginBottom: 12,
  },
  footer: {
    height: 30,
  },
});

export default PengaduanDetailScreen;