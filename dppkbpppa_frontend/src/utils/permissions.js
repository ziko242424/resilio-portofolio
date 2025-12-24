import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Permissions from 'expo-permissions';

export const getCameraPermissions = async () => {
  if (Platform.OS === 'web') return true;

  try {
    const { status } = await ImagePicker.getCameraPermissionsAsync();
    
    if (status !== 'granted') {
      const { status: newStatus } = await ImagePicker.requestCameraPermissionsAsync();
      return newStatus === 'granted';
    }
    
    return true;
  } catch (error) {
    console.error('Camera permission error:', error);
    return false;
  }
};

export const getGalleryPermissions = async () => {
  if (Platform.OS === 'web') return true;

  try {
    const { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      const { status: newStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return newStatus === 'granted';
    }
    
    return true;
  } catch (error) {
    console.error('Gallery permission error:', error);
    return false;
  }
};