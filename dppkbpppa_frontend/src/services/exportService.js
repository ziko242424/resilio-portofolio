import { Alert, Platform, Linking } from 'react-native';
import { API_BASE_URL } from '../utils/constants';

export const exportService = {
  // Export single pengaduan
  downloadCSV: async (pengaduanId, pengaduanTitle) => {
    try {
      Alert.alert(
        'Export Laporan',
        'Apakah Anda ingin mengekspor laporan ini?',
        [
          { text: 'Batal', style: 'cancel' },
          { 
            text: 'Export CSV', 
            onPress: async () => {
              try {
                // Buat URL export
                const exportUrl = `${API_BASE_URL}/export/pengaduan/${pengaduanId}`;
                
                // Cek jika bisa open URL
                const supported = await Linking.canOpenURL(exportUrl);
                
                if (supported) {
                  // Open URL di browser
                  await Linking.openURL(exportUrl);
                  
                  Alert.alert(
                    'Download Dimulai',
                    'File CSV sedang didownload. Cek folder Download di device Anda.',
                    [{ text: 'OK' }]
                  );
                } else {
                  Alert.alert('Error', 'Tidak dapat membuka browser.');
                }
              } catch (error) {
                console.error('Download error:', error);
                Alert.alert('Error', 'Gagal mengekspor file');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat mengekspor');
    }
  },
  
  // Export semua pengaduan selesai
  downloadAllCSV: async () => {
    try {
      Alert.alert(
        'Export Semua Laporan',
        'Apakah Anda ingin mengekspor SEMUA pengaduan yang sudah selesai?',
        [
          { text: 'Batal', style: 'cancel' },
          { 
            text: 'Export Semua', 
            onPress: async () => {
              try {
                const exportUrl = `${API_BASE_URL}/export/all-selesai`;
                const supported = await Linking.canOpenURL(exportUrl);
                
                if (supported) {
                  await Linking.openURL(exportUrl);
                  Alert.alert(
                    'Download Dimulai',
                    'File CSV semua pengaduan sedang didownload.',
                    [{ text: 'OK' }]
                  );
                } else {
                  Alert.alert('Error', 'Tidak dapat membuka browser.');
                }
              } catch (error) {
                console.error('Download all error:', error);
                Alert.alert('Error', 'Gagal mengekspor file');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Export all error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat mengekspor');
    }
  }
};