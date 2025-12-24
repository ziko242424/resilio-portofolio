import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Alert,
  Linking,
  Platform,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { STORAGE_BASE_URL } from '../utils/constants';

const PhotoGallery = ({ photos, visible, onClose, initialIndex = 0 }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [downloading, setDownloading] = useState(false);

  // Reset index ketika modal dibuka dengan photo berbeda
  useEffect(() => {
    if (visible) {
      setCurrentIndex(initialIndex);
    }
  }, [visible, initialIndex]);

  if (!photos || photos.length === 0) {
    return (
      <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Foto Bukti</Text>
            <View style={styles.headerActions} />
          </View>
          <View style={styles.emptyContainer}>
            <Ionicons name="images" size={64} color="#666" />
            <Text style={styles.emptyText}>Tidak ada foto</Text>
          </View>
        </View>
      </Modal>
    );
  }

  const currentPhoto = photos[currentIndex];

  const goToPrevious = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const downloadPhoto = async () => {
    if (!currentPhoto) return;

    setDownloading(true);
    try {
      // Request permission untuk Android
      if (Platform.OS === 'android') {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Izin Diperlukan',
            'Izin akses penyimpanan diperlukan untuk menyimpan foto.'
          );
          return;
        }
      }

      const photoUrl = currentPhoto.url || `${STORAGE_BASE_URL}/${currentPhoto.photo_path}`;
      
      // Download file
      const fileUri = FileSystem.documentDirectory + (currentPhoto.photo_name || `photo_${Date.now()}.jpg`);
      
      const downloadResult = await FileSystem.downloadAsync(photoUrl, fileUri);
      
      if (downloadResult.status === 200) {
        // Save to gallery (Android/iOS)
        if (Platform.OS === 'ios') {
          // Untuk iOS, simpan ke camera roll
          await MediaLibrary.saveToLibraryAsync(downloadResult.uri);
          Alert.alert('Sukses', 'Foto berhasil disimpan ke galeri');
        } else {
          // Untuk Android, simpan ke Pictures directory
          const asset = await MediaLibrary.createAssetAsync(downloadResult.uri);
          await MediaLibrary.createAlbumAsync('DPPKBPPPA', asset, false);
          Alert.alert('Sukses', 'Foto berhasil disimpan ke folder DPPKBPPPA');
        }
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Gagal mengunduh foto. Silakan coba lagi.');
    } finally {
      setDownloading(false);
    }
  };

  const sharePhoto = async () => {
    if (!currentPhoto) return;

    try {
      const photoUrl = currentPhoto.url || `${STORAGE_BASE_URL}/${currentPhoto.photo_path}`;
      
      Alert.alert(
        'Bagikan Foto',
        `Foto: ${currentPhoto.photo_name || 'Bukti Kekerasan'}`,
        [
          { text: 'Batal', style: 'cancel' },
          { 
            text: 'Buka di Browser', 
            onPress: () => Linking.openURL(photoUrl) 
          },
        ]
      );
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={styles.photoCounter}>
              {currentIndex + 1} / {photos.length}
            </Text>
            <Text style={styles.photoName} numberOfLines={1}>
              {currentPhoto.photo_name || `Foto ${currentIndex + 1}`}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity 
              onPress={downloadPhoto} 
              style={styles.actionButton}
              disabled={downloading}
            >
              {downloading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="download" size={20} color="#fff" />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity onPress={sharePhoto} style={styles.actionButton}>
              <Ionicons name="share" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Photo Content */}
        <View style={styles.photoContainer}>
          <TouchableOpacity style={styles.navButton} onPress={goToPrevious}>
            <Ionicons name="chevron-back" size={30} color="#fff" />
          </TouchableOpacity>

          <View style={styles.imageContainer}>
            <Image
              source={{ uri: currentPhoto.url || `${STORAGE_BASE_URL}/${currentPhoto.photo_path}` }}
              style={styles.fullSizeImage}
              resizeMode="contain"
            />
          </View>

          <TouchableOpacity style={styles.navButton} onPress={goToNext}>
            <Ionicons name="chevron-forward" size={30} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Thumbnail Strip */}
        {photos.length > 1 && (
          <View style={styles.thumbnailContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {photos.map((photo, index) => (
                <TouchableOpacity
                  key={photo.id || index}
                  style={[
                    styles.thumbnail,
                    index === currentIndex && styles.thumbnailActive
                  ]}
                  onPress={() => setCurrentIndex(index)}
                >
                  <Image
                    source={{ uri: photo.url || `${STORAGE_BASE_URL}/${photo.photo_path}` }}
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  photoCounter: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  photoName: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  photoContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  navButton: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 25,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  fullSizeImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailContainer: {
    height: 80,
    paddingVertical: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  thumbnail: {
    width: 60,
    height: 60,
    marginHorizontal: 4,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbnailActive: {
    borderColor: '#007AFF',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    marginTop: 16,
  },
});

export default PhotoGallery;