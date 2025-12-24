import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Button from './Button';

const PhotoUpload = ({ photos, onPhotosChange, maxPhotos = 5, error }) => {
  const [loading, setLoading] = useState(false);
  const [cameraPermission, setCameraPermission] = useState(null);
  const [mediaLibraryPermission, setMediaLibraryPermission] = useState(null);

  // Request permissions on component mount - SAMA SEPERTI PROJECT APAR ANDA
  useEffect(() => {
    (async () => {
      // Camera permission
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      setCameraPermission(cameraStatus);
      
      // Media library permission  
      const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setMediaLibraryPermission(mediaStatus);

      if (cameraStatus !== 'granted') {
        Alert.alert(
          'Izin Kamera Ditolak', 
          'Akses kamera diperlukan untuk mengambil foto bukti kekerasan.'
        );
      }
    })();
  }, []);

  const pickImage = async () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Peringatan', `Maksimal ${maxPhotos} foto yang dapat diupload`);
      return;
    }

    // Check permission - SAMA SEPERTI PROJECT APAR ANDA
    if (mediaLibraryPermission !== 'granted') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setMediaLibraryPermission(status);
      
      if (status !== 'granted') {
        Alert.alert(
          'Izin Galeri Ditolak',
          'Akses galeri diperlukan untuk memilih foto bukti.'
        );
        return;
      }
    }

    setLoading(true);
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true,
        selectionLimit: maxPhotos - photos.length
      });

      if (!result.canceled && result.assets) {
        const newPhotos = result.assets.map(asset => ({
          uri: asset.uri,
          name: `photo_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`,
          type: 'image/jpeg',
          base64: asset.base64
        }));

        onPhotosChange([...photos, ...newPhotos]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Gagal memilih foto');
    } finally {
      setLoading(false);
    }
  };

  const takePhoto = async () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Peringatan', `Maksimal ${maxPhotos} foto yang dapat diupload`);
      return;
    }

    // Check camera permission - SAMA SEPERTI PROJECT APAR ANDA
    if (cameraPermission !== 'granted') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      setCameraPermission(status);
      
      if (status !== 'granted') {
        Alert.alert(
          'Izin Kamera Ditolak',
          'Akses kamera diperlukan untuk mengambil foto bukti kekerasan.'
        );
        return;
      }
    }

    setLoading(true);
    try {
      let result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        base64: true,
        allowsEditing: false, // Sama seperti project APAR
      });

      console.log('Camera result:', result); // Debug log

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newPhoto = {
          uri: result.assets[0].uri,
          name: `photo_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`,
          type: 'image/jpeg',
          base64: result.assets[0].base64
        };

        console.log('New photo:', newPhoto); // Debug log
        
        onPhotosChange([...photos, newPhoto]);
      } else {
        console.log('Camera canceled or no assets');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', `Gagal mengambil foto: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const removePhoto = (index) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  };

  // Tampilkan status permission
  const renderPermissionStatus = () => {
    if (cameraPermission === 'denied' || mediaLibraryPermission === 'denied') {
      return (
        <View style={styles.permissionWarning}>
          <Ionicons name="warning" size={16} color="#FF9500" />
          <Text style={styles.permissionText}>
            Beberapa izin ditolak. Buka pengaturan untuk mengaktifkannya.
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Foto Bukti {photos.length > 0 && `(${photos.length}/${maxPhotos})`}
      </Text>
      
      <Text style={styles.subLabel}>
        Upload foto bukti kekerasan (maksimal {maxPhotos} foto)
      </Text>

      {/* Permission Status */}
      {renderPermissionStatus()}

      {/* Photo Grid */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.photoGrid}
      >
        {photos.map((photo, index) => (
          <View key={index} style={styles.photoContainer}>
            <Image source={{ uri: photo.uri }} style={styles.photo} />
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removePhoto(index)}
            >
              <Ionicons name="close-circle" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ))}

        {photos.length < maxPhotos && (
          <TouchableOpacity style={styles.addButton} onPress={pickImage}>
            <Ionicons name="camera" size={32} color="#007AFF" />
            <Text style={styles.addButtonText}>Tambah Foto</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Action Buttons */}
      {photos.length < maxPhotos && (
        <View style={styles.actionButtons}>
          <Button
            title="Pilih dari Galeri"
            onPress={pickImage}
            variant="outline"
            loading={loading}
            style={styles.actionButton}
            icon="images"
          />
          <Button
            title="Ambil Foto"
            onPress={takePhoto}
            variant="outline"
            loading={loading}
            style={styles.actionButton}
            icon="camera"
          />
        </View>
      )}

      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {/* Photo Preview Info */}
      {photos.length > 0 && (
        <View style={styles.photoInfo}>
          <Text style={styles.photoInfoText}>
            {photos.length} foto terpilih. Tap foto untuk melihat detail.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  subLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  permissionWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFEAA7',
  },
  permissionText: {
    fontSize: 12,
    color: '#856404',
    marginLeft: 6,
    flex: 1,
  },
  photoGrid: {
    marginBottom: 12,
  },
  photoContainer: {
    position: 'relative',
    marginRight: 12,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  addButton: {
    width: 100,
    height: 100,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  addButtonText: {
    marginTop: 8,
    fontSize: 12,
    color: '#007AFF',
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 0.48,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginTop: 4,
  },
  photoInfo: {
    backgroundColor: '#e3f2fd',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  photoInfoText: {
    fontSize: 12,
    color: '#1976d2',
    textAlign: 'center',
  },
});

export default PhotoUpload;