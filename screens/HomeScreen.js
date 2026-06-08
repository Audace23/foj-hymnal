import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { 
  addDoc, 
  collection, 
  getDocs, 
  orderBy, 
  query, 
  serverTimestamp, 
  doc, 
  updateDoc,
  where // Added where for duplicate checks
} from "firebase/firestore";
import SearchBar from "../components/SearchBar";
import SongItem from "../components/SongItem";
import { db } from "../services/firebaseConfig";

const backgroundImage = require("../assets/background.jpg");

const FALLBACK_SONGS = [
  {
    id: "1",
    number: "001",
    title: "Praise to the Lord",
    lyricsSections: [
      {
        heading: "Verse 1",
        body: "Praise to the Lord, the Almighty, the King of creation!",
      },
    ],
  },
];

function buildDisplaySongs(rawSongs) {
  return rawSongs.map((song, index) => ({
    ...song,
    number: song.number || String(index + 1).padStart(3, "0"),
  }));
}

export default function HomeScreen({ navigation, route }) {
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // --- States for Section-by-Section Adding & Editing ---
  const [editingSongId, setEditingSongId] = useState(null); 
  const [newSongTitle, setNewSongTitle] = useState("");
  const [rawPaste, setRawPaste] = useState(""); 
  const [addedSections, setAddedSections] = useState([]); 
  const [currentSectionType, setCurrentSectionType] = useState("Verse 1");
  const [currentSectionText, setCurrentSectionText] = useState("");
  const [submittingSong, setSubmittingSong] = useState(false);

  const sectionTypes = ["Verse 1", "Chorus", "Verse 2", "Verse 3", "Verse 4", "Bridge", "Ending"];

  useEffect(() => {
    if (route.params?.editSong) {
      const { editSong } = route.params;
      setNewSongTitle(editSong.title);
      setAddedSections(editSong.lyricsSections || []);
      setEditingSongId(editSong.id);
      setModalVisible(true);
      navigation.setParams({ editSong: undefined });
    }
  }, [route.params?.editSong]);

  const fetchSongs = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const songsQuery = query(collection(db, "songs"), orderBy("createdAt", "asc"));
      const snapshot = await getDocs(songsQuery);
      if (snapshot.empty) {
        setSongs(buildDisplaySongs(FALLBACK_SONGS));
      } else {
        const fetchedSongs = snapshot.docs.map((doc, index) => ({
          id: doc.id,
          ...doc.data(),
          number: doc.data().number || String(index + 1).padStart(3, "0"),
        }));
        setSongs(fetchedSongs);
      }
    } catch (error) {
      setSongs(buildDisplaySongs(FALLBACK_SONGS));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const filteredSongs = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return songs;
    return songs.filter((song) => song.title?.toLowerCase().includes(normalized));
  }, [searchQuery, songs]);

  const handleAddSection = () => {
    if (!currentSectionText.trim()) {
      Alert.alert("Empty Section", "Please paste the lyrics for this section first.");
      return;
    }
    const newSection = {
      heading: currentSectionType,
      body: currentSectionText.trim()
    };
    setAddedSections([...addedSections, newSection]);
    setCurrentSectionText(""); 
    if (currentSectionType === "Verse 1") setCurrentSectionType("Chorus");
  };

  const handleRemoveSection = (index) => {
    const updated = addedSections.filter((_, i) => i !== index);
    setAddedSections(updated);
  };

  const handleLoadSection = (section, index) => {
    setCurrentSectionType(section.heading);
    setCurrentSectionText(section.body);
    const updated = addedSections.filter((_, i) => i !== index);
    setAddedSections(updated);
  };

  const handleAddSong = async () => {
    const title = newSongTitle.trim();
    const titleSlug = title.toLowerCase().replace(/\s+/g, ''); // Normalization slug

    if (!title || addedSections.length === 0) {
      Alert.alert("Missing Info", "Please provide a title and at least one section.");
      return;
    }

    setSubmittingSong(true);
    try {
      // 1. Check for duplicates (Only when adding a NEW song)
      if (!editingSongId) {
        const qCheck = query(collection(db, "songs"), where("title_slug", "==", titleSlug));
        const snapshot = await getDocs(qCheck);
        if (!snapshot.empty) {
          Alert.alert("Duplicate Song", "A hymn with this title already exists.");
          setSubmittingSong(false);
          return;
        }
      }

      const songData = {
        title: title,
        title_slug: titleSlug,
        lyricsSections: addedSections,
        updatedAt: serverTimestamp(),
      };

      if (editingSongId) {
        const songRef = doc(db, "songs", editingSongId);
        await updateDoc(songRef, songData);
        Alert.alert("Updated", `"${title}" has been updated.`);
      } else {
        await addDoc(collection(db, "songs"), {
          ...songData,
          createdAt: serverTimestamp(),
        });
        Alert.alert("Success", `"${title}" has been added.`);
      }
      
      handleCloseModal();
      await fetchSongs();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to save. Check your connection.");
    } finally {
      setSubmittingSong(false);
    }
  };

  const handleCloseModal = () => {
    setNewSongTitle("");
    setRawPaste("");
    setAddedSections([]);
    setEditingSongId(null);
    setCurrentSectionText("");
    setModalVisible(false);
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.topBar}>
            <View style={styles.sideSpacer} />
            <Text style={styles.appTitle}>FoJ Hymnal</Text>
            <TouchableOpacity style={styles.topButton} onPress={() => setModalVisible(true)}>
              <Text style={styles.topButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.headerArea}>
            <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
          </View>

          <FlatList
            contentContainerStyle={styles.listContent}
            data={filteredSongs}
            keyExtractor={(item) => item.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchSongs(true)} tintColor="#F4D35E" />}
            renderItem={({ item }) => (
              <SongItem 
                number={item.number} 
                title={item.title} 
                onPress={() => navigation.navigate("Lyrics", { song: item })} 
              />
            )}
            ListEmptyComponent={
              <View style={styles.centerState}>
                <Text style={styles.helperText}>{loading ? "Loading..." : "No hymns found."}</Text>
              </View>
            }
          />

          <Modal animationType="slide" transparent visible={modalVisible}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalRoot}>
              <View style={styles.modalBackdrop}>
                <View style={styles.modalCard}>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <Text style={styles.modalTitle}>
                      {editingSongId ? "Edit Song" : "New Song Editor"}
                    </Text>

                    <TextInput
                      placeholder="Song Title"
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      style={styles.modalInput}
                      value={newSongTitle}
                      onChangeText={setNewSongTitle}
                    />

                    <Text style={styles.label}>Paste Full Text (Scratchpad)</Text>
                    <TextInput
                       multiline
                       placeholder="Paste whole lyrics here to copy from..."
                       placeholderTextColor="rgba(255,255,255,0.3)"
                       style={[styles.modalInput, styles.scratchpadArea]} 
                       value={rawPaste}
                       onChangeText={setRawPaste}
                    />

                    <Text style={styles.label}>Pick Section Label</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeSelector}>
                      {sectionTypes.map((type) => (
                        <TouchableOpacity 
                          key={type} 
                          style={[styles.typeButton, currentSectionType === type && styles.typeButtonActive]}
                          onPress={() => setCurrentSectionType(type)}
                        >
                          <Text style={[styles.typeButtonText, currentSectionType === type && styles.typeButtonTextActive]}>{type}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    <TextInput
                      multiline
                      placeholder={`Paste lyrics for ${currentSectionType} here...`}
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      style={[styles.modalInput, styles.modalTextArea]}
                      value={currentSectionText}
                      onChangeText={setCurrentSectionText}
                    />

                    <TouchableOpacity style={styles.addSectionBtn} onPress={handleAddSection}>
                      <Text style={styles.addSectionBtnText}>+ Add {currentSectionType}</Text>
                    </TouchableOpacity>

                    {addedSections.length > 0 && (
                      <View style={styles.previewArea}>
                        <Text style={styles.previewTitle}>Current Song Structure:</Text>
                        {addedSections.map((s, i) => (
                          <View key={i} style={styles.previewRow}>
                            <TouchableOpacity 
                              style={{ flex: 1 }} 
                              onPress={() => handleLoadSection(s, i)}
                            >
                              <Text style={styles.previewItem}>✎ {s.heading} (Tap to edit content)</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={styles.removeIconButton} 
                              onPress={() => handleRemoveSection(i)}
                            >
                              <Text style={styles.removeIconText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}

                    <TouchableOpacity 
                      style={[styles.modalPrimaryButton, (submittingSong || addedSections.length === 0) && styles.disabledButton]} 
                      onPress={handleAddSong}
                      disabled={submittingSong || addedSections.length === 0}
                    >
                      {submittingSong ? (
                        <ActivityIndicator color="#102542" />
                      ) : (
                        <Text style={styles.modalPrimaryButtonText}>
                          {editingSongId ? "Update Song" : "Save Full Song"}
                        </Text>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.modalSecondaryButton} onPress={handleCloseModal}>
                      <Text style={styles.modalSecondaryButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(11, 21, 36, 0.7)" },
  safeArea: { flex: 1 },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 10 : 
           Platform.OS === "web" ? 20 : 10,
    paddingBottom: 14,
  },
  topButton: { minWidth: 54, alignItems: "flex-end" },
  sideSpacer: { minWidth: 54 },
  topButtonText: { color: "#F4D35E", fontSize: 20, fontWeight: "700" },
  appTitle: { color: "#FFF", fontSize: 25, fontWeight: "800" },
  headerArea: { paddingHorizontal: 18, paddingBottom: 8 },
  listContent: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 26 },
  centerState: { alignItems: "center", justifyContent: "center", paddingVertical: 50 },
  helperText: { color: "#FFFFFF", fontSize: 16, opacity: 0.8 },
  modalRoot: { flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(5, 14, 28, 0.92)", justifyContent: "center", paddingHorizontal: 15 },
  modalCard: { backgroundColor: "#102542", borderRadius: 25, padding: 20, maxHeight: "90%" },
  modalTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginBottom: 15 },
  label: { color: "#F4D35E", fontSize: 11, fontWeight: "700", marginBottom: 8, marginTop: 10, textTransform: "uppercase" },
  modalInput: { backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 12, color: "#FFFFFF", fontSize: 16, marginBottom: 10, padding: 15 },
  modalTextArea: { height: 100, textAlignVertical: "top" },
  typeSelector: { flexDirection: "row", marginBottom: 15 },
  typeButton: { backgroundColor: "rgba(255,255,255,0.1)", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  typeButtonActive: { backgroundColor: "#F4D35E" },
  typeButtonText: { color: "#FFF", fontWeight: "600" },
  typeButtonTextActive: { color: "#102542" },
  addSectionBtn: { backgroundColor: "rgba(244, 211, 94, 0.15)", borderWidth: 1, borderColor: "#F4D35E", padding: 12, borderRadius: 12, alignItems: "center", marginBottom: 15 },
  addSectionBtnText: { color: "#F4D35E", fontWeight: "800" },
  previewArea: { backgroundColor: "rgba(0,0,0,0.3)", padding: 12, borderRadius: 10, marginBottom: 20 },
  previewTitle: { color: "#FFF", fontSize: 13, fontWeight: "700", marginBottom: 8 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.05)', padding: 8, borderRadius: 8 },
  previewItem: { color: "#AAA", fontSize: 12 },
  removeIconButton: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255, 107, 107, 0.2)', justifyContent: 'center', alignItems: 'center' },
  removeIconText: { color: "#FF6B6B", fontSize: 14, fontWeight: "900" },
  modalPrimaryButton: { backgroundColor: "#F4D35E", borderRadius: 14, padding: 16, alignItems: "center" },
  modalPrimaryButtonText: { color: "#102542", fontSize: 17, fontWeight: "800" },
  modalSecondaryButton: { alignItems: "center", marginTop: 15 },
  modalSecondaryButtonText: { color: "#FFFFFF", fontSize: 15, opacity: 0.5 },
  disabledButton: { opacity: 0.4 },
  scratchpadArea: { height: 150, textAlignVertical: "top", fontSize: 14, backgroundColor: "rgba(29, 39, 43, 0.45)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
});