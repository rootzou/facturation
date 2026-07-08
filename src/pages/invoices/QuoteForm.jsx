import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, Plus, Trash2, AlertTriangle } from 'lucide-react'

const emptyItem = { product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 19, discount_percent: 0 }

export default function QuoteForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])

  const [form, setForm] = useState({
    client_id: '',
    issue_date: new Date().toISOString().split('T')[0],
    valid_until: '',
    notes: '',
    terms: '',
  })
  const [items, setItems] = useState([{ ...emptyItem }])

  useEffect(() => {
    loadData()
    if (isEdit) {
      api.get(`/quotes/${id}`).then(res => {
        const q = res.data
        setForm({
          client_id: q.client_id || '',
          issue_date: q.issue_date || '',
          valid_until: q.valid_until || '',
          notes: q.notes || '',
          terms: q.terms || '',
        })
        if (q.items && q.items.length) {
          setItems(q.items.map(i => ({
            product_id: i.product_id || '',
            description: i.description || '',
            quantity: i.quantity,
            unit_price: i.unit_price,
            tax_rate: i.tax_rate,
            discount_percent: i.discount_percent || 0,
          })))
        }
      }).catch(() => { setError('Devis introuvable'); toast.error('Devis introuvable'); navigate('/quotes') })
        .finally(() => setLoading(false))
    }
  }, [id])

  const loadData = async () => {
    try {
      const [clientsRes, productsRes] = await Promise.all([
        api.get('/clients?limit=200'),
        api.get('/products?limit=200')
      ])
      const cRows = clientsRes?.data?.data ?? clientsRes?.data ?? []
      setClients(Array.isArray(cRows) ? cRows : [])
      const pRows = productsRes?.data?.data ?? productsRes?.data ?? []
      setProducts(Array.isArray(pRows) ? pRows : [])
    } catch (err) {
      console.error(err)
    }
  }

  const updateItem = (index, field, value) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }

    if (field === 'product_id' && value) {
      const product = products.find(p => p.id == value)
      if (product) {
        newItems[index].description = product.name
        newItems[index].unit_price = product.unit_price
        newItems[index].tax_rate = product.tax_rate
      }
    }

    setItems(newItems)
  }

  const addItem = () => setItems([...items, { ...emptyItem }])
  const removeItem = (index) => {
    if (items.length <= 1) return
    setItems(items.filter((_, i) => i !== index))
  }

  const calcTotals = () => {
    let subtotal = 0, tax = 0, discount = 0
    items.forEach(item => {
      const qty = Number(item.quantity) || 0
      const price = Number(item.unit_price) || 0
      const taxRate = Number(item.tax_rate) || 0
      const disc = Number(item.discount_percent) || 0
      const lineSub = qty * price
      const lineDisc = lineSub * disc / 100
      const lineAfter = lineSub - lineDisc
      const lineTax = lineAfter * taxRate / 100
      subtotal += lineSub
      discount += lineDisc
      tax += lineTax
    })
    const total = subtotal - discount + tax
    return { subtotal, discount, tax, total }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!items.length || !items[0].description) { toast.error('Ajouter au moins une ligne'); return }

    setSaving(true)
    try {
      const payload = {
        ...form,
        items: items.map(i => ({
          product_id: i.product_id || null,
          description: i.description,
          quantity: Number(i.quantity) || 1,
          unit_price: Number(i.unit_price) || 0,
          tax_rate: Number(i.tax_rate) || 0,
          discount_percent: Number(i.discount_percent) || 0,
        }))
      }

      if (isEdit) {
        await api.post(`/quotes/${id}/edit`, payload)
        toast.success('Devis mis a jour')
      } else {
        await api.post('/quotes/create', payload)
        toast.success('Devis cree')
      }
      navigate('/quotes')
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  const totals = calcTotals()

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/quotes')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouveau'} devis</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Client</label>
              <select className="input-field" value={form.client_id}
                onChange={e => setForm({ ...form, client_id: e.target.value })}>
                <option value="">Sans client</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.firstname || c.lastname ? `${c.firstname || ''} ${c.lastname || ''}`.trim() : c.company_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date d'emission *</label>
              <input type="date" className="input-field" value={form.issue_date}
                onChange={e => setForm({ ...form, issue_date: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Validite</label>
              <input type="date" className="input-field" value={form.valid_until}
                onChange={e => setForm({ ...form, valid_until: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-[var(--text-primary)]">Lignes du devis</h3>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs font-semibold text-[var(--text-muted)] uppercase">
                  <th className="pb-2 w-[200px]">Produit</th>
                  <th className="pb-2">Description</th>
                  <th className="pb-2 w-[80px] text-right">Qte</th>
                  <th className="pb-2 w-[110px] text-right">Prix unit.</th>
                  <th className="pb-2 w-[80px] text-right">TVA %</th>
                  <th className="pb-2 w-[80px] text-right">Remise %</th>
                  <th className="pb-2 w-[110px] text-right">Total</th>
                  <th className="pb-2 w-[40px]"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const qty = Number(item.quantity) || 0
                  const price = Number(item.unit_price) || 0
                  const disc = Number(item.discount_percent) || 0
                  const lineTotal = qty * price * (1 - disc / 100)
                  return (
                    <tr key={idx} className="border-b border-[var(--border)]">
                      <td className="py-2 pr-2">
                        <select className="input-field !py-1.5 text-sm" value={item.product_id}
                          onChange={e => updateItem(idx, 'product_id', e.target.value)}>
                          <option value="">Manuel</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({Number(p.unit_price).toFixed(2)})</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 pr-2">
                        <input className="input-field !py-1.5 text-sm" value={item.description}
                          onChange={e => updateItem(idx, 'description', e.target.value)} required />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="number" step="0.01" min="0.01" className="input-field !py-1.5 text-sm text-right"
                          value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="number" step="0.01" min="0" className="input-field !py-1.5 text-sm text-right"
                          value={item.unit_price} onChange={e => updateItem(idx, 'unit_price', e.target.value)} />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="number" step="0.01" min="0" className="input-field !py-1.5 text-sm text-right"
                          value={item.tax_rate} onChange={e => updateItem(idx, 'tax_rate', e.target.value)} />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="number" step="0.01" min="0" max="100" className="input-field !py-1.5 text-sm text-right"
                          value={item.discount_percent} onChange={e => updateItem(idx, 'discount_percent', e.target.value)} />
                      </td>
                      <td className="py-2 pr-2 text-right text-sm font-medium text-[var(--text-primary)]">
                        {lineTotal.toFixed(2)}
                      </td>
                      <td className="py-2">
                        <button type="button" onClick={() => removeItem(idx)}
                          className="p-1 text-red-400 hover:text-[#ef4444] rounded" disabled={items.length <= 1}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <button type="button" onClick={addItem}
            className="flex items-center gap-2 text-sm text-[#7c3aed] hover:text-blue-800 font-medium">
            <Plus className="w-4 h-4" /> Ajouter une ligne
          </button>

          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm py-1">
                <span className="text-[var(--text-muted)]">Sous-total</span>
                <span className="font-medium">{totals.subtotal.toFixed(2)} TND</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-sm py-1">
                  <span className="text-[var(--text-muted)]">Remise</span>
                  <span className="font-medium text-[#ef4444]">-{totals.discount.toFixed(2)} TND</span>
                </div>
              )}
              <div className="flex justify-between text-sm py-1">
                <span className="text-[var(--text-muted)]">TVA</span>
                <span className="font-medium">{totals.tax.toFixed(2)} TND</span>
              </div>
              <div className="flex justify-between py-2 border-t-2 border-[var(--border)]">
                <span className="font-bold">TOTAL TTC</span>
                <span className="text-lg font-bold text-[#7c3aed]">{totals.total.toFixed(2)} TND</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Notes</label>
              <textarea className="input-field" rows="2" value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Conditions</label>
              <textarea className="input-field" rows="2" value={form.terms}
                onChange={e => setForm({ ...form, terms: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/quotes')} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : (isEdit ? 'Mettre a jour' : 'Creer le devis')}
          </button>
        </div>
      </form>
    </div>
  )
}
