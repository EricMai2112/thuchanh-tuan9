import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { BarChart } from "react-native-chart-kit"; // Yêu cầu 0.5đ - Biểu đồ
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../app/utils/types";
import { getMonthlyStatistics, MonthlyStats } from "../app/utils/database";

type StatisticsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Statistics"
>;

const screenWidth = Dimensions.get("window").width;

export default function StatisticsScreen({
  navigation,
}: StatisticsScreenProps) {
  const [stats, setStats] = useState<MonthlyStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      try {
        const data = await getMonthlyStatistics();
        setStats(data.reverse()); // Đảo ngược để biểu đồ hiển thị tháng cũ trước
      } catch (error) {
        console.error("Failed to load statistics:", error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (stats.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text>Không có dữ liệu thống kê để hiển thị.</Text>
      </View>
    );
  }

  // Chuẩn bị dữ liệu cho Biểu đồ
  const labels = stats.map((s) => s.monthYear.slice(5)); // Chỉ lấy tháng (MM)
  const incomeData = stats.map((s) => s.totalIncome / 1000); // Chia 1000 để biểu đồ dễ nhìn
  const expenseData = stats.map((s) => s.totalExpense / 1000); // Chia 1000

  const data = {
    labels: labels, // Tháng
    datasets: [
      {
        data: incomeData,
        color: (opacity = 1) => `rgba(40, 167, 69, ${opacity})`, // Màu Xanh lá (Thu)
        legend: "Tổng Thu (k VNĐ)",
      },
      {
        data: expenseData,
        color: (opacity = 1) => `rgba(220, 53, 69, ${opacity})`, // Màu Đỏ (Chi)
        legend: "Tổng Chi (k VNĐ)",
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0, // Chỉ hiển thị số nguyên
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    propsForLabels: {
      fontSize: 10,
    },
    barPercentage: 0.5,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Tổng Thu & Tổng Chi Theo Tháng</Text>
        <Text style={styles.unitText}>(Đơn vị: Nghìn VNĐ)</Text>

        {/* Biểu đồ Thống kê (Yêu cầu 0.5đ) */}
        <BarChart
          data={data}
          width={Math.max(screenWidth - 30, labels.length * 50)} // Mở rộng nếu nhiều cột
          height={300}
          chartConfig={chartConfig}
          style={styles.chart}
          yAxisSuffix="k"
          showValuesOnTopOfBars={true}
          fromZero={true}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f4f7f6" },
  container: { flex: 1, paddingHorizontal: 15 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 15,
    textAlign: "center",
    color: "#333",
  },
  unitText: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 10,
    color: "#888",
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
    paddingRight: 0, // Quan trọng để biểu đồ không bị cắt
  },
});
