import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function Uygulama() {
  return (
    <View style={stiller.ekran}>
      <View style={stiller.simge} accessible={false} aria-hidden>
        <Text style={stiller.sembol}>H</Text>
      </View>
      <Text accessibilityRole="header" style={stiller.baslik}>
        Periyodik Tablo
      </Text>
      <Text style={stiller.altBaslik}>Ametaller ve soy gazlar</Text>
      <StatusBar style="dark" />
    </View>
  );
}

const stiller = StyleSheet.create({
  ekran: {
    flex: 1,
    padding: 24,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  simge: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#214C6B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  sembol: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '700',
  },
  baslik: {
    color: '#142A3C',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  altBaslik: {
    marginTop: 6,
    color: '#4A6173',
    fontSize: 17,
    textAlign: 'center',
  },
});
