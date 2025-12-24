import { API_BASE_URL } from '../utils/constants';

export const debugService = {
  getPengaduanStructure: async (pengaduanId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/debug/pengaduan/${pengaduanId}`);
      const data = await response.json();
      
      if (data.success) {
        console.log('📊 STRUKTUR DATA PENGADUAN:');
        console.log('Kolom yang ada:', data.data.columns);
        console.log('Data pengaduan:', data.data.pengaduan);
        console.log('Data masyarakat:', data.data.masyarakat);
        console.log('Data trackings:', data.data.trackings);
        
        // Cari field yang mengandung "pelaku"
        const pelakuFields = data.data.columns.filter(col => 
          col.toLowerCase().includes('pelaku') || 
          col.toLowerCase().includes('pelaku')
        );
        
        console.log('🔍 FIELD YANG MENGANDUNG "PELAKU":', pelakuFields);
        
        // Tampilkan nilai field pelaku
        pelakuFields.forEach(field => {
          console.log(`   ${field}:`, data.data.pengaduan[field]);
        });
        
        return data.data;
      }
      
      return null;
    } catch (error) {
      console.error('Debug error:', error);
      return null;
    }
  }
};