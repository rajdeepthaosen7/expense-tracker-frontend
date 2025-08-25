import { api } from "../lib/api";


export async function listByMonth(month) {
const { data } = await api.get("/api/expenses", { params: { month } });
return data; // { items, total }
}


export async function listAll() {
const { data } = await api.get("/api/expenses/all");
return data; // { items, total }
}


export async function createExpense(payload) {
// payload: { date: "YYYY-MM-DD", category: string, description: string, amount: number }
const { data } = await api.post("/api/expenses", payload);
return data; // saved Expense with id
}


export async function deleteExpense(id) {
await api.delete(`/api/expenses/${id}`);
}