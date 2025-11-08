import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Expense } from "../utils/types";
import { deleteExpenseById, restoreExpenseById } from "../utils/database";

interface ExpenseItemProps {
  item: Expense;
  onPress: (id: number) => void;
  onRefresh: () => void;
  isTrashScreen?: boolean;
}

export default function ExpenseItem({
  item,
  onPress,
  onRefresh,
  isTrashScreen = false,
}: ExpenseItemProps) {
  const isIncome = item.type === "Thu";

  // Định dạng số tiền
  const formattedAmount = item.amount.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });

  const handleLongPress = () => {
    if (isTrashScreen) {
      // Yêu cầu Khôi phục
      Alert.alert(
        "Khôi phục khoản chi",
        `Bạn có chắc chắn muốn khôi phục khoản "${item.title}"?`,
        [
          { text: "Hủy", style: "cancel" },
          {
            text: "Khôi phục",
            onPress: async () => {
              await restoreExpenseById(item.id);
              onRefresh();
            },
          },
        ]
      );
    } else {
      // Yêu cầu Xóa
      Alert.alert(
        "Xác nhận xóa", // Xác nhận trong hộp thoại trước khi xóa [cite: 30]
        `Bạn có chắc chắn muốn xóa khoản "${item.title}"? (sẽ chuyển vào thùng rác)`,
        [
          { text: "Hủy", style: "cancel" },
          {
            text: "Xóa",
            style: "destructive",
            onPress: async () => {
              await deleteExpenseById(item.id); // Soft delete (isDeleted=1)
              onRefresh();
            },
          },
        ]
      );
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(item.id)} // Khi nhấn chuyển sang màn hình Sửa [cite: 25]
      onLongPress={handleLongPress} // Chạm lâu để hiển thị Menu Xóa/Khôi phục [cite: 29, 39]
    >
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>

        <Text style={styles.date}>{item.createdAt}</Text>
      </View>

      <Text
        style={[styles.amount, { color: isIncome ? "#28a745" : "#dc3545" }]}
      >
        {isIncome ? "+" : "-"} {formattedAmount}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    backgroundColor: "#fff",
  },
  infoContainer: {
    flex: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  date: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  amount: {
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
    textAlign: "right",
  },
});
