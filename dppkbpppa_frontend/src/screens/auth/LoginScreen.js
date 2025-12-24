import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Animated,
  Easing,
  Image,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import Input from '../../components/Input';
import Button from '../../components/Button';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();

  // Multiple Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [rotateAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));
  const [floatingAnim] = useState(new Animated.Value(0));
  const [glowAnim] = useState(new Animated.Value(0));
  
  // New animations for switch transition
  const [formSlideAnim] = useState(new Animated.Value(0));
  const [formFadeAnim] = useState(new Animated.Value(1));
  const [iconScaleAnim] = useState(new Animated.Value(1));
  const [titleSlideAnim] = useState(new Animated.Value(0));

  const logoImage = require('../../../assets/logo-ppa.jpg');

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
      // Rotate logo
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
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

    if (isAdminLogin) {
      if (!formData.username) newErrors.username = 'Username harus diisi';
    } else {
      if (!formData.email) newErrors.email = 'Email harus diisi';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email tidak valid';
    }

    if (!formData.password) newErrors.password = 'Password harus diisi';
    else if (formData.password.length < 6) newErrors.password = 'Password minimal 6 karakter';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      let response;
      
      if (isAdminLogin) {
        response = await authAPI.loginAdmin({
          username: formData.username,
          password: formData.password,
        });
      } else {
        response = await authAPI.loginMasyarakat({
          email: formData.email,
          password: formData.password,
        });
      }

      const { user, token } = response.data.data;
      
      await login(user, token);
      
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      } else {
        setErrors({ general: 'Terjadi kesalahan. Silakan coba lagi.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const switchLoginMode = () => {
    // Reset animations to initial state
    formSlideAnim.setValue(0);
    formFadeAnim.setValue(1);
    iconScaleAnim.setValue(1);
    titleSlideAnim.setValue(0);

    // Start switch animation sequence
    Animated.parallel([
      // Slide out current form
      Animated.timing(formSlideAnim, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      // Fade out current form
      Animated.timing(formFadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      // Scale down icon
      Animated.timing(iconScaleAnim, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      // Slide title
      Animated.timing(titleSlideAnim, {
        toValue: -20,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      })
    ]).start(() => {
      // Switch mode after animation completes
      setIsAdminLogin(!isAdminLogin);
      setFormData({ email: '', username: '', password: '' });
      setErrors({});

      // Animate back in
      Animated.parallel([
        // Slide in new form
        Animated.timing(formSlideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.5))
        }),
        // Fade in new form
        Animated.timing(formFadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic)
        }),
        // Scale up icon with bounce
        Animated.timing(iconScaleAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.out(Easing.elastic(1))
        }),
        // Slide title back
        Animated.timing(titleSlideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic)
        })
      ]).start();
    });
  };

  const floatingTranslateY = floatingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10]
  });

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1]
  });

  const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

  return (
    <View style={styles.container}>
      {/* Animated Background Gradient */}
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
      <Animated.View 
        style={[
          styles.floatingParticle3,
          {
            transform: [
              { translateY: floatingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -25]
              })}
            ]
          }
        ]}
      />

      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section with Amazing Animations */}
          <Animated.View 
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim }
                ]
              }
            ]}
          >
            <Animated.View 
              style={[
                styles.logoContainerWrapper,
                {
                  transform: [
                    { translateY: floatingTranslateY },
                    { rotate: rotateInterpolate }
                  ]
                }
              ]}
            >
              <LinearGradient
                colors={['#ffffff', '#e0f2fe']}
                style={styles.logoContainer}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="shield-checkmark" size={42} color="#2563eb" />
              </LinearGradient>
              
              {/* Glow Effect */}
              <Animated.View 
                style={[
                  styles.logoGlow,
                  {
                    opacity: glowAnim
                  }
                ]}
              />
            </Animated.View>
            
            <Animated.Text 
              style={[
                styles.title,
                {
                  transform: [{ translateY: floatingTranslateY }]
                }
              ]}
            >
              DPPKBPPPA
            </Animated.Text>
            <Animated.Text 
              style={[
                styles.subtitle,
                {
                  transform: [{ translateY: floatingTranslateY }]
                }
              ]}
            >
              Kota Prabumulih
            </Animated.Text>
            <Animated.Text 
              style={[
                styles.tagline,
                {
                  transform: [{ translateY: floatingTranslateY }]
                }
              ]}
            >
              Sistem Pengaduan dan Penanganan Kasus KDRT
            </Animated.Text>
          </Animated.View>

          {/* Form Section with Floating Animation */}
          <Animated.View 
            style={[
              styles.formSection,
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
              style={styles.formCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Form Header with Icon Animation */}
              <Animated.View 
                style={[
                  styles.formHeader,
                  {
                    transform: [
                      { scale: pulseAnim },
                      { translateX: titleSlideAnim }
                    ]
                  }
                ]}
              >
                <Animated.View
                  style={{
                    transform: [{ scale: iconScaleAnim }]
                  }}
                >
                  <LinearGradient
                    colors={['#2563eb', '#3b82f6']}
                    style={styles.formIcon}
                  >
                    <Ionicons 
                      name={isAdminLogin ? "shield-checkmark" : "person"} 
                      size={24} 
                      color="#fff" 
                    />
                  </LinearGradient>
                </Animated.View>
                <Animated.Text 
                  style={[
                    styles.formTitle,
                    {
                      transform: [{ translateX: titleSlideAnim }]
                    }
                  ]}
                >
                  {isAdminLogin ? 'Login Admin' : 'Login Masyarakat'}
                </Animated.Text>
              </Animated.View>

              <Animated.View 
                style={[
                  styles.form,
                  {
                    opacity: formFadeAnim,
                    transform: [{ translateX: formSlideAnim }]
                  }
                ]}
              >
                {isAdminLogin ? (
                  <Input
                    label="Username"
                    value={formData.username}
                    onChangeText={(text) => setFormData({ ...formData, username: text })}
                    placeholder="Masukkan username admin"
                    error={errors.username}
                    style={styles.input}
                    icon="person-outline"
                  />
                ) : (
                  <Input
                    label="Email"
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="Masukkan email anda"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    error={errors.email}
                    style={styles.input}
                    icon="mail-outline"
                  />
                )}

                <Input
                  label="Password"
                  value={formData.password}
                  onChangeText={(text) => setFormData({ ...formData, password: text })}
                  placeholder="Masukkan password anda"
                  secureTextEntry
                  error={errors.password}
                  style={styles.input}
                  icon="lock-closed-outline"
                />

                {errors.general && (
                  <Animated.View 
                    style={[
                      styles.errorContainer,
                      {
                        transform: [{ scale: pulseAnim }]
                      }
                    ]}
                  >
                    <Ionicons name="warning" size={18} color="#ef4444" />
                    <Text style={styles.generalError}>{errors.general}</Text>
                  </Animated.View>
                )}

                <Animated.View
                  style={{
                    transform: [{ scale: pulseAnim }]
                  }}
                >
                  <Button
                    title={loading ? "Memproses..." : (isAdminLogin ? "Login Admin" : "Login")}
                    onPress={handleLogin}
                    loading={loading}
                    style={styles.loginButton}
                    gradient={['#2563eb', '#3b82f6']}
                  />
                </Animated.View>

                {!isAdminLogin && (
                  <TouchableOpacity 
                    onPress={() => navigation.navigate('Register')}
                    style={styles.registerLink}
                  >
                    <Text style={styles.registerText}>
                      Belum punya akun? <Text style={styles.registerTextBold}>Daftar Sekarang</Text>
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color="#2563eb" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity 
                  onPress={switchLoginMode} 
                  style={styles.switchButton}
                >
                  <LinearGradient
                    colors={['#f8fafc', '#e2e8f0']}
                    style={styles.switchGradient}
                  >
                    <Ionicons 
                      name={isAdminLogin ? "people" : "shield-checkmark"} 
                      size={16} 
                      color="#475569" 
                    />
                    <Text style={styles.switchText}>
                      {isAdminLogin 
                        ? 'Login sebagai Masyarakat' 
                        : 'Login sebagai Admin'
                      }
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </LinearGradient>

            {/* Form Card Shadow/Glow */}
            <Animated.View 
              style={[
                styles.formCardGlow,
                {
                  opacity: glowAnim
                }
              ]}
            />
          </Animated.View>

          {/* Footer with Fade Animation */}
          <Animated.View 
            style={[
              styles.footer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: floatingTranslateY }]
              }
            ]}
          >
            <Text style={styles.footerText}>
              Dinas Pengendalian Penduduk, Keluarga Berencana,{'\n'}
              Pemberdayaan Perempuan dan Perlindungan Anak{'\n'}
              Kota Prabumulih
            </Text>
            <Text style={styles.footerCopyright}>
              © 2025 All rights reserved
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Animated Background Elements */}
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
      <Animated.View 
        style={[
          styles.backgroundElement3,
          {
            transform: [
              { translateY: floatingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -25]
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
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 80,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainerWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
    zIndex: 2,
  },
  logoGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 40,
    backgroundColor: '#4169E1',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 20,
    zIndex: 1,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#d0d0d0',
    marginBottom: 6,
    textShadowColor: 'rgba(37, 99, 235, 0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 20,
    color: '#d0d0d0',
    fontWeight: '700',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 15,
    color: '#d0d0d0',
    textAlign: 'center',
    fontWeight: '500',
  },
  formSection: {
    marginBottom: 30,
    position: 'relative',
  },
  formCard: {
    borderRadius: 25,
    padding: 28,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    zIndex: 2,
    position: 'relative',
  },
  formCardGlow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderRadius: 25,
    backgroundColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
    elevation: 25,
    zIndex: 1,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#f1f5f9',
  },
  formIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  form: {
    width: '100%',
  },
  input: {
    marginBottom: 20,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  generalError: {
    color: '#dc2626',
    fontSize: 14,
    marginLeft: 10,
    flex: 1,
    fontWeight: '600',
  },
  loginButton: {
    marginTop: 10,
    marginBottom: 20,
  },
  registerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  registerText: {
    color: '#475569',
    fontSize: 15,
    marginRight: 8,
    fontWeight: '500',
  },
  registerTextBold: {
    fontWeight: 'bold',
    color: '#2563eb',
  },
  switchButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  switchGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
  },
  switchText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 25,
  },
  footerText: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 10,
    fontWeight: '500',
  },
  footerCopyright: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    fontWeight: '500',
  },
  // Floating Particles
  floatingParticle1: {
    position: 'absolute',
    top: '15%',
    right: '10%',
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
    top: '25%',
    left: '8%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  floatingParticle3: {
    position: 'absolute',
    bottom: '30%',
    right: '15%',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 12,
  },
  // Background Elements
  backgroundElement1: {
    position: 'absolute',
    top: '20%',
    left: '5%',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(37, 99, 235, 0.08)',
  },
  backgroundElement2: {
    position: 'absolute',
    bottom: '15%',
    right: '8%',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(139, 92, 246, 0.06)',
  },
  backgroundElement3: {
    position: 'absolute',
    top: '60%',
    left: '15%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(14, 165, 233, 0.05)',
  },
});

export default LoginScreen;