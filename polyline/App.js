import React, { useState, useRef } from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import MapView, { Polyline, Marker } from "react-native-maps";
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
      
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: -21.7642,
          longitude: -43.3503,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Polyline
          coordinates={locations}
          strokeColor="#000"
          strokeWidth={3}
        />

        {locations.map((point, index) => (
          <Marker key={index} coordinate={point} />
        ))}
      </MapView>

      <View style={styles.buttons}>
        <Button
          title="Iniciar"
          onPress={startTracking}
          disabled={running}
        />
        <Button
          title="Parar"
          onPress={stopTracking}
          disabled={!running}
        />
      </View>

      <Text>Total de pontos: {locations.length}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 10,
  },
});