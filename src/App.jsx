import { useState, useEffect } from "react";
import "./index.css";

function App() {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("@finances:transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");

  useEffect(() => {
    localStorage.setItem(
      "@finances:transactions",
      JSON.stringify(transactions),
    );
  }, [transactions]);

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!description || !amount) return;

    const newTransaction = {
      id: crypto.randomUUID(),
      description,
      amount: parseFloat(amount.replace(",", ".")),
      type,
      date: new Date().toISOString(),
    };

    setTransactions([newTransaction, ...transactions]);
    setDescription("");
    setAmount("");
  };

  const handleDelete = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const exportJSON = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(transactions, null, 2));
    const downloadElement = document.createElement("a");
    downloadElement.href = dataStr;
    downloadElement.download = `financas_backup_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(downloadElement);
    downloadElement.click();
    downloadElement.remove();
  };

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <div className="container">
      <header className="glass-panel summary">
        <div className="balance">
          <span>Saldo Total</span>
          <h1 style={{ color: balance >= 0 ? "#64F3DB" : "#ED67CB" }}>
            {formatCurrency(balance)}
          </h1>
        </div>
        <div className="summary-details">
          <div className="income">
            <span>Entradas</span>
            <p>{formatCurrency(totalIncome)}</p>
          </div>
          <div className="expense">
            <span>Saídas</span>
            <p>{formatCurrency(totalExpense)}</p>
          </div>
        </div>
      </header>

      <form className="glass-panel form" onSubmit={handleAddTransaction}>
        <input
          type="text"
          placeholder="Descrição"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          step="0.01"
          placeholder="Valor (R$)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <div className="type-toggles">
          <button
            type="button"
            className={`toggle-btn ${type === "income" ? "active-income" : ""}`}
            onClick={() => setType("income")}
          >
            Entrada
          </button>
          <button
            type="button"
            className={`toggle-btn ${type === "expense" ? "active-expense" : ""}`}
            onClick={() => setType("expense")}
          >
            Saída
          </button>
        </div>
        <button type="submit" className="submit-btn">
          Adicionar Registro
        </button>
      </form>

      <div className="transactions-list">
        <div className="list-header">
          <h3>Histórico</h3>
          {transactions.length > 0 && (
            <button onClick={exportJSON} className="export-btn">
              ⬇ Exportar JSON
            </button>
          )}
        </div>

        {transactions.length === 0 ? (
          <p className="empty-state">Nenhum registro encontrado.</p>
        ) : (
          transactions.map((t) => (
            <div key={t.id} className="glass-panel transaction-item">
              <div className="transaction-info">
                <strong>{t.description}</strong>
                <span className="date">
                  {new Date(t.date).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <div className="transaction-actions">
                <span
                  className={
                    t.type === "income" ? "text-income" : "text-expense"
                  }
                >
                  {t.type === "income" ? "+" : "-"} {formatCurrency(t.amount)}
                </span>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="delete-btn"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
