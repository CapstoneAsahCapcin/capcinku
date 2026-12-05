import { useState } from "react";
import Ringkasan from "./Ringkasan";
import Peramalan from "./Peramalan";
import Stok from "./Stok";
import KelolaAkun from "./KelolaAkun";
import { INITIAL_ACCOUNTS, INITIAL_LOGS, INITIAL_PRODUCTS } from "./adminData";

export default function AdminDashboard({
  activeTab = "ringkasan",
  onTabChange,
}) {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [mutationLogs, setMutationLogs] = useState(INITIAL_LOGS);
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);

  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-24 lg:pb-10 font-sans text-slate-800">
      {activeTab === "ringkasan" && <Ringkasan onTabChange={onTabChange} />}
      {activeTab === "peramalan" && <Peramalan />}
      {activeTab === "stok" && (
        <Stok
          products={products}
          setProducts={setProducts}
          mutationLogs={mutationLogs}
          setMutationLogs={setMutationLogs}
        />
      )}
      {activeTab === "kelola" && (
        <KelolaAkun accounts={accounts} setAccounts={setAccounts} />
      )}
    </main>
  );
}
