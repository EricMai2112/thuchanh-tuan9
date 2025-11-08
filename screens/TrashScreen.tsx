import React, { useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TextInput,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList, Expense } from "../app/utils/types";
import { getExpenses, searchExpenses } from "../app/utils/database";
import ExpenseItem from "../components/ExpenseItem";

type TrashScreenProps = NativeStackScreenProps<RootStackParamList, "Trash">;

export default function TrashScreen({ navigation }: TrashScreenProps) {
  const [deletedExpenses, setDeletedExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); // Yêu cầu 1.0đ - Tìm kiếm trong List đã xóa

  // Hàm tải dữ liệu đã xóa
  const loadDeletedExpenses = async () => {
    setIsLoading(true);
    try {
      let data: Expense[];

      if (searchQuery.trim()) {
        // Tìm kiếm trong danh sách đã xóa
        data = await searchExpenses(searchQuery, 1);
      } else {
        // Lấy danh sách đã xóa (isDeleted: 1)
        data = await getExpenses(1);
      }
      setDeletedExpenses(data);
    } catch (error) {
      console.error("Failed to load deleted expenses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Tải lại danh sách mỗi khi màn hình được focus hoặc search thay đổi
  useFocusEffect(
    useCallback(() => {
      loadDeletedExpenses();
    }, [searchQuery])
  );

  const onRefresh = useCallback(() => {
    setSearchQuery("");
    loadDeletedExpenses();
  }, []);

  const renderItem = ({ item }: { item: Expense }) => (
    <ExpenseItem
      item={item}
      onPress={() => {
        /* Không cho phép sửa Item đã xóa */
      }}
      onRefresh={loadDeletedExpenses} // Truyền hàm load để cập nhật danh sách sau khi Khôi phục
      isTrashScreen={true} // Bật chế độ TrashScreen để hiển thị menu Khôi phục (0.5đ)
    />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Thanh tìm kiếm */}
        <TextInput
          style={styles.searchBar}
          placeholder="🔍 Tìm kiếm trong thùng rác..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />

        <FlatList
          data={deletedExpenses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Thùng rác đang trống.</Text>
          }
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
          }
        />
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
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#888",
  },
});
