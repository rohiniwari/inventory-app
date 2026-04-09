
import React, { useState } from "react";
import { createRoot } from "react-dom/client";

const API_URL = "https://inventory-app-zs1y.onrender.com";

function App() {
  const [data, setData] = useState([]);

  const fetchInventory = async () => {
    const res = await fetch(`${API_URL}/inventory`);
    const json = await res.json();
    setData(json);
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2>Inventory Dashboard</h2>

      <button onClick={fetchInventory}>
        Load Inventory
      </button>

      <div style={{ marginTop: 20 }}>
        {data.length === 0 ? (
          <p>No data found</p>
        ) : (
          <table border="1" cellPadding="10">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {data.map(item => (
                <tr key={item.id}>
                  <td>{item.product_name}</td>
                  <td>₹{item.price}</td>
                  <td>{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
