import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

export default function SearchBar({ value, onChangeText }) {
  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search songs..."
        placeholderTextColor="rgba(255,255,255,0.65)"
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    flexDirection: "row",
    paddingHorizontal: 14,
  },
  icon: {
    color: "#F4D35E",
    fontSize: 13,
    fontWeight: "700",
    marginRight: 10,
  },
  input: {
    color: "#FFFFFF",
    flex: 1,
    fontSize: 17,
    textAlign: "center",
    paddingVertical: 12,
  },
});
