import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SongItem({ number, title, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
      <View style={styles.inner}>
        <Text style={styles.number}>{number}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(16, 37, 66, 0.84)",
    borderRadius: 14,
    marginBottom: 14,
  },
  inner: {
    alignItems: "flex-start",
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    minHeight: 88,
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  number: {
    color: "#F4D35E",
    fontSize: 18,
    fontWeight: "700",
    marginRight: 18,
    minWidth: 42,
  },
  title: {
    color: "#FFFFFF",
    flex: 1,
    fontSize: 18,
    fontWeight: "500",
    lineHeight: 26,
  },
});
