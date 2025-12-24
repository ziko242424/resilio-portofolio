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
import { useAuth } from '../../context/AuthContext';
import { pengaduanAPI } from '../../services/api';

const DashboardMasyarakat = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    total_pengaduan: 0,
    dalam_proses: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  const loadStats = async () => {
    try {
      console.log('Loading pengaduan data...');
      const response = await pengaduanAPI.getMyPengaduan();
      console.log('API Response:', response.data);
      
      const pengaduan = response.data.data;
      console.log('Pengaduan data:', pengaduan);
      
      const total = pengaduan.length;
      const dalamProses = pengaduan.filter(item => 
        item.status !== 'selesai'
      ).length;

      console.log('Calculated stats - Total:', total, 'Dalam Proses:', dalamProses);

      setStats({
        total_pengaduan: total,
        dalam_proses: dalamProses
      });

      console.log('Stats Updated:', { total, dalamProses });

    } catch (error) {
      console.error('Load stats error:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔍 Dashboard focused, refreshing...');
      loadStats();
    });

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

    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    console.log('🔄 Manual refresh triggered');
    setRefreshing(true);
    loadStats();
  };

  const StatCard = ({ title, value, icon, gradient }) => (
    <Animated.View 
      style={[
        styles.statCard,
        { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }] 
        }
      ]}
    >
      <LinearGradient
        colors={gradient}
        style={styles.statGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.statContent}>
          <View style={styles.statIconContainer}>
            <Ionicons name={icon} size={24} color="#fff" />
          </View>
          <View style={styles.statTextContainer}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
          </View>
        </View>
        <View style={styles.statDecoration} />
      </LinearGradient>
    </Animated.View>
  );

  const MenuItem = ({ title, description, icon, colors, onPress, delay }) => (
    <Animated.View
      style={[
        styles.menuItem,
        {
          opacity: fadeAnim,
          transform: [{ scale: fadeAnim }],
        }
      ]}
    >
      <TouchableOpacity 
        style={styles.menuButton}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={colors}
          style={styles.menuGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.menuIconContainer}>
            <Ionicons name={icon} size={24} color="#fff" />
          </View>
          <Text style={styles.menuItemTitle}>{title}</Text>
          <Text style={styles.menuItemDesc}>{description}</Text>
          <View style={styles.menuArrow}>
            <Ionicons name="chevron-forward" size={16} color="#fff" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  const QuickAction = ({ title, icon, colors, onPress }) => (
    <TouchableOpacity 
      style={styles.quickAction}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={colors}
        style={styles.quickActionGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.quickActionIconContainer}>
          <Ionicons name={icon} size={20} color="#fff" />
        </View>
        <Text style={styles.quickActionText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const menuItems = [
    {
      title: 'Buat Pengaduan',
      description: 'Ajukan pengaduan kasus baru',
      icon: 'add-circle',
      screen: 'BuatPengaduan',
      colors: ['#1e40af', '#2563eb'] // Biru yang lebih kontras
    },
    {
      title: 'Lacak Pengaduan',
      description: 'Pantau status pengaduan Anda',
      icon: 'list',
      screen: 'LacakPengaduan',
      colors: ['#0369a1', '#0284c7'] // Biru medium
    },
    {
      title: 'Informasi',
      description: 'Berita dan sosialisasi',
      icon: 'information-circle',
      screen: 'Info',
      colors: ['#1e40af', '#2563eb'] // Biru yang sama dengan pertama
    },
    {
      title: 'Profil',
      description: 'Kelola akun Anda',
      icon: 'person',
      screen: 'Profile',
      colors: ['#0369a1', '#0284c7'] // Biru medium
    }
  ];

  console.log('🎨 Rendering Dashboard with stats:', stats);

  return (
    <View style={styles.container}>
      {/* Header dengan Gradient Biru */}
      <LinearGradient
        colors={['#1e40af', '#2563eb', '#3b82f6']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#1e40af', '#2563eb']}
                style={styles.avatarGradient}
              >
                <Ionicons name="person" size={28} color="#fff" />
              </LinearGradient>
            </View>
            <View style={styles.userText}>
              <Text style={styles.welcome}>Selamat Datang</Text>
              <Text style={styles.userName}>{user?.nama || 'User'}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={logout}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#dc2626', '#ef4444']}
              style={styles.logoutGradient}
            >
              <Ionicons name="log-out-outline" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
        
        {/* Decorative Elements */}
        <View style={styles.headerDecoration1} />
        <View style={styles.headerDecoration2} />
      </LinearGradient>

      {/* Stats Cards */}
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
        {/* Stats Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Statistik Saya</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Pengaduan"
              value={stats.total_pengaduan}
              icon="document-text"
              gradient={['#1e40af', '#2563eb', '#3b82f6']}
            />
            <StatCard
              title="Dalam Proses"
              value={stats.dalam_proses}
              icon="time"
              gradient={['#0369a1', '#0284c7', '#0ea5e9']}
            />
          </View>
        </View>

        {/* Menu Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu Utama</Text>
          <View style={styles.menuGrid}>
            {menuItems.map((item, index) => (
              <MenuItem
                key={index}
                title={item.title}
                description={item.description}
                icon={item.icon}
                colors={item.colors}
                onPress={() => navigation.navigate(item.screen)}
                delay={index * 100}
              />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aksi Cepat</Text>
          <View style={styles.quickActionsGrid}>
            <QuickAction
              title="Pengaduan Baru"
              icon="add"
              colors={['#1e40af', '#2563eb']}
              onPress={() => navigation.navigate('BuatPengaduan')}
            />
            <QuickAction
              title="Lacak Pengaduan"
              icon="search"
              colors={['#0369a1', '#0284c7']}
              onPress={() => navigation.navigate('LacakPengaduan')}
            />
          </View>
        </View>

        {/* Welcome Message */}
        <View style={styles.section}>
          <LinearGradient
            colors={['#f8fafc', '#f1f5f9']}
            style={styles.welcomeCard}
          >
            <Ionicons name="sparkles" size={32} color="#2563eb" />
            <Text style={styles.welcomeCardTitle}>Selamat Datang!</Text>
            <Text style={styles.welcomeCardText}>
              Terima kasih telah menggunakan layanan DPPKBPPPA.{'\n'}
              Kami siap membantu Anda 24/7.
            </Text>
          </LinearGradient>
        </View>

        {/* Footer Space */}
        <View style={styles.footer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FFFF', // Background putih
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  avatarGradient: {
    width: 54,
    height: 54,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userText: {
    flex: 1,
  },
  welcome: {
    fontSize: 13,
    color: '#e0f2fe', // Biru muda terang
    fontWeight: '500',
    marginBottom: 2,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  userEmail: {
    fontSize: 14,
    color: '#bfdbfe', // Biru muda
    fontWeight: '500',
  },
  logoutButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  logoutGradient: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerDecoration1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerDecoration2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(37, 130, 235, 0.3)',
  },
  content: {
    flex: 1,
    marginTop: -1,
    // backgroundColor: '#fdfcf6',
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    // backgroundColor: '#fdfcf6',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b', // Biru gelap untuk kontras
    marginBottom: 16,
    marginTop: 7,
    letterSpacing: 0.3,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 3,
    borderRadius: 18,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  statGradient: {
    padding: 16,
    borderRadius: 18,
    overflow: 'hidden',
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  statTitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  statDecoration: {
    position: 'absolute',
    top: -15,
    right: -15,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuItem: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },
  menuButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuGradient: {
    padding: 16,
    borderRadius: 16,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuItemTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuItemDesc: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    lineHeight: 14,
    flex: 1,
  },
  menuArrow: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    width: '48%',
    borderRadius: 14,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  quickActionGradient: {
    padding: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 70,
  },
  quickActionIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  quickActionText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  welcomeCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  welcomeCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b', // Biru gelap
    marginTop: 12,
    marginBottom: 8,
  },
  welcomeCardText: {
    fontSize: 14,
    color: '#475569', // Abu-abu biru medium
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    height: 30,
  },
});

export default DashboardMasyarakat;