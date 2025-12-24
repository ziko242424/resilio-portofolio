import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../components/Button';

const InfoScreen = () => {
  const contactInfo = {
    alamat: 'Kantor Pemerintah Kota Prabumulih Lt.5 Jl. Raya Prabumulih-Palembang Km.12 Kec.Cambai Prabumulih',
    telepon: '(0713) 123456',
    email: 'dppkbpppa@prabumulih.go.id',
    website: 'www.prabumulih.go.id'
  };

  const emergencyContacts = [
    {
      name: 'Polres Prabumulih',
      number: '110',
      icon: 'call',
      gradient: ['#dc2626', '#ef4444'] // Tetap merah
    },
    {
      name: 'RSUD Prabumulih',
      number: '(0713) 123457', 
      icon: 'medical',
      gradient: ['#059669', '#10b981'] // Tetap hijau
    },
    {
      name: 'DPPKBPPPA Hotline',
      number: '081234567890',
      icon: 'heart',
      gradient: ['#7c3aed', '#8b5cf6'] // Tetap ungu
    }
  ];

  const services = [
    {
      title: 'Perlindungan Perempuan',
      description: 'Penanganan kasus kekerasan terhadap perempuan',
      icon: 'shield-checkmark',
      gradient: ['#2563eb', '#3b82f6'] // Tetap biru
    },
    {
      title: 'Perlindungan Anak',
      description: 'Perlindungan dan pemenuhan hak anak',
      icon: 'heart',
      gradient: ['#dc2626', '#ef4444'] // Tetap merah
    },
    {
      title: 'Keluarga Berencana',
      description: 'Layanan KB dan kesehatan reproduksi',
      icon: 'people',
      gradient: ['#7c3aed', '#8b5cf6'] // Tetap ungu
    },
    {
      title: 'Pemberdayaan',
      description: 'Pemberdayaan perempuan dan keluarga',
      icon: 'school',
      gradient: ['#059669', '#10b981'] // Tetap hijau
    }
  ];

  const operatingHours = [
    {
      day: 'Senin - Kamis',
      time: '08:00 - 16:00 WIB',
      icon: 'time'
    },
    {
      day: 'Jumat',
      time: '08:00 - 11:00 WIB', 
      icon: 'time'
    },
    {
      day: 'Sabtu - Minggu',
      time: 'Libur',
      icon: 'time-outline'
    }
  ];

  const openPhone = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  const openEmail = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  const openWebsite = (website) => {
    Linking.openURL(`https://${website}`);
  };

  const ContactItem = ({ icon, text, color, onPress }) => (
    <TouchableOpacity 
      style={styles.contactItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={['#ffffff', '#f8fafc']}
        style={styles.contactGradient}
      >
        <View style={styles.contactContent}>
          <View style={[styles.contactIcon, { backgroundColor: color }]}>
            <Ionicons name={icon} size={18} color="#fff" />
          </View>
          <Text style={styles.contactText}>{text}</Text>
          <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const EmergencyCard = ({ contact, index }) => (
    <View style={styles.emergencyCard}>
      <LinearGradient
        colors={contact.gradient}
        style={styles.emergencyGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.emergencyContent}>
          <View style={styles.emergencyInfo}>
            <View style={styles.emergencyIcon}>
              <Ionicons name={contact.icon} size={24} color="#fff" />
            </View>
            <View style={styles.emergencyText}>
              <Text style={styles.emergencyName}>{contact.name}</Text>
              <Text style={styles.emergencyNumber}>{contact.number}</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.emergencyButton}
            onPress={() => openPhone(contact.number)}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
              style={styles.emergencyButtonGradient}
            >
              <Ionicons name="call" size={16} color="#fff" />
              <Text style={styles.emergencyButtonText}>Hubungi</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );

  const ServiceCard = ({ service, index }) => (
    <View style={styles.serviceCard}>
      <LinearGradient
        colors={service.gradient}
        style={styles.serviceGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.serviceIcon}>
          <Ionicons name={service.icon} size={28} color="#fff" />
        </View>
        <Text style={styles.serviceTitle}>{service.title}</Text>
        <Text style={styles.serviceDesc}>{service.description}</Text>
      </LinearGradient>
    </View>
  );

  const HourItem = ({ hour, isLast }) => (
    <View style={[styles.hourItem, isLast && styles.hourItemLast]}>
      <View style={styles.hourLeft}>
        <Ionicons name={hour.icon} size={16} color="#64748b" />
        <Text style={styles.day}>{hour.day}</Text>
      </View>
      <Text style={styles.time}>{hour.time}</Text>
    </View>
  );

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
          <View style={styles.headerIcon}>
            <Ionicons name="business" size={32} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>UPTD PPPA Kota Prabumulih</Text>
            <Text style={styles.subtitle}>
              Dinas Pengendalian Penduduk, Keluarga Berencana, Pemberdayaan Perempuan dan Perlindungan Anak
            </Text>
            <Text style={styles.city}>Kota Prabumulih</Text>
          </View>
        </View>
        
        {/* Decorative Elements */}
        <View style={styles.headerDecoration1} />
        <View style={styles.headerDecoration2} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📞 Kontak Kami</Text>
          <View style={styles.contactGrid}>
            <ContactItem
              icon="location"
              text={contactInfo.alamat}
              color="#2563eb"
              onPress={() => {}}
            />
            <ContactItem
              icon="call"
              text={contactInfo.telepon}
              color="#dc2626"
              onPress={() => openPhone(contactInfo.telepon)}
            />
            <ContactItem
              icon="mail"
              text={contactInfo.email}
              color="#059669"
              onPress={() => openEmail(contactInfo.email)}
            />
            <ContactItem
              icon="globe"
              text={contactInfo.website}
              color="#7c3aed"
              onPress={() => openWebsite(contactInfo.website)}
            />
          </View>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚨 Kontak Darurat</Text>
          <Text style={styles.sectionSubtitle}>
            Hubungi dalam keadaan darurat atau membutuhkan bantuan segera
          </Text>
          
          {emergencyContacts.map((contact, index) => (
            <EmergencyCard key={index} contact={contact} index={index} />
          ))}
        </View>

        {/* Services Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛠️ Layanan Kami</Text>
          <View style={styles.serviceGrid}>
            {services.map((service, index) => (
              <ServiceCard key={index} service={service} index={index} />
            ))}
          </View>
        </View>

        {/* Operating Hours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🕒 Jam Operasional</Text>
          <LinearGradient
            colors={['#ffffff', '#f8fafc']}
            style={styles.hoursCard}
          >
            {operatingHours.map((hour, index) => (
              <HourItem 
                key={index} 
                hour={hour} 
                isLast={index === operatingHours.length - 1}
              />
            ))}
          </LinearGradient>
        </View>

        {/* Mission Statement */}
        <View style={styles.section}>
          <LinearGradient
            colors={['#2563eb', '#3b82f6']}
            style={styles.missionCard}
          >
            <Ionicons name="ribbon" size={32} color="#fff" />
            <Text style={styles.missionTitle}>Visi & Misi</Text>
            <Text style={styles.missionText}>
              Mewujudkan kesetaraan gender, perlindungan anak, dan keluarga berkualitas melalui pelayanan terpadu yang profesional dan berkelanjutan.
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
    backgroundColor: '#F0FFFF', // Soft cream background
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
    alignItems: 'center',
    zIndex: 2,
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 13,
    color: '#dbeafe',
    lineHeight: 18,
    marginBottom: 4,
  },
  city: {
    fontSize: 16,
    fontWeight: '600',
    color: '#bfdbfe',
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
    paddingTop: 35
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b', // Biru gelap untuk kontras
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
    lineHeight: 20,
  },
  contactGrid: {
    // No additional styles needed
  },
  contactItem: {
    marginBottom: 10,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  contactGradient: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  contactContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactText: {
    flex: 1,
    fontSize: 14,
    color: '#374151', // Abu-abu gelap untuk kontras
    fontWeight: '500',
  },
  emergencyCard: {
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  emergencyGradient: {
    padding: 20,
    borderRadius: 16,
  },
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emergencyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emergencyIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emergencyText: {
    flex: 1,
  },
  emergencyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  emergencyNumber: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  emergencyButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  emergencyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  emergencyButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
  },
  serviceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  serviceGradient: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'space-between',
  },
  serviceIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 6,
    lineHeight: 16,
  },
  serviceDesc: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 14,
  },
  hoursCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  hourItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  hourItemLast: {
    borderBottomWidth: 0,
  },
  hourLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  day: {
    fontSize: 14,
    color: '#374151', // Abu-abu gelap untuk kontras
    fontWeight: '500',
    marginLeft: 10,
  },
  time: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  missionCard: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 12,
    marginBottom: 8,
  },
  missionText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    height: 30,
  },
});

export default InfoScreen;