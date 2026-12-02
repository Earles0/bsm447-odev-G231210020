import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

const temaAnahtari = 'karanlikTema';

export default function Uygulama() {
  const [karanlikTema, setKaranlikTema] = useState(null);

  useEffect(() => {
    let etkin = true;

    AsyncStorage.getItem(temaAnahtari)
      .catch(() => null)
      .then((deger) => {
        if (etkin) setKaranlikTema(deger === 'true');
      });

    return () => {
      etkin = false;
    };
  }, []);

  function temayiDegistir(deger) {
    setKaranlikTema(deger);
    AsyncStorage.setItem(temaAnahtari, String(deger)).catch(() => {
      console.warn('Tema seçimi kaydedilemedi.');
    });
  }

  return (
    <View style={[stiller.ekran, karanlikTema && stiller.karanlikEkran]}>
      <View style={stiller.simge} accessible={false} aria-hidden>
        <Text style={stiller.sembol}>H</Text>
      </View>
      <Text
        accessibilityRole="header"
        style={[stiller.baslik, karanlikTema && stiller.acikYazi]}
      >
        Periyodik Tablo
      </Text>
      <Text style={[stiller.altBaslik, karanlikTema && stiller.acikYazi]}>
        Ametaller ve soy gazlar
      </Text>
      <View style={stiller.temaSatiri}>
        <Text style={[stiller.temaYazisi, karanlikTema && stiller.acikYazi]}>
          Karanlık tema
        </Text>
        <Switch
          accessibilityLabel="Karanlık tema"
          value={karanlikTema === true}
          disabled={karanlikTema === null}
          onValueChange={temayiDegistir}
        />
      </View>
      <StatusBar style={karanlikTema ? 'light' : 'dark'} />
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
  karanlikEkran: {
    backgroundColor: '#142A3C',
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
  temaSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
  },
  temaYazisi: {
    color: '#142A3C',
    fontSize: 16,
  },
  acikYazi: {
    color: '#F5F7FA',
  },
});
