"use client";

import { useState } from "react";
import supabase from "@/lib/supabase";

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AddProductForm() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("products")
      .insert({
        name: name.trim(),
        slug: slugify(name),
        category_id: category ? Number(category) : null,
        description: description.trim() || null,
        price: Number(price),
        stock: Number(stock),
        status: "active",
      });

    setLoading(false);

    if (error) {
      console.error(error);
      setMessage(`Failed to add product: ${error.message}`);
      return;
    }

    setMessage("Product added successfully!");

    // Clear form
    setName("");
    setCategory("");
    setDescription("");
    setPrice("");
    setStock("");
  }

  return (
    <form onSubmit={handleSubmit}>

      <div>
        <label>Product Name</label>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter product name"
          required
        />
      </div>

      <div>
        <label>Category</label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">Select a category</option>
          <option value="1">Shoes</option>
          <option value="2">Shirts</option>
          <option value="3">Electronics</option>
        </select>
      </div>

      <div>
        <label>Description</label>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter product description"
          required
        />
      </div>

      <div>
        <label>Price</label>

        <input
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0.00"
          required
        />
      </div>

      <div>
        <label>Stock</label>

        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="0"
          required
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Adding..." : "Add Product"}
      </button>

      {message && <p>{message}</p>}

    </form>
  );
}
