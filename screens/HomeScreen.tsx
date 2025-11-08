import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert, // Yêu cầu 0.5đ - RefreshControl
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import SegmentedControl from "@react-native-segmented-control/segmented-control"; // Yêu cầu 1.0đ - Phân loại
import { RootStackParamList, Expense } from "../app/utils/types";
import { getExpenses, searchExpenses } from "../app/utils/database"; // Cần hàm searchExpenses
import ExpenseItem from "../components/ExpenseItem"; // Yêu cầu 1.0đ - Item
import { syncToMockAPI } from "@/app/utils/api";

type HomeScreenProps = NativeStackScreenProps<RootStackParamList, "Home">;
type FilterType = "Tất cả" | "Thu" | "Chi";

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); // Yêu cầu 1.0đ - Tìm kiếm
  const [filterType, setFilterType] = useState<FilterType>("Tất cả"); // Yêu cầu 1.0đ - Phân loại

  // Hàm tải dữ liệu (có hỗ trợ tìm kiếm và lọc)
  const loadExpenses = async () => {
    setIsLoading(true);
    try {
      let data: Expense[];

      // 1. Tìm kiếm (nếu có keyword)
      if (searchQuery.trim()) {
        data = await searchExpenses(searchQuery, 0);
      } else {
        data = await getExpenses(0); // Lấy các khoản chưa xóa
      }

      // 2. Lọc theo loại (Filter)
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

  // Tải lại danh sách mỗi khi màn hình được focus HOẶC khi filter/search thay đổi
  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [searchQuery, filterType]) // Dependency array
  );

  // Hàm Refresh (Pull to Refresh) (Yêu cầu 0.5đ - Refresh)
  const onRefresh = useCallback(() => {
    setSearchQuery(""); // Reset tìm kiếm khi refresh
    setFilterType("Tất cả"); // Reset bộ lọc khi refresh
    loadExpenses();
  }, []);

  const renderItem = ({ item }: { item: Expense }) => (
    <ExpenseItem
      item={item}
      onPress={(id) => navigation.navigate("AddEdit", { expenseId: id })}
      onRefresh={loadExpenses} // Truyền loadExpenses để cập nhật danh sách sau khi Xóa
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
        {/* Thanh tìm kiếm (Yêu cầu 1.0đ - Tìm kiếm) */}
        <TextInput
          style={styles.searchBar}
          placeholder="🔍 Tìm kiếm theo tên khoản chi..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />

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
          // Tích hợp RefreshControl
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} /> // Yêu cầu 0.5đ - Refresh
          }
        />

        {/* Navigation phụ */}
        <View style={styles.navBar}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Statistics")}
            style={styles.navButton}
          >
            <Text style={styles.navText}>📊 Thống kê</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("AddEdit", { expenseId: undefined })
            }
            style={[styles.navButton, styles.addButton]}
          >
            <Text style={styles.navAddText}>➕ Thêm</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("Trash")}
            style={styles.navButton}
          >
            <Text style={styles.navText}>🗑️ Đã xóa</Text>
          </TouchableOpacity>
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
