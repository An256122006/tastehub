import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import Navigation from './src/navigation/Navigation';
import {Provider} from "react-redux";
import {store} from "./src/redux/store/store.ts";
import Toast from "react-native-toast-message";
import toastConfig from "./src/utils/toastConfig.tsx";

export default function App() {
  return (
    <SafeAreaProvider style={styles.container}>
      <Provider store={store}>
          <Navigation />
          <Toast config={toastConfig}/>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
