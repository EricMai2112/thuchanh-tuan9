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
// BỎ: import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useRouter, useLocalSearchParams } from "expo-router"; // ✅ Thêm hook Router và Params
import { RootStackParamList, Expense } from "../app/utils/types"; // Giữ nguyên
import {
  addExpense,
  getExpenseById,
  updateExpense,
} from "../app/utils/database"; // Giữ nguyên
import SegmentedControl from "@react-native-segmented-control/segmented-control";

// BỎ: type AddEditScreenProps = NativeStackScreenProps<RootStackParamList, "AddEdit">;

// ✅ Chuyển sang Component không nhận props
export default function AddEditScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // ✅ FIX LỖI: Lấy expenseId an toàn từ params. Nó có thể là string hoặc string[] nên cần convert.
  const expenseIdParam = params.expenseId;
  const expenseId = expenseIdParam ? Number(expenseIdParam) : undefined;

  const isEditing = expenseId !== undefined;

  // State quản lý form
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"Thu" | "Chi">("Chi");
  const [loading, setLoading] = useState(false);

  // useRef để clear nội dung ô nhập sau khi thêm
  const titleRef = useRef<TextInput>(null);
  const amountRef = useRef<TextInput>(null);

  useEffect(() => {
    // Tải dữ liệu nếu đang ở chế độ SỬA
    if (isEditing && expenseId) {
      // Vì không còn dùng navigation.setOptions, bạn có thể thiết lập tiêu đề ở _layout hoặc bỏ qua
      //navigation.setOptions({ title: "Sửa Khoản Chi Tiêu" });
      const loadExpense = async () => {
        const expense = await getExpenseById(expenseId);
        if (expense) {
          setTitle(expense.title);
          setAmount(expense.amount.toString());
          setType(expense.type);
        } else {
          Alert.alert("Lỗi", "Không tìm thấy khoản chi tiêu!");
          router.back(); // ✅ Thay thế navigation.goBack()
        }
      };
      loadExpense();
    } else {
      //navigation.setOptions({ title: "Thêm Khoản Chi Tiêu" });
    }
  }, [isEditing, expenseId]); // Bỏ dependency navigation vì nó không còn được dùng để setOptions

  const handleSave = async () => {
    if (!title.trim() || !amount.trim() || isNaN(parseFloat(amount))) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ và chính xác thông tin.");
      return;
    }

    setLoading(true);
    const numericAmount = parseFloat(amount.replace(/,/g, ""));
    const currentDate = new Date().toISOString().split("T")[0];

    try {
      if (isEditing && expenseId) {
        // Cập nhật (PUT)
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
        // Thêm mới
        const newExpense: Omit<Expense, "id" | "isDeleted"> = {
          title,
          amount: numericAmount,
          type,
          createdAt: currentDate,
        };
        await addExpense(newExpense);
        Alert.alert("Thành công", "Thêm chi tiêu thành công!");

        // Xóa nội dung trong ô nhập sau khi thêm
        setTitle("");
        setAmount("");
        titleRef.current?.clear();
        amountRef.current?.clear();
      }

      // Sau khi thêm/sửa, quay lại màn hình trước
      router.back(); // ✅ Thay thế navigation.goBack()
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
    // ... (Phần UI giữ nguyên)
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.formContainer}>
        {/* ... (Các phần còn lại của form) ... */}
        <Text style={styles.label}>Loại:</Text>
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
