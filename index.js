import { registerRootComponent } from 'expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Uygulama from './App';

registerRootComponent(function Kok() {
  return (
    <SafeAreaProvider>
      <Uygulama />
    </SafeAreaProvider>
  );
});
