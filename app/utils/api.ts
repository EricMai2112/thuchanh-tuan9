// utils/api.ts
import { Expense } from "./types";
import { getExpenses } from "./database";

const MOCK_API_URL = "https://690eaf2fbd0fefc30a05189c.mockapi.io/expenses";
const ENDPOINT = `${MOCK_API_URL}/expenses`;

const clearApiData = async () => {
  const response = await fetch(ENDPOINT);
  const existingExpenses: Expense[] = await response.json();

  const deletePromises = existingExpenses.map((item) =>
    fetch(`${ENDPOINT}/${item.id}`, { method: "DELETE" })
  );

  await Promise.all(deletePromises);
};

export const syncToMockAPI = async (mockApiUrl: string) => {
  const localExpenses = await getExpenses(0);

  await clearApiData();

  const uploadPromises = localExpenses.map((expense) => {
    const { id, isDeleted, ...dataToUpload } = expense;
    return fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToUpload),
    });
  });

  await Promise.all(uploadPromises);
};
