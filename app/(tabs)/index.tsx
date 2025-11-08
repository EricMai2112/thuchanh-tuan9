import React, { useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from "react-native";
// --- THAY ĐỔI CẦN THIẾT CHO EXPO ROUTER ---
import { useRouter } from "expo-router"; // Dùng useRouter
import { useFocusEffect } from "@react-navigation/native"; // Giữ lại hook này để load data khi màn hình được focus
// --- KHÔNG CẦN THIẾT cho Expo Router: NativeStackScreenProps ---

import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { Expense } from "../utils/types"; // Path: app/(tabs)/ -> ../utils/types
import { getExpenses, searchExpenses } from "../utils/database"; // Path: app/(tabs)/ -> ../utils/database
import ExpenseItem from "../components/ExpenseItem"; // Path: app/(tabs)/ -> ../components/ExpenseItem
import { syncToMockAPI } from "../utils/api"; // Path: app/(tabs)/ -> ../../utils/api

type FilterType = "Tất cả" | "Thu" | "Chi";

export default function HomeScreen() {
  const router = useRouter(); // Khai báo Router

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("Tất cả");

  const loadExpenses = async () => {
    setIsLoading(true);
    try {
      let data: Expense[];

      if (searchQuery.trim()) {
        data = await searchExpenses(searchQuery, 0);
      } else {
        data = await getExpenses(0);
      }

      if (filterType !== "Tất cả") {
        data = data.filter((item) => item.type === filterType);
      }

      setExpenses(data);
    } catch (error) {
      console.error("Failed to load expenses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [searchQuery, filterType])
  );

  const onRefresh = useCallback(() => {
    setSearchQuery("");
    setFilterType("Tất cả");
    loadExpenses();
  }, []);

  const renderItem = ({ item }: { item: Expense }) => (
    <ExpenseItem
      item={item}
      // SỬA: Dùng router.push để chuyển sang màn hình Sửa
      onPress={(id) =>
        router.push({ pathname: "/add-edit", params: { expenseId: id } })
      }
      onRefresh={loadExpenses}
      isTrashScreen={false}
    />
  );

  const handleSync = async () => {
    Alert.alert(
      "Đồng bộ dữ liệu",
      "Thao tác này sẽ xóa toàn bộ data trên MockAPI và tải dữ liệu mới từ máy bạn lên. Bạn có chắc chắn?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đồng bộ",
          onPress: async () => {
            try {
              setIsLoading(true);
              // Sử dụng URL từ file utils/api.ts (hoặc URL mà người dùng paste vào)
              await syncToMockAPI(
                "https://690eaf2fbd0fefc30a05189c.mockapi.io/expenses"
              );
              Alert.alert("Thành công", "Đồng bộ dữ liệu hoàn tất!");
            } catch (error) {
              Alert.alert(
                "Lỗi",
                "Đồng bộ thất bại. Vui lòng kiểm tra API URL và kết nối mạng."
              );
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Thanh tìm kiếm (1.0đ) */}
        <TextInput
          style={styles.searchBar}
          placeholder="🔍 Tìm kiếm theo tên khoản chi..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />

        {/* Thanh phân loại (1.0đ) */}
        <SegmentedControl
          values={["Tất cả", "Thu", "Chi"]}
          selectedIndex={["Tất cả", "Thu", "Chi"].indexOf(filterType)}
          onChange={(event) => {
            setFilterType(event.nativeEvent.value as FilterType);
          }}
          style={styles.filterControl}
        />

        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Không tìm thấy khoản thu/chi nào.
            </Text>
          }
          // Tích hợp RefreshControl (0.5đ)
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
          }
        />

        {/* Navigation phụ */}
        <View style={styles.navBar}>
          {/* SỬA: Chuyển sang Statistics */}
          <TouchableOpacity
            onPress={() => router.push("/statistics")}
            style={styles.navButton}
          >
            <Text style={styles.navText}>📊 Thống kê</Text>
          </TouchableOpacity>
          {/* SỬA: Chuyển sang Thêm mới */}
          <TouchableOpacity
            onPress={() => router.push("/add-edit")}
            style={[styles.navButton, styles.addButton]}
          >
            <Text style={styles.navAddText}>➕ Thêm</Text>
          </TouchableOpacity>
          {/* SỬA: Chuyển sang Trash */}
          <TouchableOpacity
            onPress={() => router.push("/trash")}
            style={styles.navButton}
          >
            <Text style={styles.navText}>🗑️ Đã xóa</Text>
          </TouchableOpacity>
          {/* Đồng bộ API (1.0đ) */}
          <TouchableOpacity onPress={handleSync}>
            <Text>🔄 Đồng bộ API</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f4f7f6" },
  container: { flex: 1, paddingHorizontal: 15 },
  searchBar: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    marginVertical: 10,
  },
  filterControl: {
    marginBottom: 10,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#888",
  },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    backgroundColor: "#fff",
  },
  navButton: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  navText: { fontSize: 16, color: "#007bff" },
  addButton: {
    backgroundColor: "#007bff",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  navAddText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
