import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Alert,
  TouchableOpacity,
  Animated,
  Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/Input';
import Button from '../../components/Button';
import PhotoUpload from '../../components/PhotoUpload';

const Checkbox = ({ label, checked, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.checkboxRow} activeOpacity={0.7}>
    <View style={[styles.checkboxBox, checked && styles.checkboxBoxChecked]}>
      {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
    </View>
    <Text style={styles.checkboxLabel}>{label}</Text>
  </TouchableOpacity>
);

const BuatPengaduanScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    // Header / Pelapor
    nomor_form: '',
    hari: '',
    tanggal: '',
    // relawan_petugas: '',
    // pelapor_via: '', // 'datang' | 'telepon'

    // Identitas korban / klien
    nama: '',
    nik: '',
    jenis_kelamin: '',
    tempat_tgl_lahir: '',
    alamat: '',
    // kelurahan: '',
    // kecamatan: '',
    // kab_kota: '',
    no_tel: '',
    hp: '',
    pendidikan: '', // single or 'Tidak Sekolah','TK','SD','SMP','SMA','Sarjana Muda','Sarjana','Pascasarjana','Doktor'
    agama: [], // array multiple
    pekerjaan: [], // array multiple
    status_perkawinan: [], // array multiple

    // Kasus & Dampak
    jenis_kekerasan_perempuan: [], // ['seksual','fisik','psikis','penelantaran']
    jenis_kekerasan_anak: [], // same keys
    lokasi_kekerasan: [], // ['rumah_tangga','tempat_kerja','sekolah','tempat_umum','lainnya']
    lokasi_kekerasan_lainnya: '',

    kronologi: '',
    dampak: {
      kekerasan_fisik: '',
      kekerasan_psikis: '',
      perilaku_tidak_sehat: '',
      kesehatan_reproduksi: '',
      kondisi_kronis: '',
      ekonomi: '',
      anak_keluarga: '',
      lain_lain: ''
    },

    // Identitas pelaku
    pelaku_nama: '',
    pelaku_jenis_kelamin: '',
    pelaku_tempat_tgl_lahir: '',
    pelaku_alamat: '',
    pelaku_kel: '',
    pelaku_kec: '',
    pelaku_kab_kota: '',
    pelaku_no_tel: '',
    pelaku_hp: '',
    pelaku_pendidikan: '',
    pelaku_agama: [],
    pelaku_pekerjaan: [],
    pelaku_status_perkawinan: [],
    hubungan_dengan_korban: '',

    // Photo & lokasi
    latitude: '',
    longitude: '',
    foto_bukti: []
  });

  const [errors, setErrors] = useState({});

  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));

  React.useEffect(() => {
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
  }, []);

  // Utility to toggle array options
  const toggleArrayValue = (key, value) => {
    const arr = formData[key] || [];
    const exists = arr.includes(value);
    const newArr = exists ? arr.filter(v => v !== value) : [...arr, value];
    setFormData({ ...formData, [key]: newArr });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nama) newErrors.nama = 'Nama harus diisi';
    if (!formData.nik) newErrors.nik = 'NIK harus diisi';
    else if (formData.nik.length !== 16) newErrors.nik = 'NIK harus 16 digit';
    if (!formData.jenis_kelamin) newErrors.jenis_kelamin = 'Pilih jenis kelamin';
    if (!formData.alamat) newErrors.alamat = 'Alamat harus diisi';
    if (!formData.kronologi) newErrors.kronologi = 'Kronologi harus diisi';
    // rekomendasi: setidaknya satu jenis kekerasan atau kronologi wajib
    // if (formData.jenis_kekerasan_perempuan.length === 0 && formData.jenis_kekerasan_anak.length === 0) {
    //   newErrors.jenis_kekerasan = 'Pilih jenis kekerasan (jika ada)';
    // }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      const token = await AsyncStorage.getItem('userToken');
      const fd = new FormData();

      // simple text fields
      Object.entries({
        nomor_form: formData.nomor_form || '',
        hari: formData.hari || '',
        tanggal: formData.tanggal || '',
        // relawan_petugas: formData.relawan_petugas || '',
        // pelapor_via: formData.pelapor_via || '',
        nama: formData.nama || '',
        nik: formData.nik || '',
        jenis_kelamin: formData.jenis_kelamin || '',
        tempat_tgl_lahir: formData.tempat_tgl_lahir || '',
        alamat: formData.alamat || '',
        // kelurahan: formData.kelurahan || '',
        // kecamatan: formData.kecamatan || '',
        // kab_kota: formData.kab_kota || '',
        no_tel: formData.no_tel || '',
        hp: formData.hp || '',
        pendidikan: formData.pendidikan || '',
        kronologi: formData.kronologi || '',
        pelaku_nama: formData.pelaku_nama || '',
        pelaku_jenis_kelamin: formData.pelaku_jenis_kelamin || '',
        pelaku_tempat_tgl_lahir: formData.pelaku_tempat_tgl_lahir || '',
        pelaku_alamat: formData.pelaku_alamat || '',
        pelaku_kel: formData.pelaku_kel || '',
        pelaku_kec: formData.pelaku_kec || '',
        pelaku_kab_kota: formData.pelaku_kab_kota || '',
        pelaku_no_tel: formData.pelaku_no_tel || '',
        pelaku_hp: formData.pelaku_hp || '',
        pelaku_pendidikan: formData.pelaku_pendidikan || '',
        hubungan_dengan_korban: formData.hubungan_dengan_korban || '',
        // latitude: formData.latitude || '',
        // longitude: formData.longitude || '',
        lokasi_kekerasan_lainnya: formData.lokasi_kekerasan_lainnya || ''
      }).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') fd.append(k, String(v));
      });

      // arrays -> kirim sebagai JSON string supaya backend mudah parse
      fd.append('agama', JSON.stringify(formData.agama));
      fd.append('pekerjaan', JSON.stringify(formData.pekerjaan));
      fd.append('status_perkawinan', JSON.stringify(formData.status_perkawinan));
      fd.append('jenis_kekerasan_perempuan', JSON.stringify(formData.jenis_kekerasan_perempuan));
      fd.append('jenis_kekerasan_anak', JSON.stringify(formData.jenis_kekerasan_anak));
      fd.append('lokasi_kekerasan', JSON.stringify(formData.lokasi_kekerasan));
      fd.append('dampak', JSON.stringify(formData.dampak));
      fd.append('pelaku_agama', JSON.stringify(formData.pelaku_agama));
      fd.append('pelaku_pekerjaan', JSON.stringify(formData.pelaku_pekerjaan));
      fd.append('pelaku_status_perkawinan', JSON.stringify(formData.pelaku_status_perkawinan));

      // photos
      formData.foto_bukti.forEach((photo, idx) => {
        fd.append('foto_bukti[]', {
          uri: photo.uri,
          name: photo.name || `photo_${idx}.jpg`,
          type: photo.type || 'image/jpeg'
        });
      });

      // call API
      const response = await fetch(`${API_BASE_URL}/pengaduan`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: fd
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Server ${response.status}: ${text}`);
      }

      const result = await response.json();
      if (result.success) {
        Alert.alert('Berhasil', 'Pengaduan berhasil dikirim', [
          { text: 'OK', onPress: () => navigation.navigate('LacakPengaduan') }
        ]);
        // reset form
        setFormData({
          nomor_form: '',
          hari: '',
          tanggal: '',
          // relawan_petugas: '',
          // pelapor_via: '',
          nama: '',
          nik: '',
          jenis_kelamin: '',
          tempat_tgl_lahir: '',
          alamat: '',
          // kelurahan: '',
          // kecamatan: '',
          // kab_kota: '',
          no_tel: '',
          hp: '',
          pendidikan: '',
          agama: [],
          pekerjaan: [],
          status_perkawinan: [],
          jenis_kekerasan_perempuan: [],
          jenis_kekerasan_anak: [],
          lokasi_kekerasan: [],
          lokasi_kekerasan_lainnya: '',
          kronologi: '',
          dampak: {
            kekerasan_fisik: '',
            kekerasan_psikis: '',
            perilaku_tidak_sehat: '',
            kesehatan_reproduksi: '',
            kondisi_kronis: '',
            ekonomi: '',
            anak_keluarga: '',
            lain_lain: ''
          },
          pelaku_nama: '',
          pelaku_jenis_kelamin: '',
          pelaku_tempat_tgl_lahir: '',
          pelaku_alamat: '',
          pelaku_kel: '',
          pelaku_kec: '',
          pelaku_kab_kota: '',
          pelaku_no_tel: '',
          pelaku_hp: '',
          pelaku_pendidikan: '',
          pelaku_agama: [],
          pelaku_pekerjaan: [],
          pelaku_status_perkawinan: [],
          hubungan_dengan_korban: '',
          // latitude: '',
          // longitude: '',
          foto_bukti: []
        });
      } else {
        throw new Error(result.message || 'Gagal mengirim');
      }
    } catch (error) {
      console.error('submit error', error);
      Alert.alert('Error', error.message || 'Gagal mengirim pengaduan');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    setFormData({
      ...formData,
      latitude: '-3.451643',
      longitude: '104.250130'
    });
    Alert.alert('📍 Info', 'Lokasi telah diisi dengan koordinat default Prabumulih.');
  };

  // Options untuk beberapa group
  const pendidikanOptions = ['Tidak Sekolah','TK','SD','SMP','SMA','Sarjana Muda','Sarjana','Pascasarjana','Doktor'];
  const agamaOptions = ['Islam','Kristen','Katolik','Hindu','Budha','Kong Hu Cu','Lainnya'];
  const pekerjaanOptions = ['PNS','TNI/POLRI','BUMN','Pegawai Swasta','Petani','Pedagang','Wiraswasta','Ibu Rumah Tangga','Lainnya'];
  const statusOptions = ['Menikah','Pernah Menikah','Belum Menikah','Siri','Lainnya'];
  const kekerasanTypes = ['Seksual','Fisik','Psikis','Penelantaran'];
  const lokasiOptions = ['Rumah Tangga','Tempat Kerja','Sekolah','Tempat Umum','Lainnya'];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e40af', '#2563eb', '#3b82f6']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Formulir Pengaduan</Text>
            <Text style={styles.subtitle}>Isi data sesuai formulir resmi</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="document-text" size={28} color="#fff" />
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {/* Bagian Header/Pelapor sederhana */}
          {/* <View style={styles.section}>
            <Text style={styles.sectionTitleSmall}>Pelapor / Informasi Umum</Text>
            <Input label="Relawan / Staf" value={formData.relawan_petugas} onChangeText={(t) => setFormData({ ...formData, relawan_petugas: t })} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity onPress={() => setFormData({ ...formData, pelapor_via: 'datang' })} style={[styles.pelaporBtn, formData.pelapor_via === 'datang' && styles.pelaporBtnActive]}>
                <Text style={[styles.pelaporBtnText, formData.pelapor_via === 'datang' && styles.pelaporBtnTextActive]}>1. Datang Sendiri</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFormData({ ...formData, pelapor_via: 'telepon' })} style={[styles.pelaporBtn, formData.pelapor_via === 'telepon' && styles.pelaporBtnActive]}>
                <Text style={[styles.pelaporBtnText, formData.pelapor_via === 'telepon' && styles.pelaporBtnTextActive]}>2. Melalui Telepon</Text>
              </TouchableOpacity>
            </View>
          </View> */}

          {/* Identitas Klien */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="person" size={18} color="#2563eb" />
              <Text style={styles.sectionTitle}>A. Identitas Klien</Text>
            </View>

            <Input label="Nama" value={formData.nama} onChangeText={(t) => setFormData({ ...formData, nama: t })} error={errors.nama} />
            <Input label="NIK" value={formData.nik} onChangeText={(t) => setFormData({ ...formData, nik: t })} keyboardType="numeric" maxLength={16} error={errors.nik} />
            <Input label="Tempat / Tgl Lahir" value={formData.tempat_tgl_lahir} onChangeText={(t) => setFormData({ ...formData, tempat_tgl_lahir: t })} />
            {/* <Input label="Kab / Kota" value={formData.kab_kota} onChangeText={(t) => setFormData({ ...formData, kab_kota: t })} />
            <View style={styles.rowInputs}>
              <Input label="Kelurahan" value={formData.kelurahan} onChangeText={(t) => setFormData({ ...formData, kelurahan: t })} style={styles.halfInput} />
              <Input label="Kecamatan" value={formData.kecamatan} onChangeText={(t) => setFormData({ ...formData, kecamatan: t })} style={styles.halfInput} />
            </View> */}
            <Input label="No. Telpon" value={formData.no_tel} onChangeText={(t) => setFormData({ ...formData, no_tel: t })} />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Jenis Kelamin</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity onPress={() => setFormData({ ...formData, jenis_kelamin: 'L' })} style={[styles.smallRadio, formData.jenis_kelamin === 'L' && styles.smallRadioActive]}>
                  <Text style={[styles.smallRadioText, formData.jenis_kelamin === 'L' && styles.smallRadioTextActive]}>Laki-laki</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setFormData({ ...formData, jenis_kelamin: 'P' })} style={[styles.smallRadio, formData.jenis_kelamin === 'P' && styles.smallRadioActive]}>
                  <Text style={[styles.smallRadioText, formData.jenis_kelamin === 'P' && styles.smallRadioTextActive]}>Perempuan</Text>
                </TouchableOpacity>
              </View>
              {errors.jenis_kelamin && <Text style={styles.errorText}>{errors.jenis_kelamin}</Text>}
            </View>

            <Input label="Alamat Lengkap" value={formData.alamat} onChangeText={(t) => setFormData({ ...formData, alamat: t })} multiline numberOfLines={2} error={errors.alamat} />

            {/* Pendidikan */}
            <Text style={[styles.label, { marginTop: 6 }]}>Pendidikan</Text>
            <View style={styles.optionWrap}>
              {pendidikanOptions.map(opt => (
                <TouchableOpacity key={opt} onPress={() => setFormData({ ...formData, pendidikan: opt })} style={[styles.smallOption, formData.pendidikan === opt && styles.smallOptionActive]}>
                  <Text style={[styles.smallOptionText, formData.pendidikan === opt && styles.smallOptionTextActive]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Agama - Layout Horizontal */}
            <Text style={[styles.label, { marginTop: 12 }]}>Agama</Text>
            <View style={styles.checkboxGrid}>
              {agamaOptions.map(opt => (
                <View key={opt} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.agama.includes(opt)} onPress={() => toggleArrayValue('agama', opt)} />
                </View>
              ))}
            </View>

            {/* Pekerjaan - Layout Horizontal */}
            <Text style={[styles.label, { marginTop: 12 }]}>Pekerjaan</Text>
            <View style={styles.checkboxGrid}>
              {pekerjaanOptions.map(opt => (
                <View key={opt} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.pekerjaan.includes(opt)} onPress={() => toggleArrayValue('pekerjaan', opt)} />
                </View>
              ))}
            </View>

            {/* Status Perkawinan - Layout Horizontal */}
            <Text style={[styles.label, { marginTop: 12 }]}>Status Perkawinan</Text>
            <View style={styles.checkboxGrid}>
              {statusOptions.map(opt => (
                <View key={opt} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.status_perkawinan.includes(opt)} onPress={() => toggleArrayValue('status_perkawinan', opt)} />
                </View>
              ))}
            </View>
          </View>

          {/* Jenis Kasus & Kronologi */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="alert-circle" size={18} color="#dc2626" />
              <Text style={styles.sectionTitle}>B. Jenis Kasus dan Dampak</Text>
            </View>

            <Text style={styles.label}>Kekerasan terhadap Perempuan</Text>
            <View style={styles.checkboxGrid}>
              {kekerasanTypes.map(type => (
                <View key={`p-${type}`} style={styles.checkboxGridItem}>
                  <Checkbox label={type} checked={formData.jenis_kekerasan_perempuan.includes(type)} onPress={() => toggleArrayValue('jenis_kekerasan_perempuan', type)} />
                </View>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: 12 }]}>Kekerasan terhadap Anak</Text>
            <View style={styles.checkboxGrid}>
              {kekerasanTypes.map(type => (
                <View key={`a-${type}`} style={styles.checkboxGridItem}>
                  <Checkbox label={type} checked={formData.jenis_kekerasan_anak.includes(type)} onPress={() => toggleArrayValue('jenis_kekerasan_anak', type)} />
                </View>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: 12 }]}>Lokasi</Text>
            <View style={styles.checkboxGrid}>
              {lokasiOptions.map(opt => (
                <View key={`loc-${opt}`} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.lokasi_kekerasan.includes(opt)} onPress={() => toggleArrayValue('lokasi_kekerasan', opt)} />
                </View>
              ))}
            </View>
            {formData.lokasi_kekerasan.includes('Lainnya') && (
              <Input label="Lokasi - sebutkan" value={formData.lokasi_kekerasan_lainnya} onChangeText={(t) => setFormData({ ...formData, lokasi_kekerasan_lainnya: t })} />
            )}

            <Input label="Kronologi" value={formData.kronologi} onChangeText={(t) => setFormData({ ...formData, kronologi: t })} multiline numberOfLines={5} error={errors.kronologi} />

            <Text style={[styles.label, { marginTop: 12 }]}>Dampak (isi bila ada)</Text>
            <Input label="Kekerasan Fisik" value={formData.dampak.kekerasan_fisik} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, kekerasan_fisik: t } })} />
            <Input label="Kekerasan Psikis" value={formData.dampak.kekerasan_psikis} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, kekerasan_psikis: t } })} />
            <Input label="Perilaku Tidak Sehat" value={formData.dampak.perilaku_tidak_sehat} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, perilaku_tidak_sehat: t } })} />
            <Input label="Kesehatan Reproduksi" value={formData.dampak.kesehatan_reproduksi} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, kesehatan_reproduksi: t } })} />
            <Input label="Kondisi Kronis" value={formData.dampak.kondisi_kronis} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, kondisi_kronis: t } })} />
            <Input label="Ekonomi" value={formData.dampak.ekonomi} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, ekonomi: t } })} />
            <Input label="Anak / Keluarga" value={formData.dampak.anak_keluarga} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, anak_keluarga: t } })} />
            <Input label="Lain-lain" value={formData.dampak.lain_lain} onChangeText={(t) => setFormData({ ...formData, dampak: { ...formData.dampak, lain_lain: t } })} />
          </View>

          {/* Identitas Pelaku */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="person-circle" size={18} color="#2563eb" />
              <Text style={styles.sectionTitle}>C. Identitas Pelaku (jika diketahui)</Text>
            </View>

            <Input label="Nama Pelaku" value={formData.pelaku_nama} onChangeText={(t) => setFormData({ ...formData, pelaku_nama: t })} />
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Jenis Kelamin</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity onPress={() => setFormData({ ...formData, pelaku_jenis_kelamin: 'L' })} style={[styles.smallRadio, formData.pelaku_jenis_kelamin === 'L' && styles.smallRadioActive]}>
                  <Text style={[styles.smallRadioText, formData.pelaku_jenis_kelamin === 'L' && styles.smallRadioTextActive]}>Laki-laki</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setFormData({ ...formData, pelaku_jenis_kelamin: 'P' })} style={[styles.smallRadio, formData.pelaku_jenis_kelamin === 'P' && styles.smallRadioActive]}>
                  <Text style={[styles.smallRadioText, formData.pelaku_jenis_kelamin === 'P' && styles.smallRadioTextActive]}>Perempuan</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Input label="Tempat / Tgl Lahir" value={formData.pelaku_tempat_tgl_lahir} onChangeText={(t) => setFormData({ ...formData, pelaku_tempat_tgl_lahir: t })} />
            <Input label="Alamat Pelaku" value={formData.pelaku_alamat} onChangeText={(t) => setFormData({ ...formData, pelaku_alamat: t })} multiline />
            {/* <Input label="Kab/Kota" value={formData.pelaku_kab_kota} onChangeText={(t) => setFormData({ ...formData, pelaku_kab_kota: t })} />
            <View style={styles.rowInputs}>
              <Input label="Kelurahan" value={formData.pelaku_kel} onChangeText={(t) => setFormData({ ...formData, pelaku_kel: t })} style={styles.halfInput} />
              <Input label="Kecamatan" value={formData.pelaku_kec} onChangeText={(t) => setFormData({ ...formData, pelaku_kec: t })} style={styles.halfInput} />
            </View> */}
            <Input label="No. Telpon" value={formData.pelaku_no_tel} onChangeText={(t) => setFormData({ ...formData, pelaku_no_tel: t })} />

            {/* Pendidikan Pelaku */}
            <Text style={[styles.label, { marginTop: 12 }]}>Pendidikan</Text>
            <View style={styles.optionWrap}>
              {pendidikanOptions.map(opt => (
                <TouchableOpacity key={opt} onPress={() => setFormData({ ...formData, pelaku_pendidikan: opt })} style={[styles.smallOption, formData.pelaku_pendidikan === opt && styles.smallOptionActive]}>
                  <Text style={[styles.smallOptionText, formData.pelaku_pendidikan === opt && styles.smallOptionTextActive]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Agama Pelaku - Layout Horizontal */}
            <Text style={[styles.label, { marginTop: 12 }]}>Agama</Text>
            <View style={styles.checkboxGrid}>
              {agamaOptions.map(opt => (
                <View key={opt} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.pelaku_agama.includes(opt)} onPress={() => toggleArrayValue('pelaku_agama', opt)} />
                </View>
              ))}
            </View>

            {/* Pekerjaan Pelaku - Layout Horizontal */}
            <Text style={[styles.label, { marginTop: 12 }]}>Pekerjaan</Text>
            <View style={styles.checkboxGrid}>
              {pekerjaanOptions.map(opt => (
                <View key={opt} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.pelaku_pekerjaan.includes(opt)} onPress={() => toggleArrayValue('pelaku_pekerjaan', opt)} />
                </View>
              ))}
            </View>

            {/* Status Perkawinan Pelaku - Layout Horizontal */}
            <Text style={[styles.label, { marginTop: 12 }]}>Status Perkawinan</Text>
            <View style={styles.checkboxGrid}>
              {statusOptions.map(opt => (
                <View key={opt} style={styles.checkboxGridItem}>
                  <Checkbox label={opt} checked={formData.pelaku_status_perkawinan.includes(opt)} onPress={() => toggleArrayValue('pelaku_status_perkawinan', opt)} />
                </View>
              ))}
            </View>

            <Input label="Hubungan dengan Korban" value={formData.hubungan_dengan_korban} onChangeText={(t) => setFormData({ ...formData, hubungan_dengan_korban: t })} />
          </View>

          <PhotoUpload photos={formData.foto_bukti} onPhotosChange={(photos) => setFormData({ ...formData, foto_bukti: photos })} maxPhotos={5} />

          <View style={styles.section}>
            <Button title="Kirim Pengaduan" onPress={handleSubmit} loading={loading} />
            <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelText}>Batalkan</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer} />
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F0FFFF' // Soft cream background
  },
  header: { 
    paddingTop: 60, 
    paddingBottom: 20, 
    paddingHorizontal: 20, 
    borderBottomLeftRadius: 25, 
    borderBottomRightRadius: 25 
  },
  headerContent: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  headerText: { 
    flex: 1 
  },
  title: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#fff' 
  },
  subtitle: { 
    fontSize: 13, 
    color: '#dbeafe' 
  },
  headerIcon: { 
    width: 48, 
    height: 48, 
    borderRadius: 12, 
    backgroundColor: 'rgba(255,255,255,0.12)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  content: { 
    flex: 1, 
    marginTop: -1 
  },
  form: { 
    padding: 18 
  },
  section: { 
    marginBottom: 24,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  sectionHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  sectionTitle: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#1e293b', // Hitam untuk kontras
    marginLeft: 8 
  },
  sectionTitleSmall: { 
    color: '#475569', 
    marginBottom: 12,
    fontWeight: '600'
  },
  rowInputs: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 12 
  },
  halfInput: { 
    flex: 0.48 
  },
  inputGroup: { 
    marginBottom: 16 
  },
  label: { 
    fontSize: 14, 
    color: '#000000', // Hitam untuk label
    fontWeight: '600',
    marginBottom: 8
  },
  radioGroup: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 8 
  },
  smallRadio: { 
    padding: 12, 
    borderRadius: 10, 
    backgroundColor: '#f8fafc', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    flex: 0.48, 
    alignItems: 'center' 
  },
  smallRadioActive: { 
    backgroundColor: '#2563eb',
    borderColor: '#2563eb'
  },
  smallRadioText: { 
    color: '#64748b',
    fontWeight: '500'
  },
  smallRadioTextActive: { 
    color: '#fff', 
    fontWeight: '600' 
  },

  // Checkbox styles
  checkboxRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 6
  },
  checkboxBox: { 
    width: 20, 
    height: 20, 
    borderRadius: 5, 
    borderWidth: 1.5, 
    borderColor: '#cbd5e1', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 8, 
    backgroundColor: 'transparent' 
  },
  checkboxBoxChecked: { 
    backgroundColor: '#2563eb', 
    borderColor: '#2563eb' 
  },
  checkboxLabel: { 
    color: '#374151', // Abu-abu gelap untuk teks checkbox
    fontSize: 13,
    fontWeight: '500'
  },

  // Grid layout untuk checkbox horizontal
  checkboxGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8
  },
  checkboxGridItem: {
    width: '50%', // 2 kolom
    paddingRight: 8
  },

  optionWrap: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    marginTop: 8 
  },
  smallOption: { 
    padding: 10, 
    borderRadius: 10, 
    backgroundColor: '#f8fafc', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    marginRight: 8, 
    marginBottom: 8 
  },
  smallOptionActive: { 
    backgroundColor: '#2563eb',
    borderColor: '#2563eb'
  },
  smallOptionText: { 
    color: '#64748b',
    fontSize: 12,
    fontWeight: '500'
  },
  smallOptionTextActive: { 
    color: '#fff' 
  },

  errorText: { 
    color: '#ef4444', 
    fontSize: 12, 
    marginTop: 6 
  },

  pelaporBtn: { 
    padding: 12, 
    borderRadius: 10, 
    backgroundColor: '#f8fafc', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    flex: 0.48, 
    alignItems: 'center', 
    marginTop: 8 
  },
  pelaporBtnActive: { 
    backgroundColor: '#2563eb',
    borderColor: '#2563eb'
  },
  pelaporBtnText: { 
    color: '#64748b',
    fontWeight: '500'
  },
  pelaporBtnTextActive: { 
    color: '#fff', 
    fontWeight: '600' 
  },

  cancelButton: { 
    padding: 12, 
    alignItems: 'center',
    marginTop: 8
  },
  cancelText: { 
    color: '#64748b',
    fontWeight: '500'
  },

  footer: { 
    height: 40 
  }
});

export default BuatPengaduanScreen;