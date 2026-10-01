
import supabase from "@/lib/supabase";
import { table } from "console";
import { use } from "react";
import Form from "../components/form";
import AddProductForm from "../add/page";


export default async function ProductsPage() {

  const { data, error } = await supabase
    .from("products")
    .select("*");

  if (error) {
    console.log(error);
    return <p>Failed to retrieve products.</p>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        <AddProductForm />
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {data.map((product) => (
                    <tr key={product.id}>
                        <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap">RM {product.price}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{product.description}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );
}