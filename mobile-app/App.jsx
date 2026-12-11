import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

import {
  addItem,
  generateOutfits,
  listItems,
  markWorn,
  uploadGarmentPhoto,
} from "./api";

const CATEGORIES = ["top", "bottom", "outerwear", "shoes", "accessory", "dress"];
const SEASONS = ["spring", "summer", "fall", "winter", "all"];

export default function App() {
  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [honest, setHonest] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("top");
  const [color, setColor] = useState("");
  const [season, setSeason] = useState("");
  const [refreshing, setRefreshing] = useState(true);

  const fetchItems = useCallback(async () => {
    try {
      const data = await listItems();
      if (Array.isArray(data)) setItems(data);
    } catch (error) {
      Alert.alert("Couldn't load wardrobe", error.message);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo access needed",
        "Allow photo library access to choose a garment picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0]);
    }
  };

  const handleAddItem = async () => {
    const itemName = name.trim();
    if (!itemName) {
      Alert.alert("Add an item name", "Enter a name for this wardrobe item.");
      return;
    }

    setSaving(true);
    try {
      let imageUrl = null;
      if (photo) {
        setUploading(true);
        const upload = await uploadGarmentPhoto(
          photo.uri,
          photo.fileName || `garment.${photo.uri.split(".").pop() || "jpg"}`,
          photo.mimeType || "image/jpeg",
        );
        imageUrl = upload.url;
      }

      const created = await addItem({
        name: itemName,
        category,
        color: color.trim() || null,
        season: season || null,
        image_url: imageUrl,
      });
      setItems((current) => [...current, created]);
      setName("");
      setColor("");
      setSeason("");
      setPhoto(null);
      setOutfits([]);
    } catch (error) {
      Alert.alert("Couldn't add item", error.message);
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateOutfits(honest);
      if (Array.isArray(data)) {
        setOutfits(data);
      } else {
        Alert.alert("Outfit ideas", data.detail || "Add at least 2 items first.");
      }
    } catch (error) {
      Alert.alert("Couldn't generate outfits", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWear = async (itemIds) => {
    try {
      await markWorn(itemIds);
      Alert.alert("Wear logged", "These items have been marked as worn.");
      setOutfits([]);
      setRefreshing(true);
      await fetchItems();
    } catch (error) {
      Alert.alert("Couldn't log wear", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.kicker}>WEAR WELL</Text>
          <Text style={styles.title}>AI Wardrobe</Text>
          <Text style={styles.subtitle}>Wear what you own.</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add a wardrobe piece</Text>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Olive overshirt"
              maxLength={120}
              returnKeyType="next"
            />

            <Text style={styles.label}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {CATEGORIES.map((value) => (
                <ChoiceChip
                  key={value}
                  label={capitalize(value)}
                  selected={category === value}
                  onPress={() => setCategory(value)}
                />
              ))}
            </ScrollView>

            <Text style={styles.label}>Color</Text>
            <TextInput
              style={styles.input}
              value={color}
              onChangeText={setColor}
              placeholder="Optional"
              maxLength={60}
            />

            <Text style={styles.label}>Season</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <ChoiceChip
                label="Any"
                selected={!season}
                onPress={() => setSeason("")}
              />
              {SEASONS.map((value) => (
                <ChoiceChip
                  key={value}
                  label={capitalize(value)}
                  selected={season === value}
                  onPress={() => setSeason(value)}
                />
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.photoButton}
              onPress={pickImage}
              disabled={saving}
              accessibilityRole="button"
            >
              <Text style={styles.photoButtonText}>
                {photo ? "Choose a different photo" : "Choose garment photo (optional)"}
              </Text>
            </TouchableOpacity>
            {photo && (
              <View style={styles.photoPreview}>
                <Image source={{ uri: photo.uri }} style={styles.previewImage} />
                <Text style={styles.previewName} numberOfLines={1}>
                  {photo.fileName || "Selected garment photo"}
                </Text>
                <TouchableOpacity
                  onPress={() => setPhoto(null)}
                  accessibilityRole="button"
                  accessibilityLabel="Remove selected photo"
                >
                  <Text style={styles.removePhoto}>×</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              style={[styles.primaryButton, saving && styles.disabledButton]}
              onPress={handleAddItem}
              disabled={saving}
              accessibilityRole="button"
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {uploading ? "Uploading photo…" : "Add to wardrobe"}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Your wardrobe</Text>
              <Text style={styles.countText}>
                {refreshing ? "…" : `${items.length} pieces`}
              </Text>
            </View>
            {items.length === 0 && !refreshing ? (
              <Text style={styles.emptyText}>Add a couple of pieces to get started.</Text>
            ) : (
              items.map((item) => (
                <View key={item.id} style={styles.wardrobeRow}>
                  <View style={styles.itemDot}>
                    <Text style={styles.itemDotText}>
                      {(item.name || "?").trim().charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.itemCopy}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemMeta}>
                      {[item.color, item.category].filter(Boolean).join(" · ")}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchCopy}>
                <Text style={styles.switchText}>Honesty mode</Text>
                <Text style={styles.switchHint}>Direct feedback on outfit colors</Text>
              </View>
              <Switch
                value={honest}
                onValueChange={setHonest}
                trackColor={{ false: "#d9ded8", true: "#78977b" }}
                thumbColor={honest ? "#315a3f" : "#f4f4f1"}
                accessibilityLabel="Honesty mode"
              />
            </View>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                (loading || items.length < 2) && styles.disabledButton,
              ]}
              onPress={handleGenerate}
              disabled={loading || items.length < 2}
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>Find outfit ideas</Text>
              )}
            </TouchableOpacity>
            {items.length < 2 && (
              <Text style={styles.helperText}>Add at least two pieces first.</Text>
            )}
          </View>

          {outfits.map((outfit, index) => (
            <View key={`${index}-${outfit.overall_reason}`} style={styles.outfitCard}>
              <Text style={styles.outfitLabel}>LOOK {String(index + 1).padStart(2, "0")}</Text>
              <Text style={styles.reason}>{outfit.overall_reason}</Text>
              {outfit.items.map((item) => (
                <View key={item.id} style={styles.outfitItem}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemReason}>{item.reason}</Text>
                </View>
              ))}
              <TouchableOpacity
                style={styles.wearButton}
                onPress={() => handleWear(outfit.items.map((item) => item.id))}
                accessibilityRole="button"
              >
                <Text style={styles.wearButtonText}>I wore this</Text>
              </TouchableOpacity>
            </View>
          ))}
          <Text style={styles.footer}>Less shopping. More wearing.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ChoiceChip({ label, selected, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.selectedChip]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.chipText, selected && styles.selectedChipText]}>{label}</Text>
    </TouchableOpacity>
  );
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: "#f4f5ef" },
  scroll: { padding: 20, paddingBottom: 36 },
  kicker: {
    marginTop: 16,
    color: "#70816e",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    textAlign: "center",
  },
  title: {
    marginTop: 7,
    color: "#202b25",
    fontSize: 31,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 22,
    color: "#788078",
    fontSize: 14,
    textAlign: "center",
  },
  card: {
    marginBottom: 15,
    padding: 17,
    borderWidth: 1,
    borderColor: "#e7e9e1",
    borderRadius: 14,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#263529",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 9,
  },
  cardTitle: { color: "#26332a", fontSize: 17, fontWeight: "700" },
  label: {
    marginTop: 14,
    marginBottom: 6,
    color: "#586459",
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    height: 43,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#e1e5dc",
    borderRadius: 8,
    backgroundColor: "#fdfdfa",
    color: "#26332a",
    fontSize: 14,
  },
  chipRow: { gap: 7, paddingRight: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#e2e6df",
    borderRadius: 18,
    backgroundColor: "#fff",
  },
  selectedChip: { borderColor: "#315a3f", backgroundColor: "#315a3f" },
  chipText: { color: "#627064", fontSize: 11 },
  selectedChipText: { color: "#fff", fontWeight: "600" },
  photoButton: {
    alignItems: "center",
    marginTop: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#dce4d9",
    borderStyle: "dashed",
    borderRadius: 8,
  },
  photoButtonText: { color: "#49644d", fontSize: 12, fontWeight: "600" },
  photoPreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    padding: 8,
    borderRadius: 9,
    backgroundColor: "#f5f7f2",
  },
  previewImage: { width: 44, height: 52, borderRadius: 6, backgroundColor: "#e6e9e2" },
  previewName: { flex: 1, color: "#697469", fontSize: 11 },
  removePhoto: { paddingHorizontal: 5, color: "#8f6559", fontSize: 22 },
  primaryButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: "#315a3f",
  },
  disabledButton: { opacity: 0.55 },
  primaryButtonText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  countText: { color: "#849083", fontSize: 12 },
  emptyText: { marginTop: 16, color: "#899187", fontSize: 12, textAlign: "center" },
  wardrobeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e9ece5",
  },
  itemDot: {
    width: 37,
    height: 37,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#edf1e8",
  },
  itemDotText: { color: "#5c745d", fontSize: 16, fontWeight: "600" },
  itemCopy: { flex: 1 },
  itemName: { color: "#354138", fontSize: 13, fontWeight: "700" },
  itemMeta: { marginTop: 3, color: "#899288", fontSize: 10, textTransform: "capitalize" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  switchCopy: { flex: 1 },
  switchText: { color: "#354138", fontSize: 14, fontWeight: "600" },
  switchHint: { marginTop: 4, color: "#899288", fontSize: 10 },
  helperText: { marginTop: 9, color: "#929a90", fontSize: 11, textAlign: "center" },
  outfitCard: {
    marginBottom: 14,
    padding: 17,
    borderWidth: 1,
    borderColor: "#e4e8df",
    borderLeftWidth: 4,
    borderLeftColor: "#739174",
    borderRadius: 13,
    backgroundColor: "#fff",
  },
  outfitLabel: { color: "#82917f", fontSize: 10, fontWeight: "700", letterSpacing: 1.5 },
  reason: { marginTop: 11, marginBottom: 11, color: "#47564a", fontSize: 14, lineHeight: 20 },
  outfitItem: {
    marginTop: 7,
    padding: 11,
    borderRadius: 8,
    backgroundColor: "#f7f8f4",
  },
  itemReason: { marginTop: 4, color: "#7c887c", fontSize: 11 },
  wearButton: {
    alignItems: "center",
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#55785a",
  },
  wearButtonText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  footer: { marginTop: 8, color: "#929a90", fontSize: 10, textAlign: "center" },
});
