import React, { useState, useRef } from "react";
import { View, Text, Button, FlatList, StyleSheet } from "react-native";
import * as Location from "expo-location";

export default function App() {
  const [locations, setLocations] = useState([]);
  const [running, setRunning] = useState(false);
  const subscriptionRef = useRef(null);

  const startTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      alert("Permissão negada!");
      return;
    }

    setRunning(true);

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000,     
        distanceInterval: 1,   
      },
      (location) => {
        const newPoint = {
          id: Date.now().toString(),
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };

        setLocations((prev) => [...prev, newPoint]);
      }
    );

    subscriptionRef.current = subscription;
  };

  const stopTracking = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    setRunning(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rastreamento de Localização</Text>

      <View style={styles.buttons}>
        <Button
          title="Iniciar Captura"
          onPress={startTracking}
          disabled={running}
        />
        <Button
          title="Parar Captura"
          onPress={stopTracking}
          disabled={!running}
        />
      </View>

      <FlatList
        data={locations}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <Text>
            {index + 1}. Lat: {item.latitude.toFixed(6)} | Lon:{" "}
            {item.longitude.toFixed(6)}
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
});