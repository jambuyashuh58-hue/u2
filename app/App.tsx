import { StatusBar } from 'expo-status-bar';
import { Text, View, Linking } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>UltraMind Companion (Expo)</Text>
      <Text onPress={() => Linking.openURL('https://your-web-domain.vercel.app')}
            style={{ color: 'blue', marginTop: 8 }}>
        Open Web App
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}