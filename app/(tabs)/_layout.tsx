import { Tabs } from "expo-router";
import React, { useEffect, useState } from "react";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Text, View, ActivityIndicator, StyleSheet } from "react-native";

import { initDB } from "../utils/database";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const [isDbReady, setIsDbReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const setupDb = async () => {
      try {
        await initDB();
        setIsDbReady(true);
      } catch (err) {
        console.error("Lỗi khởi tạo CSDL:", err);
        setError("Không thể khởi tạo cơ sở dữ liệu.");
      }
    };
    setupDb();
  }, []);

  if (error) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: Colors[colorScheme ?? "light"].background },
        ]}
      >
        <Text style={{ color: "red" }}>Lỗi: {error}</Text>
      </View>
    );
  }

  if (!isDbReady) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: Colors[colorScheme ?? "light"].background },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={Colors[colorScheme ?? "light"].tint}
        />
        <Text
          style={{ marginTop: 10, color: Colors[colorScheme ?? "light"].text }}
        >
          Đang khởi tạo cơ sở dữ liệu...
        </Text>
      </View>
    );
  }

  // Khi DB sẵn sàng, render Tabs
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false, // Thường là false khi dùng layout tùy chỉnh
      }}
    >
      {/* Tab chính: Danh sách Thu/Chi */}
      <Tabs.Screen
        name="index" // Map tới app/(tabs)/index.tsx (HomeScreen)
        options={{
          title: "Chi Tiêu",
          // tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      {/* Tab Thống kê */}
      <Tabs.Screen
        name="statistics" // Map tới app/(tabs)/statistics.tsx (StatisticsScreen)
        options={{
          title: "Thống kê",
          // tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.bar.fill" color={color} />,
        }}
      />
      {/* Thêm các màn hình không phải tab vào đây nếu cần, ví dụ như add-edit */}
      {/* Ví dụ: */}
      <Tabs.Screen
        name="add-edit"
        options={{
          href: null, // Ẩn tab này khỏi thanh điều hướng
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="trash"
        options={{
          href: null, // Ẩn tab này khỏi thanh điều hướng
          headerShown: false,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
