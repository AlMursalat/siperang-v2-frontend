import { useEffect, useState, useCallback } from "react";
import axios from "axios";

import {
  Search,
  User,
  UserPlus,
  Package,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function SelfBorrow() {

  // ========================================
  // STATE
  // ========================================
  const [borrowType, setBorrowType] = useState("old");

  const [borrowers, setBorrowers] = useState([]);
  const [products, setProducts] = useState([]);

  const [borrowerSearch, setBorrowerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  const [selectedBorrower, setSelectedBorrower] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [loadingBorrowers, setLoadingBorrowers] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [success, setSuccess] = useState(false);

  // ========================================
  // FORM
  // ========================================
  const [form, setForm] = useState({
    name: "",
    phone: "",
    institution: "",
    quantity: 1,
    purpose: "",
  });

  // ========================================
  // API URL
  // ========================================
  const API_URL = import.meta.env.VITE_API_URL;

  // ========================================
  // FETCH BORROWERS
  // ========================================
  const fetchBorrowers = useCallback(async () => {
    try {
      setLoadingBorrowers(true);

      const res = await axios.get(
        `${API_URL}/api/borrowers/search?search=${borrowerSearch}`
      );

      setBorrowers(res.data.data || []);

    } catch (err) {
      console.log(err);

    } finally {
      setLoadingBorrowers(false);
    }
  }, [API_URL, borrowerSearch]);

  // ========================================
  // FETCH PRODUCTS
  // ========================================
  const fetchProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);

      const res = await axios.get(
        `${API_URL}/api/products/search?search=${productSearch}`
      );

      setProducts(res.data.data || []);

    } catch (err) {
      console.log(err);

    } finally {
      setLoadingProducts(false);
    }
  }, [API_URL, productSearch]);

  // ========================================
  // SEARCH BORROWERS
  // ========================================
  useEffect(() => {
    if (borrowType !== "old") return;

    const delayDebounce = setTimeout(() => {
      fetchBorrowers();
    }, 300);

    return () => clearTimeout(delayDebounce);

  }, [borrowerSearch, borrowType, fetchBorrowers]);

  // ========================================
  // SEARCH PRODUCTS
  // ========================================
  useEffect(() => {

    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(delayDebounce);

  }, [productSearch, fetchProducts]);

  // ========================================
  // SELECT BORROWER
  // ========================================
  const handleSelectBorrower = (item) => {
    setSelectedBorrower(item);

    setForm((prev) => ({
      ...prev,
      name: item.name,
      phone: item.phone,
      institution: item.institution,
    }));
  };

  // ========================================
  // SELECT PRODUCT
  // ========================================
  const handleSelectProduct = (item) => {
    setSelectedProduct(item);
  };

  // ========================================
  // SUBMIT
  // ========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct) {
      return alert("Pilih barang terlebih dahulu");
    }

    try {
      setSubmitting(true);

      await axios.post(
        `${API_URL}/api/self-borrow`,
        {
          name: form.name,
          phone: form.phone,
          institution: form.institution,

          product_id: selectedProduct.id,
          quantity: form.quantity,

          purpose: form.purpose,
        }
      );

      setSuccess(true);

      // RESET FORM
      setForm({
        name: "",
        phone: "",
        institution: "",
        quantity: 1,
        purpose: "",
      });

      // RESET STATE
      setSelectedBorrower(null);
      setSelectedProduct(null);

      setBorrowerSearch("");
      setProductSearch("");

      // HIDE SUCCESS
      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (err) {
      console.log(err);

      alert(
        err?.response?.data?.message ||
        "Terjadi kesalahan"
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-6 md:py-10 px-4">

      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">

        {/* HEADER */}
        <div className="bg-blue-600 text-white p-6 md:p-8">

          <h1 className="text-2xl md:text-3xl font-bold">
            SIPERANG
          </h1>

          <p className="mt-2 text-blue-100 text-sm md:text-base">
            Sistem Peminjaman Barang Mandiri
          </p>

        </div>

        {/* CONTENT */}
        <div className="p-5 md:p-8">

          {/* SUCCESS */}
          {success && (
            <div className="mb-6 bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-2xl flex items-center gap-2">

              <CheckCircle2 size={20} />

              <span>
                Peminjaman berhasil diajukan
              </span>

            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-8"
          >

            {/* PILIH USER */}
            <div>

              <h2 className="text-lg md:text-xl font-bold mb-4">
                Pilih Jenis Peminjam
              </h2>

              <div className="grid md:grid-cols-2 gap-4">

                {/* USER LAMA */}
                <button
                  type="button"
                  onClick={() => {
                    setBorrowType("old");
                    setSelectedBorrower(null);
                  }}
                  className={`rounded-2xl border p-5 text-left transition ${
                    borrowType === "old"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                >

                  <div className="flex items-center gap-3 mb-2">

                    <User className="text-blue-600" />

                    <h3 className="font-semibold">
                      User Lama
                    </h3>

                  </div>

                  <p className="text-sm text-gray-500">
                    Pernah meminjam sebelumnya
                  </p>

                </button>

                {/* USER BARU */}
                <button
                  type="button"
                  onClick={() => {
                    setBorrowType("new");

                    setSelectedBorrower(null);

                    setForm({
                      name: "",
                      phone: "",
                      institution: "",
                      quantity: 1,
                      purpose: "",
                    });
                  }}
                  className={`rounded-2xl border p-5 text-left transition ${
                    borrowType === "new"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                >

                  <div className="flex items-center gap-3 mb-2">

                    <UserPlus className="text-green-600" />

                    <h3 className="font-semibold">
                      User Baru
                    </h3>

                  </div>

                  <p className="text-sm text-gray-500">
                    Belum pernah terdaftar
                  </p>

                </button>

              </div>
            </div>

            {/* USER LAMA SEARCH */}
            {borrowType === "old" && (
              <div className="space-y-4">

                <div className="relative">

                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    placeholder="Cari nama atau nomor HP"
                    value={borrowerSearch}
                    onChange={(e) =>
                      setBorrowerSearch(e.target.value)
                    }
                    className="w-full border rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                {loadingBorrowers ? (
                  <div className="flex items-center gap-2 text-gray-500">

                    <Loader2
                      className="animate-spin"
                      size={18}
                    />

                    <span>
                      Mencari peminjam...
                    </span>

                  </div>

                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">

                    {borrowers.length > 0 ? (
                      borrowers.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            handleSelectBorrower(item)
                          }
                          className={`w-full border rounded-2xl p-4 text-left transition ${
                            selectedBorrower?.id === item.id
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-blue-500 hover:bg-blue-50"
                          }`}
                        >

                          <h3 className="font-semibold text-lg">
                            {item.name}
                          </h3>

                          <p className="text-sm text-gray-500">
                            {item.phone}
                          </p>

                          <p className="text-sm text-gray-500">
                            {item.institution}
                          </p>

                        </button>
                      ))
                    ) : (
                      <div className="text-sm text-gray-500 border rounded-2xl p-4">
                        Tidak ada data peminjam
                      </div>
                    )}

                  </div>
                )}

              </div>
            )}

            {/* FORM USER */}
            <div className="grid md:grid-cols-3 gap-4">

              <input
                type="text"
                placeholder="Nama"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                className="border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

              <input
                type="text"
                placeholder="Nomor HP"
                value={form.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phone: e.target.value,
                  })
                }
                className="border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

              <input
                type="text"
                placeholder="Instansi"
                value={form.institution}
                onChange={(e) =>
                  setForm({
                    ...form,
                    institution: e.target.value,
                  })
                }
                className="border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

            </div>

            {/* PRODUCT */}
            <div>

              <h2 className="text-lg md:text-xl font-bold mb-4">
                Pilih Barang
              </h2>

              <div className="relative mb-4">

                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Cari barang..."
                  value={productSearch}
                  onChange={(e) =>
                    setProductSearch(e.target.value)
                  }
                  className="w-full border rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

              {loadingProducts ? (
                <div className="flex items-center gap-2 text-gray-500">

                  <Loader2
                    className="animate-spin"
                    size={18}
                  />

                  <span>
                    Mencari barang...
                  </span>

                </div>

              ) : (
                <div className="grid md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">

                  {products.length > 0 ? (
                    products.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          handleSelectProduct(item)
                        }
                        className={`border rounded-2xl p-5 text-left transition ${
                          selectedProduct?.id === item.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-400"
                        }`}
                      >

                        <div className="flex items-start justify-between gap-3">

                          <div>

                            <h3 className="font-bold text-lg">
                              {item.name}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                              Lokasi: {item.location}
                            </p>

                          </div>

                          <Package className="text-blue-600" />

                        </div>

                        <div className="mt-4 flex items-center justify-between text-sm">

                          <span>
                            Stok: {item.stock}
                          </span>

                          <span>
                            Kondisi: {item.condition}
                          </span>

                        </div>

                      </button>
                    ))
                  ) : (
                    <div className="border rounded-2xl p-4 text-sm text-gray-500">
                      Barang tidak ditemukan
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* QUANTITY */}
            <div>

              <label className="block font-semibold mb-2">
                Jumlah
              </label>

              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quantity: Number(e.target.value),
                  })
                }
                className="w-full border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

            </div>

            {/* PURPOSE */}
            <div>

              <label className="block font-semibold mb-2">
                Keperluan
              </label>

              <textarea
                rows="4"
                placeholder="Digunakan untuk..."
                value={form.purpose}
                onChange={(e) =>
                  setForm({
                    ...form,
                    purpose: e.target.value,
                  })
                }
                className="w-full border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-4 font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
            >

              {submitting ? (
                <>
                  <Loader2
                    className="animate-spin"
                    size={18}
                  />

                  Memproses...
                </>
              ) : (
                "Ajukan Peminjaman"
              )}

            </button>

          </form>
        </div>
      </div>
    </div>
  );
}