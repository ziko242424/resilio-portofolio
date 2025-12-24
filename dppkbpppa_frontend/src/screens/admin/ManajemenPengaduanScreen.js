import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  RefreshControl,
  Modal,
  Alert,
  Animated,
  Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { adminAPI } from '../../services/api';
import { STATUS_OPTIONS, STATUS_LABELS, PENANGANAN_OPTIONS, PENANGANAN_LABELS } from '../../utils/constants';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingScreen from '../../components/Loading';
import { exportService } from '../../services/exportService';

const ManajemenPengaduanScreen = () => {
  const [pengaduan, setPengaduan] = useState([]);
  const [filteredPengaduan, setFilteredPengaduan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPengaduan, setSelectedPengaduan] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [formData, setFormData] = useState({
    status: '',
    jenis_penanganan: '',
    catatan_admin: ''
  });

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
      
      // Parse data yang diterima dari backend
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
      setFilteredPengaduan(parsedPengaduan);
    } catch (error) {
      console.error('Load pengaduan error:', error);
      Alert.alert('Error', 'Gagal memuat data pengaduan');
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

  useEffect(() => {
    if (selectedStatus === '') {
      setFilteredPengaduan(pengaduan);
    } else {
      const filtered = pengaduan.filter(item => item.status === selectedStatus);
      setFilteredPengaduan(filtered);
    }
  }, [selectedStatus, pengaduan]);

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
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

  // Helper untuk menampilkan lokasi kekerasan
  const renderLokasiKekerasan = (item) => {
    const lokasi = item.lokasi_kekerasan || [];
    if (lokasi.length === 0) return 'Lokasi tidak diketahui';

    const lokasiText = lokasi[0];
    return lokasiText + (lokasi.length > 1 ? ` +${lokasi.length - 1}` : '');
  };

  const handleOpenModal = (item) => {
    setSelectedPengaduan(item);
    setFormData({
      status: item.status,
      jenis_penanganan: item.jenis_penanganan || '',
      catatan_admin: item.catatan_admin || ''
    });
    setModalVisible(true);
  };

  const handleUpdateStatus = async () => {
    if (!formData.status) {
      Alert.alert('Error', 'Status harus dipilih');
      return;
    }
  
    setActionLoading(true);
  
    try {
      console.log('📤 MULAI UPDATE:');
      console.log('Pengaduan ID:', selectedPengaduan.id);
      console.log('Status:', formData.status);
      console.log('Catatan Admin:', formData.catatan_admin);
      console.log('Jenis Penanganan:', formData.jenis_penanganan);
  
      // 1. UPDATE STATUS DENGAN CATATAN ADMIN - PASTIKAN INI DIJALANKAN
      console.log('🔄 1. Mengupdate status dengan catatan_admin...');
      const updateData = {
        status: formData.status,
        catatan_admin: formData.catatan_admin || null
      };
      
      console.log('📝 Data untuk update status:', updateData);
      
      const statusResponse = await adminAPI.updateStatus(selectedPengaduan.id, updateData);
      console.log('✅ RESPONSE UPDATE STATUS:', statusResponse.data);
  
      // 2. UPDATE JENIS PENANGANAN JIKA ADA
      if (formData.jenis_penanganan) {
        console.log('🔄 2. Mengupdate jenis penanganan...');
        const penangananResponse = await adminAPI.updatePenanganan(selectedPengaduan.id, {
          jenis_penanganan: formData.jenis_penanganan
        });
        console.log('✅ RESPONSE UPDATE PENANGANAN:', penangananResponse.data);
      } else {
        console.log('ℹ️  Tidak ada jenis penanganan yang diupdate');
      }
  
      Alert.alert('Sukses', 'Status pengaduan berhasil diupdate');
      setModalVisible(false);
      loadPengaduan();
      
    } catch (error) {
      console.error('❌ ERROR UPDATE:', error);
      console.error('❌ ERROR DETAIL:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      Alert.alert('Error', error.response?.data?.message || 'Gagal mengupdate status pengaduan');
    } finally {
      setActionLoading(false);
    }
  };

  const FilterButton = ({ status, isActive, onPress }) => (
    <TouchableOpacity
      style={styles.filterButton}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={isActive ? ['#2563eb', '#3b82f6'] : ['#ffffff', '#f8fafc']}
        style={[
          styles.filterGradient,
          isActive && styles.filterGradientActive
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={[
          styles.filterText,
          isActive && styles.filterTextActive
        ]}>
          {status.label || status}
        </Text>
        {isActive && (
          <View style={styles.filterDot}>
            <Ionicons name="checkmark" size={12} color="#fff" />
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );

  const StatusFilter = () => (
    <View style={styles.filterContainer}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScrollContent}
      >
        <FilterButton
          status={{ label: 'Semua', value: '' }}
          isActive={selectedStatus === ''}
          onPress={() => setSelectedStatus('')}
        />
        {STATUS_OPTIONS.map((status) => (
          <FilterButton
            key={status.value}
            status={status}
            isActive={selectedStatus === status.value}
            onPress={() => setSelectedStatus(status.value)}
          />
        ))}
      </ScrollView>
    </View>
  );

  const getPenangananGradient = (penanganan) => {
    const gradients = {
      bimbingan_psikolog: ['#ec4899', '#f472b6'],
      bimbingan_hukum: ['#06b6d4', '#22d3ee'],
      medis: ['#f59e0b', '#fbbf24'],
      lainnya: ['#84cc16', '#a3e635']
    };
    return gradients[penanganan] || ['#6b7280', '#9ca3af'];
  };

  const RadioOption = ({ label, value, isActive, onPress, colors }) => (
    <TouchableOpacity
      style={styles.radioOption}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={isActive ? colors : ['#ffffff', '#f8fafc']}
        style={[
          styles.radioGradient,
          isActive && styles.radioGradientActive
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={[
          styles.radioText,
          isActive && styles.radioTextActive
        ]}>
          {label}
        </Text>
        {isActive && (
          <Ionicons name="checkmark" size={16} color="#fff" style={styles.radioCheck} />
        )}
      </LinearGradient>
    </TouchableOpacity>
  );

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
                outputRange: [0, -15 * (index + 1)]
              }) 
            }
          ]
        }
      ]}
    >
      <TouchableOpacity
        onPress={() => handleOpenModal(item)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#ffffff', '#f8fafc']}
          style={styles.pengaduanGradient}
        >
          {/* Header dengan Nomor Form dan Status */}
          <View style={styles.cardHeader}>
            <View style={styles.headerLeft}>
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
          
          {/* Informasi Korban dan Kasus */}
          <View style={styles.infoContainer}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="location" size={14} color="black" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {item.kab_kota || 'Lokasi tidak diisi'}
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="warning" size={14} color="black" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {renderJenisKekerasan(item)}
                </Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="business" size={14} color="black" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {renderLokasiKekerasan(item)}
                </Text>
              </View>
            </View>
          </View>
              
          <Text style={styles.pengaduanKronologi} numberOfLines={2}>
            {item.kronologi || 'Tidak ada kronologi'}
          </Text>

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

          {/* TAMBAHKAN BUTTON EXPORT DI SINI - Hanya untuk status SELESAI */}
        {item.status === 'selesai' && (
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => exportService.downloadCSV(item.id, item.judul || item.nama)}
          >
            <LinearGradient
              colors={['#10b981', '#34d399']}
              style={styles.exportButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="document-text" size={14} color="#fff" />
              <Text style={styles.exportButtonText}>Export Laporan</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
          
          <View style={styles.cardFooter}>
            <View style={styles.footerLeft}>
              <View style={styles.dateContainer}>
                <Ionicons name="calendar" size={12} color="#64748b" />
                <Text style={styles.pengaduanDate}>
                  {formatDate(item.created_at)}
                </Text>
              </View>
              {item.relawan_petugas && (
                <View style={styles.relawanContainer}>
                  <Ionicons name="shield-checkmark" size={10} color="#10b981" />
                  <Text style={styles.relawanText}>
                    {item.relawan_petugas}
                  </Text>
                </View>
              )}
            </View>
            <LinearGradient
              colors={['#2563eb', '#3b82f6']}
              style={styles.arrowContainer}
            >
              <Ionicons name="chevron-forward" size={14} color="#fff" />
            </LinearGradient>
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
            <Text style={styles.title}>Manajemen Pengaduan</Text>
            <Text style={styles.subtitle}>
              Kelola dan update status pengaduan kekerasan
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

      {/* Status Filter */}
      <StatusFilter />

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
            <Ionicons name="document-text-outline" size={72} color="#94a3b8" />
            <Text style={styles.emptyStateTitle}>
              {selectedStatus ? 
                `Tidak ada pengaduan dengan status "${STATUS_LABELS[selectedStatus]}"` : 
                'Belum ada pengaduan'
              }
            </Text>
            <Text style={styles.emptyStateText}>
              {selectedStatus ? 
                'Semua pengaduan telah diproses atau belum ada yang masuk' :
                'Tidak ada pengaduan yang perlu ditangani saat ini'
              }
            </Text>
          </View>
        ) : (
          filteredPengaduan.map((item, index) => (
            <PengaduanCard 
              key={item.id} 
              item={item} 
              index={index}
            />
          ))
        )}
      </ScrollView>

      {/* Modal untuk Update Status */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <LinearGradient
              colors={['#1e40af', '#2563eb']}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Update Status Pengaduan</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={22} color="#fff" />
              </TouchableOpacity>
            </LinearGradient>

            {selectedPengaduan && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                <Text style={styles.modalSubtitle}>📋 Detail Pengaduan</Text>
                
                <View style={styles.detailCard}>
                  <Text style={styles.nomorFormModal}>
                    {selectedPengaduan.nomor_form || `#${selectedPengaduan.id}`}
                  </Text>
                  
                  <View style={styles.detailUserContainer}>
                    <Ionicons name="person" size={14} color="#64748b" />
                    <Text style={styles.detailUser}>Korban: {selectedPengaduan.nama || 'Nama tidak diisi'}</Text>
                  </View>

                  <View style={styles.detailInfoGrid}>
                    <View style={styles.detailInfoItem}>
                      <Ionicons name="location" size={12} color="#64748b" />
                      <Text style={styles.detailInfoText}>
                        {selectedPengaduan.kab_kota || 'Lokasi tidak diisi'}
                      </Text>
                    </View>
                    <View style={styles.detailInfoItem}>
                      <Ionicons name="warning" size={12} color="#64748b" />
                      <Text style={styles.detailInfoText}>
                        {renderJenisKekerasan(selectedPengaduan)}
                      </Text>
                    </View>
                    <View style={styles.detailInfoItem}>
                      <Ionicons name="business" size={12} color="#64748b" />
                      <Text style={styles.detailInfoText}>
                        {renderLokasiKekerasan(selectedPengaduan)}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.detailKronologi}>{selectedPengaduan.kronologi || 'Tidak ada kronologi'}</Text>
                </View>

                <Text style={styles.formLabel}>🎯 Status Saat Ini</Text>
                <LinearGradient
                  colors={getStatusGradient(selectedPengaduan.status)}
                  style={styles.currentStatus}
                >
                  <Ionicons name="information-circle" size={16} color="#fff" />
                  <Text style={styles.currentStatusText}>
                    {STATUS_LABELS[selectedPengaduan.status]}
                  </Text>
                </LinearGradient>

                <Text style={styles.formLabel}>🔄 Update Status *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.radioScroll}>
                  <View style={styles.radioGroup}>
                    {STATUS_OPTIONS.map((status) => (
                      <RadioOption
                        key={status.value}
                        label={status.label}
                        value={status.value}
                        isActive={formData.status === status.value}
                        onPress={() => setFormData({ ...formData, status: status.value })}
                        colors={getStatusGradient(status.value)}
                      />
                    ))}
                  </View>
                </ScrollView>

                <Text style={styles.formLabel}>🛠️ Jenis Penanganan</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.radioScroll}>
                  <View style={styles.radioGroup}>
                    {PENANGANAN_OPTIONS.map((penanganan) => (
                      <RadioOption
                        key={penanganan.value}
                        label={penanganan.label}
                        value={penanganan.value}
                        isActive={formData.jenis_penanganan === penanganan.value}
                        onPress={() => setFormData({ ...formData, jenis_penanganan: penanganan.value })}
                        colors={['#dc2626', '#ef4444']}
                      />
                    ))}
                  </View>
                </ScrollView>

                <Text style={styles.formLabel}>📝 Catatan (Opsional)</Text>
                <View style={styles.inputContainer}>
                  <Input
                    value={formData.catatan_admin}
                    onChangeText={(text) => setFormData({ ...formData, catatan_admin: text })}
                    placeholder="Tambahkan catatan untuk pengaduan ini..."
                    multiline
                    numberOfLines={4}
                    style={styles.textArea}
                  />
                </View>
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <Button
                title="Batal"
                onPress={() => setModalVisible(false)}
                variant="outline"
                style={styles.cancelButton}
              />
              <Button
                title="Update Status"
                onPress={handleUpdateStatus}
                loading={actionLoading}
                style={styles.updateButton}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  filterContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    marginBottom: 20
  },
  filterScrollContent: {
    paddingHorizontal: 20,
  },
  filterButton: {
    marginRight: 10,
  },
  filterGradient: {
    paddingHorizontal: 18,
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
  },
  filterGradientActive: {
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  filterText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  filterDot: {
    marginLeft: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    marginTop: -13,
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
  pengaduanCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  pengaduanGradient: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  nomorForm: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 4,
  },
  pengaduanTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    lineHeight: 22,
    marginBottom: 6,
  },
  infoContainer: {
    backgroundColor: '#ADD8E6',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0.48,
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
  infoText: {
    fontSize: 13,
    color: 'black',
    fontWeight: '500',
    marginLeft: 6,
    flex: 1,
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
  statusDot: {
    marginRight: 5,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  pengaduanKronologi: {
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
    marginBottom: 6,
  },
  pengaduanDate: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 4,
    fontWeight: '500',
  },
  relawanContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  relawanText: {
    fontSize: 11,
    color: '#10b981',
    fontWeight: '600',
    marginLeft: 4,
  },
  arrowContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    width: '100%',
    maxHeight: '85%',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 25,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    flex: 1,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 20,
    maxHeight: 500,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 15,
  },
  detailCard: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  nomorFormModal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 8,
  },
  detailUserContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailUser: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 6,
  },
  detailInfoGrid: {
    marginBottom: 12,
  },
  detailInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailInfoText: {
    fontSize: 13,
    color: '#475569',
    marginLeft: 8,
    flex: 1,
  },
  detailKronologi: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  formLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
    marginTop: 20,
  },
  currentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  currentStatusText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  radioScroll: {
    marginBottom: 8,
  },
  radioGroup: {
    flexDirection: 'row',
    paddingRight: 10,
  },
  radioOption: {
    marginRight: 10,
  },
  radioGradient: {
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
  },
  radioGradientActive: {
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  radioText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  radioTextActive: {
    color: '#ffffff',
  },
  radioCheck: {
    marginLeft: 6,
  },
  inputContainer: {
    marginBottom: 10,
  },
  textArea: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    color: '#1e293b',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  cancelButton: {
    flex: 1,
    marginRight: 10,
  },
  updateButton: {
    flex: 1,
    marginLeft: 10,
  },
  exportButton: {
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  exportButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
});

export default ManajemenPengaduanScreen;