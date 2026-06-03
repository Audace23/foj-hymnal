import React from "react";
import {
  ImageBackground,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const backgroundImage = require("../assets/background.jpg");

const DEFAULT_LYRICS = [
  {
    heading: "Lyrics",
    body: "No lyrics available for this hymn.",
  },
];

function normalizeLyrics(song) {
  if (Array.isArray(song?.lyricsSections) && song.lyricsSections.length > 0) {
    return song.lyricsSections;
  }
  if (typeof song?.lyrics === "string" && song.lyrics.trim()) {
    return [{ heading: "Hymn Lyrics", body: song.lyrics.trim() }];
  }
  return DEFAULT_LYRICS;
}

export default function LyricsScreen({ navigation, route }) {
  const song = route?.params?.song || { title: "Untitled Hymn", id: null };
  const lyricsSections = normalizeLyrics(song);

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          
          {/* Header Bar with Back Button */}
          <View style={styles.headerBar}>
            <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
          </View>

          <ScrollView 
            contentContainerStyle={styles.content} 
            showsVerticalScrollIndicator={false}
          >
            {lyricsSections.map((section, index) => (
              <View key={`${section.heading}-${index}`} style={styles.sectionCard}>
                <Text style={styles.sectionHeading}>{section.heading}</Text>
                <View style={styles.divider} />
                <Text style={styles.lyricsText}>{section.body}</Text>
              </View>
            ))}

            {/* Edit Button - Appears at the bottom of the lyrics */}
            <TouchableOpacity 
              onPress={() => navigation.navigate("Home", { editSong: song })}
              style={{ alignSelf: 'center', marginTop: 10, marginBottom: 40 }}
            >
              <Text style={styles.footerEditLink}>Edit</Text>
            </TouchableOpacity>
          </ScrollView>
          
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(8, 17, 31, 0.75)",
  },
  safeArea: {
    flex: 1,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 10 : 
           Platform.OS === "web" ? 20 : 10,
    paddingBottom: 20,
    backgroundColor: "rgba(16, 37, 66, 0.9)",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  backButtonText: {
    color: "#F4D35E",
    fontSize: 20,
    fontWeight: "800",
  },
  songTitle: {
    color: "#F4D35E",
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
    textTransform: "uppercase",
    flex: 1,
    marginHorizontal: 10,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  sectionCard: {
    backgroundColor: "rgba(255, 255, 255, 0.12)", 
    borderRadius: 25,
    marginBottom: 25,
    paddingHorizontal: 20,
    paddingVertical: 30,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
  },
  sectionHeading: {
    color: "#F4D35E",
    fontSize: 18,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 10,
    fontStyle: "italic",
  },
  divider: {
    width: 40,
    height: 2,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    marginBottom: 20,
  },
  lyricsText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "500",
    lineHeight: 38,
    textAlign: "center", 
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  footerEditLink: {
    color: "#F4D35E", 
    fontSize: 18,
    fontWeight: "700",
  },
  headerBar: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 15 : 15,
    paddingBottom: 20,
    backgroundColor: "rgba(16, 37, 66, 0.9)",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  songTitle: {
    color: "#F4D35E",
    fontSize: 22, // Adjusted size for a clean center look
    fontWeight: "900",
    textAlign: "center",
    textTransform: "uppercase",
  },
});