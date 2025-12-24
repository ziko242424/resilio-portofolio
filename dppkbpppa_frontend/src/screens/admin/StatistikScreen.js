import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Dimensions,
  RefreshControl,
  Animated,
  Easing,
  TouchableOpacity
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart, LineChart } from 'react-native-chart-kit';
import { adminAPI } from '../../services/api';
import { STATUS_LABELS, PENANGANAN_LABELS } from '../../utils/constants';
import LoadingScreen from '../../components/Loading';

const { width: screenWidth } = Dimensions.get('window');

const StatistikScreen = () => {
  const [stats, setStats] = useState(null);
  const [pengaduan, setPengaduan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('status');
  const [activeChart, setActiveChart] = useState('pie');

  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  const loadData = async () => {
    try {
      const [statsResponse, pengaduanResponse] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllPengaduan()
      ]);

      setStats(statsResponse.data.data);
      setPengaduan(pengaduanResponse.data.data);
    } catch (error) {
      console.error('Load stats error:', error);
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
    loadData();
  };

  const getStatusChartData = () => {
    if (!stats) return [];

    return [
      {
        name: 'Kasus Baru',
        population: stats.kasus_baru,
        color: '#f59e0b',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Verifikasi',
        population: stats.diverifikasi,
        color: '#2563eb',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Diproses',
        population: stats.diproses,
        color: '#7c3aed',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Selesai',
        population: stats.selesai,
        color: '#10b981',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
    ].filter(item => item.population > 0);
  };

  const getPenangananChartData = () => {
    const penangananStats = {
      bimbingan_psikolog: 0,
      bimbingan_hukum: 0,
      medis: 0,
      lainnya: 0,
      belum_ditangani: 0
    };

    pengaduan.forEach(item => {
      if (item.jenis_penanganan) {
        penangananStats[item.jenis_penanganan]++;
      } else if (item.status === 'sedang_tindak_lanjut') {
        penangananStats.belum_ditangani++;
      }
    });

    return [
      {
        name: 'Bimbingan Psikolog',
        population: penangananStats.bimbingan_psikolog,
        color: '#ec4899',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Bimbingan Hukum',
        population: penangananStats.bimbingan_hukum,
        color: '#06b6d4',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Medis',
        population: penangananStats.medis,
        color: '#f59e0b',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Lainnya',
        population: penangananStats.lainnya,
        color: '#84cc16',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
      {
        name: 'Belum Ditangani',
        population: penangananStats.belum_ditangani,
        color: '#6b7280',
        legendFontColor: '#6b7280',
        legendFontSize: 12,
      },
    ].filter(item => item.population > 0);
  };

  // Fungsi untuk mendapatkan label yang disingkat dengan smart truncate
  const getShortLabel = (fullLabel, maxLength = 10) => {
    if (fullLabel.length <= maxLength) return fullLabel;
    
    // Untuk label yang panjang, ambil kata pertama dan singkatan kata berikutnya
    const words = fullLabel.split(' ');
    if (words.length === 1) {
      return fullLabel.substring(0, maxLength - 1) + '..';
    }
    
    // Untuk multi-word, ambil inisial kata berikutnya
    let result = words[0];
    for (let i = 1; i < words.length; i++) {
      if (result.length + 2 <= maxLength) {
        result += ' ' + words[i].charAt(0) + '.';
      } else {
        break;
      }
    }
    
    return result;
  };

  // Data untuk Bar Chart - DIPERBAIKI
  const getBarChartData = () => {
    const chartData = activeFilter === 'status' ? getStatusChartData() : getPenangananChartData();
    
    return {
      labels: chartData.map(item => getShortLabel(item.name, 12)),
      datasets: [
        {
          data: chartData.map(item => item.population),
        },
      ],
    };
  };

  // Data untuk Line Chart - DIPERBAIKI
  const getLineChartData = () => {
    const chartData = activeFilter === 'status' ? getStatusChartData() : getPenangananChartData();
    
    return {
      labels: chartData.map(item => getShortLabel(item.name, 8)),
      datasets: [
        {
          data: chartData.map(item => item.population),
          color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
          strokeWidth: 3,
        },
      ],
      legend: [activeFilter === 'status' ? 'Trend Status Pengaduan' : 'Trend Jenis Penanganan'],
    };
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(30, 41, 59, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#2563eb',
    },
    fillShadowGradient: '#2563eb',
    fillShadowGradientOpacity: 0.1,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    barRadius: 4,
  };

  // Konfigurasi khusus untuk Bar Chart - DIPERBAIKI
  const barChartConfig = {
    ...chartConfig,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    barPercentage: 0.5,
    formatYLabel: (value) => Math.round(value).toString(),
    propsForLabels: {
      fontSize: 11,
      rotation: 0, // Tidak perlu rotasi karena label sudah disingkat
    },
  };

  // Konfigurasi khusus untuk Line Chart - DIPERBAIKI
  const lineChartConfig = {
    ...chartConfig,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    strokeWidth: 3,
    propsForBackgroundLines: {
      strokeWidth: 1,
      stroke: '#e2e8f0',
      strokeDasharray: '0',
    },
    propsForLabels: {
      fontSize: 10,
    },
  };

  const StatCard = ({ title, value, icon, gradient, subtitle }) => (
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
            {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
          </View>
        </View>
        <View style={styles.statDecoration} />
      </LinearGradient>
    </Animated.View>
  );

  const FilterButton = ({ title, isActive, onPress }) => (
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
          {title}
        </Text>
        {isActive && (
          <View style={styles.filterDot}>
            <Ionicons name="checkmark" size={12} color="#fff" />
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );

  const ChartTypeButton = ({ title, icon, isActive, onPress }) => (
    <TouchableOpacity
      style={styles.chartTypeButton}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={isActive ? ['#2563eb', '#3b82f6'] : ['#ffffff', '#f8fafc']}
        style={[
          styles.chartTypeGradient,
          isActive && styles.chartTypeGradientActive
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons 
          name={icon} 
          size={18} 
          color={isActive ? '#fff' : '#64748b'} 
        />
        <Text style={[
          styles.chartTypeText,
          isActive && styles.chartTypeTextActive
        ]}>
          {title}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const DetailItem = ({ label, value, color }) => (
    <View style={styles.detailItem}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );

  if (loading) {
    return <LoadingScreen message="Memuat statistik..." />;
  }

  const chartData = activeFilter === 'status' ? getStatusChartData() : getPenangananChartData();
  const hasChartData = chartData.length > 0;

  const renderChart = () => {
    if (!hasChartData) {
      return (
        <View style={styles.emptyChart}>
          <Ionicons name="stats-chart" size={64} color="#94a3b8" />
          <Text style={styles.emptyChartTitle}>Tidak Ada Data</Text>
          <Text style={styles.emptyChartText}>
            Tidak ada data yang tersedia untuk visualisasi
          </Text>
        </View>
      );
    }

    switch (activeChart) {
      case 'pie':
        return (
          <View style={styles.chartWithLegend}>
            <View style={styles.chartWrapper}>
              <PieChart
                data={chartData}
                width={screenWidth - 90}
                height={200}
                chartConfig={chartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="0"
                absolute
                hasLegend={false}
              />
            </View>
            <View style={styles.legendContainer}>
              <Text style={styles.legendTitle}>Keterangan:</Text>
              {chartData.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <View style={styles.legendTextContainer}>
                    <Text style={styles.legendLabel} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.legendValue}>{item.population} kasus</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        );

      case 'bar':
        const barData = getBarChartData();
        return (
          <View style={styles.barChartContainer}>
            <BarChart
              data={barData}
              width={screenWidth - 40} // Lebar ditambah agar label tidak terpotong
              height={260} // Tinggi ditambah untuk memberi ruang lebih pada label
              chartConfig={barChartConfig}
              verticalLabelRotation={0} // Tidak perlu rotasi
              fromZero={true}
              showBarTops={true}
              style={styles.barChart}
              withInnerLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              segments={4}
              yAxisLabel=""
              yAxisSuffix=""
            />
            {/* Legend untuk Bar Chart */}
            {/* <View style={styles.barChartLegend}>
              <Text style={styles.legendTitle}>Keterangan:</Text>
              <View style={styles.barLegendGrid}>
                {chartData.map((item, index) => (
                  <View key={index} style={styles.barLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.barLegendLabel} numberOfLines={2}>
                      {item.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View> */}
          </View>
        );

      case 'line':
        const lineData = getLineChartData();
        return (
          <View style={styles.lineChartContainer}>
            <LineChart
              data={lineData}
              width={screenWidth - 40} // Lebar ditambah
              height={260} // Tinggi ditambah
              chartConfig={lineChartConfig}
              bezier
              style={styles.lineChart}
              withDots={true}
              withInnerLines={true}
              withVerticalLines={true}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              segments={4}
              yAxisLabel=""
              yAxisSuffix=""
            />
            {/* Legend untuk Line Chart */}
            {/* <View style={styles.lineChartLegend}>
              <Text style={styles.legendTitle}>Keterangan:</Text>
              <View style={styles.lineLegendGrid}>
                {chartData.map((item, index) => (
                  <View key={index} style={styles.lineLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.lineLegendLabel} numberOfLines={2}>
                      {item.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View> */}
          </View>
        );

      default:
        return null;
    }
  };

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
            <Text style={styles.title}>Statistik Pengaduan</Text>
            <Text style={styles.subtitle}>
              Data analisis pengaduan masyarakat
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="stats-chart" size={28} color="#fff" />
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
        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Pengaduan"
              value={stats?.total_pengaduan || 0}
              icon="document-text"
              gradient={['#2563eb', '#3b82f6', '#60a5fa']}
            />
            <StatCard
              title="Dalam Proses"
              value={stats?.diproses || 0}
              icon="sync"
              gradient={['#7c3aed', '#8b5cf6', '#a78bfa']}
              subtitle={`${Math.round(((stats?.diproses || 0) / (stats?.total_pengaduan || 1)) * 100)}%`}
            />
            <StatCard
              title="Selesai"
              value={stats?.selesai || 0}
              icon="checkmark-circle"
              gradient={['#059669', '#10b981', '#34d399']}
              subtitle={`${Math.round(((stats?.selesai || 0) / (stats?.total_pengaduan || 1)) * 100)}%`}
            />
            <StatCard
              title="Tertunda"
              value={(stats?.kasus_baru || 0) + (stats?.diverifikasi || 0)}
              icon="time"
              gradient={['#dc2626', '#ef4444', '#f87171']}
              subtitle={`${Math.round((((stats?.kasus_baru || 0) + (stats?.diverifikasi || 0)) / (stats?.total_pengaduan || 1)) * 100)}%`}
            />
          </View>
        </View>

        {/* Chart Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 Visualisasi Data</Text>
          
          {/* Filter Buttons */}
          <View style={styles.filterContainer}>
            <FilterButton
              title="Berdasarkan Status"
              isActive={activeFilter === 'status'}
              onPress={() => setActiveFilter('status')}
            />
            <FilterButton
              title="Berdasarkan Penanganan"
              isActive={activeFilter === 'penanganan'}
              onPress={() => setActiveFilter('penanganan')}
            />
          </View>

          {/* Chart Type Selector */}
          <View style={styles.chartTypeContainer}>
            <ChartTypeButton
              title="Diagram Lingkaran"
              icon="pie-chart"
              isActive={activeChart === 'pie'}
              onPress={() => setActiveChart('pie')}
            />
            <ChartTypeButton
              title="Diagram Batang"
              icon="bar-chart"
              isActive={activeChart === 'bar'}
              onPress={() => setActiveChart('bar')}
            />
            <ChartTypeButton
              title="Diagram Garis"
              icon="trending-up"
              isActive={activeChart === 'line'}
              onPress={() => setActiveChart('line')}
            />
          </View>

          {/* Chart Display */}
          <View style={styles.chartContainer}>
            {renderChart()}
          </View>
        </View>

        {/* Detailed Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔍 Detail Statistik</Text>
          
          {/* Status Breakdown */}
          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>Berdasarkan Status</Text>
            <View style={styles.detailList}>
              <DetailItem
                label="Kasus Baru"
                value={stats?.kasus_baru || 0}
                color="#f59e0b"
              />
              <DetailItem
                label="Verifikasi"
                value={stats?.diverifikasi || 0}
                color="#2563eb"
              />
              <DetailItem
                label="Sedang Diproses"
                value={stats?.diproses || 0}
                color="#7c3aed"
              />
              <DetailItem
                label="Selesai"
                value={stats?.selesai || 0}
                color="#10b981"
              />
            </View>
          </View>

          {/* Penanganan Breakdown */}
          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>Berdasarkan Penanganan</Text>
            <View style={styles.detailList}>
              <DetailItem
                label="Bimbingan Psikolog"
                value={pengaduan.filter(item => item.jenis_penanganan === 'bimbingan_psikolog').length}
                color="#ec4899"
              />
              <DetailItem
                label="Bimbingan Hukum"
                value={pengaduan.filter(item => item.jenis_penanganan === 'bimbingan_hukum').length}
                color="#06b6d4"
              />
              <DetailItem
                label="Medis"
                value={pengaduan.filter(item => item.jenis_penanganan === 'medis').length}
                color="#f59e0b"
              />
              <DetailItem
                label="Lainnya"
                value={pengaduan.filter(item => item.jenis_penanganan === 'lainnya').length}
                color="#84cc16"
              />
              <DetailItem
                label="Belum Ditangani"
                value={pengaduan.filter(item => item.status === 'sedang_tindak_lanjut' && !item.jenis_penanganan).length}
                color="#6b7280"
              />
            </View>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.section}>
          <LinearGradient
            colors={['#ffffff', '#f8fafc']}
            style={styles.summaryCard}
          >
            <Ionicons name="analytics" size={36} color="#2563eb" />
            <Text style={styles.summaryTitle}>📋 Ringkasan</Text>
            <Text style={styles.summaryText}>
              Total <Text style={styles.highlight}>{stats?.total_pengaduan || 0}</Text> pengaduan telah diterima.{'\n'}
              <Text style={styles.highlight}>{stats?.selesai || 0}</Text> kasus telah selesai ditangani ({Math.round(((stats?.selesai || 0) / (stats?.total_pengaduan || 1)) * 100)}%).
            </Text>
            <Text style={styles.summaryText}>
              <Text style={styles.highlight}>{stats?.diproses || 0}</Text> kasus sedang dalam proses penanganan aktif.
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
    backgroundColor: '#f8fafc',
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
  section: {
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 14,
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
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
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
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  statSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginTop: 2,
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
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  filterButton: {
    marginRight: 12,
  },
  filterGradient: {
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
  chartTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  chartTypeButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  chartTypeGradient: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  chartTypeGradientActive: {
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  chartTypeText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  chartTypeTextActive: {
    color: '#ffffff',
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 20,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  chartWithLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chartWrapper: {
    flex: 0.55,
  },
  barChartContainer: {
    alignItems: 'center',
  },
  barChart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  barChartLegend: {
    marginTop: 15,
    width: '100%',
  },
  barLegendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  barLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 8,
    padding: 6,
  },
  barLegendLabel: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
    flex: 1,
    marginLeft: 6,
  },
  lineChartContainer: {
    alignItems: 'center',
  },
  lineChart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  lineChartLegend: {
    marginTop: 15,
    width: '100%',
  },
  lineLegendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  lineLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 8,
    padding: 6,
  },
  lineLegendLabel: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
    flex: 1,
    marginLeft: 6,
  },
  emptyChart: {
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyChartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyChartText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  legendContainer: {
    flex: 0.4,
    marginLeft: -50,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'left',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    width: 160
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  legendTextContainer: {
    flex: 1,
  },
  legendLabel: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
    marginBottom: 2,
  },
  legendValue: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  detailSection: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  detailLabel: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  summaryCard: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 12,
    marginBottom: 16,
  },
  summaryText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  highlight: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  footer: {
    height: 30,
  },
});

export default StatistikScreen;