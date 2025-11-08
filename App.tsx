// App.tsx
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./app/utils/types"; // Import RootStackParamList
import { initDB } from "./app/utils/database"; // Import initDB

import HomeScreen from "./screens/HomeScreen";
import AddEditScreen from "./screens/AddEditScreen";
import TrashScreen from "./screens/TrashScreen";
import StatisticsScreen from "./screens/StatisticsScreen";

const Stack = createNativeStackNavigator<RootStackParamList>(); // Dùng kiểu generic

export default function App() {
  useEffect(() => {
    initDB(); // Khởi tạo Database khi ứng dụng chạy
  }, []);

  // ... (Phần return giữ nguyên như hướng dẫn trước) ...
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: "EXPENSE TRACKER",
              headerStyle: { backgroundColor: "#f4511e" },
              headerTintColor: "#fff",
              headerTitleStyle: { fontWeight: "bold" },
            }}
          />
          <Stack.Screen
            name="AddEdit"
            component={AddEditScreen}
            options={{ title: "Thêm/Sửa Chi Tiêu" }}
          />
          <Stack.Screen
            name="Trash"
            component={TrashScreen}
            options={{ title: "Khoản Đã Xóa" }}
          />
          <Stack.Screen
            name="Statistics"
            component={StatisticsScreen}
            options={{ title: "Thống Kê" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
