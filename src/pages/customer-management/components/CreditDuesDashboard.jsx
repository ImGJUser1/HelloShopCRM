import React from 'react';

const CreditDuesDashboard = ({ customers, onSelectCustomer }) => {
  // Customers with credit enabled and unpaid dues
  const dueCustomers = customers.filter(c => c.creditEnabled && c.creditLedger.some(cl => !cl.isPaid));
  
  const totalDue = (c) => c.creditLedger.filter(cl => !cl.isPaid).reduce((sum, e) => sum + e.amount, 0);

  if (dueCustomers.length === 0) {
    return <p className="text-muted-foreground">No outstanding credit dues.</p>;
  }

  return (
    <div>
      <h3 className="text-xl font-bold mb-4">Customer Credit Dues</h3>
      <table className="w-full table-auto border border-border rounded">
        <thead className="bg-muted">
          <tr>
            <th className="border border-border px-4 py-2 text-left">Customer</th>
            <th className="border border-border px-4 py-2 text-right">Total Due</th>
            <th className="border border-border px-4 py-2 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {dueCustomers.map(c => (
            <tr key={c.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => onSelectCustomer(c.id)}>
              <td className="border border-border px-4 py-2">{c.name}</td>
              <td className="border border-border px-4 py-2 text-right">₹{totalDue(c)}</td>
              <td className="border border-border px-4 py-2 text-center">
                <button className="text-primary underline">View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CreditDuesDashboard;
