import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import Input from '../../components/Input';
import Button from '../../components/Button';

const { width, height } = Dimensions.get('window');

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    no_hp: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Multiple Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [floatingAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));
  const [glowAnim] = useState(new Animated.Value(0));

  const { login } = useAuth();

  useEffect(() => {
    // Complex animation sequence
    Animated.parallel([
      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      // Slide up
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.5))
      }),
      // Scale up
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
        easing: Easing.out(Easing.elastic(1))
      }),
      // Floating animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatingAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.sin)
          }),
          Animated.timing(floatingAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.sin)
          })
        ])
      ),
      // Glow animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 1500,
            useNativeDriver: true,
          })
        ])
      )
    ]).start();

    // Pulse animation for CTA elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nama) newErrors.nama = 'Nama harus diisi';
    if (!formData.email) newErrors.email = 'Email harus diisi';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email tidak valid';
    
    if (!formData.no_hp) newErrors.no_hp = 'Nomor HP harus diisi';
    else if (!/^\d+$/.test(formData.no_hp)) newErrors.no_hp = 'Nomor HP harus angka';
    
    if (!formData.password) newErrors.password = 'Password harus diisi';
    else if (formData.password.length < 6) newErrors.password = 'Password minimal 6 karakter';
    
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Konfirmasi password harus diisi';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Password tidak sama';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      const response = await authAPI.registerMasyarakat({
        nama: formData.nama,
        email: formData.email,
        no_hp: formData.no_hp,
        password: formData.password,
      });

      // Auto login setelah register
      const { user, token } = response.data.data;
      await login(user, token);

    } catch (error) {
      console.error('Register error:', error);
      
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      } else {
        setErrors({ general: 'Terjadi kesalahan. Silakan coba lagi.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const floatingTranslateY = floatingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10]
  });

  const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={['#1e40af', '#2563eb', '#3b82f6']}
        style={styles.background}
      />

      {/* Floating Particles */}
      <Animated.View 
        style={[
          styles.floatingParticle1,
          {
            transform: [
              { translateY: floatingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -20]
              })}
            ]
          }
        ]}
      />
      <Animated.View 
        style={[
          styles.floatingParticle2,
          {
            transform: [
              { translateY: floatingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -15]
              })}
            ]
          }
        ]}
      />

      {/* Header dengan Gradient */}
      <LinearGradient
        colors={['#1e40af', '#2563eb', '#3b82f6']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Animated.Text 
              style={[
                styles.title,
                {
                  transform: [{ translateY: floatingTranslateY }]
                }
              ]}
            >
              Daftar Akun Baru
            </Animated.Text>
            <Animated.Text 
              style={[
                styles.subtitle,
                {
                  transform: [{ translateY: floatingTranslateY }]
                }
              ]}
            >
              Masyarakat Kota Prabumulih
            </Animated.Text>
          </View>
          <Animated.View 
            style={[
              styles.headerIcon,
              {
                transform: [
                  { translateY: floatingTranslateY },
                  { rotate: floatingAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '10deg']
                  })}
                ]
              }
            ]}
          >
            <Ionicons name="person-add" size={28} color="#fff" />
          </Animated.View>
        </View>
        
        {/* Decorative Elements */}
        <View style={styles.headerDecoration1} />
        <View style={styles.headerDecoration2} />
      </LinearGradient>

      <KeyboardAvoidingView 
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Animated.View 
              style={[
                styles.welcomeCard,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim },
                    { translateY: floatingTranslateY }
                  ]
                }
              ]}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.98)']}
                style={styles.welcomeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <LinearGradient
                  colors={['#2563eb', '#3b82f6']}
                  style={styles.welcomeIcon}
                >
                  <Ionicons name="shield-checkmark" size={32} color="#fff" />
                </LinearGradient>
                <Text style={styles.welcomeTitle}>Bergabung Dengan Kami</Text>
                <Text style={styles.welcomeText}>
                  Daftarkan akun Anda untuk mengajukan pengaduan dan mendapatkan perlindungan dari DPPKBPPPA Kota Prabumulih
                </Text>
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            <Animated.Text 
              style={[
                styles.formTitle,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              📝 Informasi Akun
            </Animated.Text>
            
            {/* Nama Input */}
            <Animated.View 
              style={[
                styles.inputContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Input
                label="Nama Lengkap *"
                value={formData.nama}
                onChangeText={(text) => setFormData({ ...formData, nama: text })}
                placeholder="Masukkan nama lengkap Anda"
                error={errors.nama}
                autoCapitalize="words"
                icon="person-outline"
                style={styles.input}
              />
            </Animated.View>

            {/* Email Input */}
            <Animated.View 
              style={[
                styles.inputContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Input
                label="Email *"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                placeholder="contoh@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                icon="mail-outline"
                style={styles.input}
              />
            </Animated.View>

            {/* No HP Input */}
            <Animated.View 
              style={[
                styles.inputContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Input
                label="Nomor HP *"
                value={formData.no_hp}
                onChangeText={(text) => setFormData({ ...formData, no_hp: text })}
                placeholder="08xxxxxxxxxx"
                keyboardType="phone-pad"
                error={errors.no_hp}
                icon="call-outline"
                style={styles.input}
              />
            </Animated.View>

            {/* Password Input */}
            <Animated.View 
              style={[
                styles.inputContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Input
                label="Password *"
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                placeholder="Minimal 6 karakter"
                secureTextEntry
                error={errors.password}
                icon="lock-closed-outline"
                style={styles.input}
              />
            </Animated.View>

            {/* Confirm Password Input */}
            <Animated.View 
              style={[
                styles.inputContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Input
                label="Konfirmasi Password *"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                placeholder="Ulangi password Anda"
                secureTextEntry
                error={errors.confirmPassword}
                icon="lock-closed-outline"
                style={styles.input}
              />
            </Animated.View>

            {/* Error Message */}
            {errors.general && (
              <Animated.View 
                style={[
                  styles.errorCard,
                  {
                    opacity: fadeAnim,
                    transform: [
                      { translateY: slideAnim },
                      { scale: pulseAnim }
                    ]
                  }
                ]}
              >
                <Ionicons name="warning" size={20} color="#ef4444" />
                <Text style={styles.generalError}>{errors.general}</Text>
              </Animated.View>
            )}

            {/* Terms & Conditions */}
            <Animated.View 
              style={[
                styles.termsSection,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Text style={styles.termsText}>
                Dengan mendaftar, Anda menyetujui{' '}
                <Text style={styles.termsLink}>Syarat & Ketentuan</Text> dan{' '}
                <Text style={styles.termsLink}>Kebijakan Privasi</Text> kami
              </Text>
            </Animated.View>

            {/* Action Buttons */}
            <View style={styles.actionsSection}>
              <Animated.View
                style={{
                  transform: [{ scale: pulseAnim }]
                }}
              >
                <Button
                  title={loading ? "Mendaftarkan..." : "Daftar Sekarang"}
                  onPress={handleRegister}
                  loading={loading}
                  style={[
                    styles.registerButton,
                    { 
                      backgroundColor: '#4e4e4e', // Warna solid
                      // atau gunakan LinearGradient wrapper
                    }
                  ]}
                />
              </Animated.View>

              <Animated.View 
                style={[
                  styles.loginSection,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                  }
                ]}
              >
                <Text style={styles.loginText}>Sudah punya akun? </Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <Text style={styles.loginLink}>Login di sini</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>

          {/* Footer Space */}
          <View style={styles.footer} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Background Elements */}
      <Animated.View 
        style={[
          styles.backgroundElement1,
          {
            transform: [
              { translateY: floatingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -30]
              })}
            ]
          }
        ]}
      />
      <Animated.View 
        style={[
          styles.backgroundElement2,
          {
            transform: [
              { translateY: floatingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -20]
              })}
            ]
          }
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 16,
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
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  welcomeSection: {
    marginBottom: 25,
  },
  welcomeCard: {
    borderRadius: 20,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 15,
  },
  welcomeGradient: {
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  welcomeIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
  formSection: {
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    // Input styling will be handled by the Input component
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    marginBottom: 16,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  generalError: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
    flex: 1,
  },
  termsSection: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  termsText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '500',
  },
  termsLink: {
    color: '#2563eb',
    fontWeight: '600',
  },
  actionsSection: {
    marginBottom: 20,
  },
  registerButton: {
    marginBottom: 16,
  },
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  loginText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  loginLink: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: 'bold',
  },
  footer: {
    height: 30,
  },
  // Floating Particles
  floatingParticle1: {
    position: 'absolute',
    top: '20%',
    right: '12%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  floatingParticle2: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  // Background Elements
  backgroundElement1: {
    position: 'absolute',
    top: '25%',
    left: '8%',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(37, 99, 235, 0.08)',
  },
  backgroundElement2: {
    position: 'absolute',
    bottom: '20%',
    right: '10%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(139, 92, 246, 0.06)',
  },
});

export default RegisterScreen;