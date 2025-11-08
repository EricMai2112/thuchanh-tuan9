export interface Expense {
  id: number;
  title: string;
  amount: number;
  type: "Thu" | "Chi";
  createdAt: string;
  isDeleted: 0 | 1;
}

export type RootStackParamList = {
  Home: undefined;
  AddEdit: { expenseId?: number } | undefined;
  Trash: undefined;
  Statistics: undefined;
};
