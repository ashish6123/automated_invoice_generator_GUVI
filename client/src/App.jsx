
import React, { useEffect, useMemo, useState } from 'react'

const emptyInvoice = {
  invoiceNumber: '',
  issueDate: '',
  dueDate: '',
  billFrom: { name: '', address: '', email: '', phone: '' },
  billTo: { name: '', address: '', email: '', phone: '' },
  items: [{ description: '', quantity: 1, unitPrice: 0 }],
  gstRate: 18,
  status: 'UNPAID',
  notes: ''
}

async function api(path, options={}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options })
  if (!res.ok) throw new Error((await res.json()).error || 'Request failed')
  return res.headers.get('content-type')?.includes('application/pdf') ? res : res.json()
}

export default function App() {
  const [invoice, setInvoice] = useState(emptyInvoice)
  const [invoices, setInvoices] = useState([])
  const [emailTo, setEmailTo] = useState('')

  const subTotal = useMemo(() => invoice.items.reduce((s, it) => s + (Number(it.quantity||0) * Number(it.unitPrice||0)), 0), [invoice.items])
  const gst = useMemo(() => subTotal * (Number(invoice.gstRate)/100), [subTotal, invoice.gstRate])
  const total = useMemo(() => subTotal + gst, [subTotal, gst])

  const refresh = async () => setInvoices(await api('/api/invoices'))

  useEffect(() => { refresh() }, [])

  const addItem = () => setInvoice(v => ({ ...v, items: [...v.items, { description: '', quantity: 1, unitPrice: 0 }] }))
  const removeItem = (idx) => setInvoice(v => ({ ...v, items: v.items.filter((_, i) => i !== idx) }))

  const save = async () => {
    if (!invoice.invoiceNumber) invoice.invoiceNumber = Date.now().toString()
    const res = await api('/api/invoices', { method: 'POST', body: JSON.stringify(invoice) })
    await refresh()
    alert('Saved invoice ' + res.id)
  }

  const downloadPdf = async (id) => {
    const res = await fetch(`/api/invoices/${id}/pdf`)
    if (!res.ok) return alert('Failed to download')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const filename = res.headers.get('Content-Disposition')?.match(/filename="(.+)"/)?.[1] || 'invoice.pdf'
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const emailPdf = async (id) => {
    if (!emailTo) return alert('Enter recipient email first')
    await api(`/api/invoices/${id}/email`, { method: 'POST', body: JSON.stringify({ to: emailTo }) })
    alert('Email sent (if SMTP is configured)')
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Automated Invoice Generator</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow p-4">
          <h2 className="font-semibold mb-3">Invoice Details</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-1">
              <span className="text-sm text-gray-600">Invoice #</span>
              <input className="w-full border rounded p-2" value={invoice.invoiceNumber} onChange={e=>setInvoice({...invoice, invoiceNumber: e.target.value})}/>
            </label>
            <label className="col-span-1">
              <span className="text-sm text-gray-600">GST %</span>
              <input type="number" className="w-full border rounded p-2" value={invoice.gstRate} onChange={e=>setInvoice({...invoice, gstRate: Number(e.target.value)})}/>
            </label>
            <label>
              <span className="text-sm text-gray-600">Issue Date</span>
              <input type="date" className="w-full border rounded p-2" value={invoice.issueDate} onChange={e=>setInvoice({...invoice, issueDate: e.target.value})}/>
            </label>
            <label>
              <span className="text-sm text-gray-600">Due Date</span>
              <input type="date" className="w-full border rounded p-2" value={invoice.dueDate} onChange={e=>setInvoice({...invoice, dueDate: e.target.value})}/>
            </label>
            <label className="col-span-2">
              <span className="text-sm text-gray-600">Status</span>
              <select className="w-full border rounded p-2" value={invoice.status} onChange={e=>setInvoice({...invoice, status: e.target.value})}>
                <option>UNPAID</option>
                <option>PAID</option>
                <option>PENDING</option>
                <option>OVERDUE</option>
              </select>
            </label>
          </div>

          <h3 className="font-semibold mt-4">From</h3>
          <div className="grid grid-cols-2 gap-3">
            <input className="border rounded p-2" placeholder="Your/Company Name" value={invoice.billFrom.name} onChange={e=>setInvoice({...invoice, billFrom:{...invoice.billFrom, name:e.target.value}})}/>
            <input className="border rounded p-2" placeholder="Email" value={invoice.billFrom.email} onChange={e=>setInvoice({...invoice, billFrom:{...invoice.billFrom, email:e.target.value}})}/>
            <input className="col-span-2 border rounded p-2" placeholder="Address" value={invoice.billFrom.address} onChange={e=>setInvoice({...invoice, billFrom:{...invoice.billFrom, address:e.target.value}})}/>
            <input className="border rounded p-2" placeholder="Phone" value={invoice.billFrom.phone} onChange={e=>setInvoice({...invoice, billFrom:{...invoice.billFrom, phone:e.target.value}})}/>
          </div>

          <h3 className="font-semibold mt-4">Bill To</h3>
          <div className="grid grid-cols-2 gap-3">
            <input className="border rounded p-2" placeholder="Client Name" value={invoice.billTo.name} onChange={e=>setInvoice({...invoice, billTo:{...invoice.billTo, name:e.target.value}})}/>
            <input className="border rounded p-2" placeholder="Email" value={invoice.billTo.email} onChange={e=>setInvoice({...invoice, billTo:{...invoice.billTo, email:e.target.value}})}/>
            <input className="col-span-2 border rounded p-2" placeholder="Address" value={invoice.billTo.address} onChange={e=>setInvoice({...invoice, billTo:{...invoice.billTo, address:e.target.value}})}/>
            <input className="border rounded p-2" placeholder="Phone" value={invoice.billTo.phone} onChange={e=>setInvoice({...invoice, billTo:{...invoice.billTo, phone:e.target.value}})}/>
          </div>

          <h3 className="font-semibold mt-4">Items</h3>
          <div className="space-y-2">
            {invoice.items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input className="col-span-6 border rounded p-2" placeholder="Description" value={it.description} onChange={e=>{
                  const items = [...invoice.items]; items[idx].description = e.target.value; setInvoice({...invoice, items})
                }}/>
                <input type="number" className="col-span-2 border rounded p-2" placeholder="Qty" value={it.quantity} onChange={e=>{
                  const items = [...invoice.items]; items[idx].quantity = Number(e.target.value); setInvoice({...invoice, items})
                }}/>
                <input type="number" className="col-span-2 border rounded p-2" placeholder="Unit Price" value={it.unitPrice} onChange={e=>{
                  const items = [...invoice.items]; items[idx].unitPrice = Number(e.target.value); setInvoice({...invoice, items})
                }}/>
                <div className="col-span-1 text-right">{(Number(it.quantity||0)*Number(it.unitPrice||0)).toFixed(2)}</div>
                <button className="col-span-1 text-red-600" onClick={()=>removeItem(idx)}>✕</button>
              </div>
            ))}
            <button className="text-sm text-blue-600" onClick={addItem}>+ Add Item</button>
          </div>

          <label className="block mt-4">
            <span className="text-sm text-gray-600">Notes</span>
            <textarea className="w-full border rounded p-2" rows={3} value={invoice.notes} onChange={e=>setInvoice({...invoice, notes:e.target.value})}></textarea>
          </label>

          <div className="mt-4 flex gap-2">
            <button className="bg-gray-900 text-white rounded px-4 py-2" onClick={save}>Save Invoice</button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4">
          <h2 className="font-semibold mb-3">Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between"><span>Subtotal</span><span>{subTotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>GST ({invoice.gstRate}%)</span><span>{gst.toFixed(2)}</span></div>
            <div className="flex justify-between font-semibold"><span>Total</span><span>{total.toFixed(2)}</span></div>
          </div>

          <div className="mt-6">
            <h3 className="font-semibold mb-2">Saved Invoices</h3>
            <div className="space-y-2">
              {invoices.map(inv => (
                <div key={inv.id} className="border rounded p-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{inv.data.invoiceNumber}</div>
                    <div className="text-sm text-gray-600">{inv.data.billTo?.name} • {inv.status}</div>
                  </div>
                  <div className="flex gap-2 items-center">
                    <input className="border rounded p-1" placeholder="email@example.com" value={emailTo} onChange={e=>setEmailTo(e.target.value)} />
                    <button className="border rounded px-3 py-1" onClick={()=>downloadPdf(inv.id)}>Download PDF</button>
                    <button className="border rounded px-3 py-1" onClick={()=>emailPdf(inv.id)}>Email PDF</button>
                  </div>
                </div>
              ))}
              {invoices.length === 0 && <div className="text-sm text-gray-500">No invoices yet.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
