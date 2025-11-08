// screens/AddEditScreen.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList, Expense } from "../app/utils/types";
import {
  addExpense,
  getExpenseById,
  updateExpense,
} from "../app/utils/database";
import SegmentedControl from "@react-native-segmented-control/segmented-control"; // Cần cài thêm thư viện này nếu muốn dùng đẹp hơn

type AddEditScreenProps = NativeStackScreenProps<RootStackParamList, "AddEdit">;

export default function AddEditScreen({
  navigation,
  route,
}: AddEditScreenProps) {
  const expenseId = route.params?.expenseId;
  const isEditing = expenseId !== undefined;

  // State quản lý form
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"Thu" | "Chi">("Chi");
  const [loading, setLoading] = useState(false);

  // useRef để clear nội dung ô nhập sau khi thêm (Yêu cầu 1.0đ - Thêm)
  const titleRef = useRef<TextInput>(null);
  const amountRef = useRef<TextInput>(null);

  useEffect(() => {
    // Tải dữ liệu nếu đang ở chế độ SỬA (Yêu cầu 1.0đ - Cập nhật)
    if (isEditing && expenseId) {
      navigation.setOptions({ title: "Sửa Khoản Chi Tiêu" });
      const loadExpense = async () => {
        const expense = await getExpenseById(expenseId);
        if (expense) {
          setTitle(expense.title);
          setAmount(expense.amount.toString());
          setType(expense.type);
        } else {
          Alert.alert("Lỗi", "Không tìm thấy khoản chi tiêu!");
          navigation.goBack();
        }
      };
      loadExpense();
    } else {
      navigation.setOptions({ title: "Thêm Khoản Chi Tiêu" });
    }
  }, [isEditing, expenseId, navigation]);

  const handleSave = async () => {
    if (!title.trim() || !amount.trim() || isNaN(parseFloat(amount))) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ và chính xác thông tin.");
      return;
    }

    setLoading(true);
    const numericAmount = parseFloat(amount.replace(/,/g, "")); // Xóa dấu phẩy nếu có
    const currentDate = new Date().toISOString().split("T")[0]; // Định dạng ngày tạo YYYY-MM-DD

    try {
      if (isEditing && expenseId) {
        // Cập nhật (PUT) (Yêu cầu 1.0đ - Cập nhật)
        const updatedExpense: Omit<Expense, "isDeleted"> = {
          id: expenseId,
          title,
          amount: numericAmount,
          type,
          createdAt: currentDate,
        };
        await updateExpense(updatedExpense);
        Alert.alert("Thành công", "Cập nhật chi tiêu thành công!");
      } else {
        // Thêm mới (Yêu cầu 1.0đ - Thêm)
        const newExpense: Omit<Expense, "id" | "isDeleted"> = {
          title,
          amount: numericAmount,
          type,
          createdAt: currentDate,
        };
        await addExpense(newExpense);
        Alert.alert("Thành công", "Thêm chi tiêu thành công!");

        // Xóa nội dung trong ô nhập sau khi thêm [cite: 23]
        setTitle("");
        setAmount("");
        titleRef.current?.clear();
        amountRef.current?.clear();
      }

      // Sau khi thêm/sửa, cập nhật lại danh sách [cite: 27]
      navigation.goBack();
    } catch (e) {
      console.error(e);
      Alert.alert(
        "Lỗi",
        `Đã xảy ra lỗi khi ${isEditing ? "cập nhật" : "thêm"} dữ liệu.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.formContainer}>
        <Text style={styles.label}>Loại:</Text>
        {/* Thanh chọn Loại (Thu/Chi) */}
        <SegmentedControl
          values={["Thu", "Chi"]}
          selectedIndex={type === "Thu" ? 0 : 1}
          onChange={(event) => {
            setType(event.nativeEvent.selectedIndex === 0 ? "Thu" : "Chi");
          }}
          style={styles.typeSelector}
        />

        <Text style={styles.label}>Tên Khoản Chi (Title):</Text>
        <TextInput
          ref={titleRef}
          style={styles.input}
          placeholder="Ví dụ: Tiền ăn trưa, Lương tháng 10"
          value={title}
          onChangeText={setTitle}
          editable={!loading}
        />

        <Text style={styles.label}>Số Tiền (Amount):</Text>
        <TextInput
          ref={amountRef}
          style={styles.input}
          placeholder="Ví dụ: 500000"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          editable={!loading}
        />

        {/* Nút Save (Yêu cầu 1.0đ - Thêm/Cập nhật) */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? "Đang lưu..." : "Save"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7f6",
  },
  formContainer: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 5,
    color: "#333",
  },
  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    fontSize: 16,
  },
  typeSelector: {
    marginTop: 5,
  },
  saveButton: {
    backgroundColor: "#28a745",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 30,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
