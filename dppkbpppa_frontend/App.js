import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/context/AuthContext';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';

// Masyarakat Screens
import DashboardMasyarakat from './src/screens/masyarakat/DashboardMasyarakat';
import BuatPengaduanScreen from './src/screens/masyarakat/BuatPengaduanScreen';
import LacakPengaduanScreen from './src/screens/masyarakat/LacakPengaduanScreen';
import InfoScreen from './src/screens/masyarakat/InfoScreen';

// Admin Screens
import DashboardAdmin from './src/screens/admin/DashboardAdmin';
import ManajemenPengaduanScreen from './src/screens/admin/ManajemenPengaduanScreen';
import PenangananKasusScreen from './src/screens/admin/PenangananKasusScreen';
import StatistikScreen from './src/screens/admin/StatistikScreen';

// Shared Screens
import ProfileScreen from './src/screens/shared/ProfileScreen';
import PengaduanDetailScreen from './src/screens/shared/PengaduanDetailScreen';

import LoadingScreen from './src/components/Loading';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator untuk Masyarakat
function MasyarakatTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'BuatPengaduan') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'LacakPengaduan') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Info') {
            iconName = focused ? 'information-circle' : 'information-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardMasyarakat} />
      <Tab.Screen name="BuatPengaduan" component={BuatPengaduanScreen} options={{ title: 'Buat Pengaduan' }} />
      <Tab.Screen name="LacakPengaduan" component={LacakPengaduanScreen} options={{ title: 'Lacak Pengaduan' }} />
      <Tab.Screen name="Info" component={InfoScreen} options={{ title: 'Informasi' }} />
    </Tab.Navigator>
  );
}

// Tab Navigator untuk Admin
function AdminTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'DashboardAdmin') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'ManajemenPengaduan') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'PenangananKasus') {
            iconName = focused ? 'build' : 'build-outline';
          } else if (route.name === 'Statistik') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="DashboardAdmin" component={DashboardAdmin} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="ManajemenPengaduan" component={ManajemenPengaduanScreen} options={{ title: 'Manajemen Pengaduan' }} />
      <Tab.Screen name="PenangananKasus" component={PenangananKasusScreen} options={{ title: 'Penanganan Kasus' }} />
      <Tab.Screen name="Statistik" component={StatistikScreen} options={{ title: 'Statistik' }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Auth screens
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : user?.role === 'admin' ? (
          // Admin screens
          <Stack.Screen name="AdminMain" component={AdminTabNavigator} />
        ) : (
          // Masyarakat screens
          <Stack.Screen name="MasyarakatMain" component={MasyarakatTabNavigator} />
        )}
        
        {/* Shared screens that can be accessed from anywhere */}
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ 
            headerShown: true, 
            title: 'Profil',
            headerBackTitle: 'Kembali' 
          }} 
        />

        {/* Tambahkan screen PengaduanDetail */}
        <Stack.Screen 
          name="PengaduanDetail" 
          component={PengaduanDetailScreen} 
          options={{ 
            headerShown: true, 
            title: 'Detail Pengaduan',
            headerBackTitle: 'Kembali' 
          }} 
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}