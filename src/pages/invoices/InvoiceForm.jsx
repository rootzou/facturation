import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Plus, Trash2, ArrowLeft, Save, AlertTriangle } from 'lucide-react'

export default function InvoiceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [clients, setClients] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    type: 'sale', client_id: '', supplier_id: '',
    issue_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    notes: '', terms: '', currency: 'TND',
    items: [{ product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 19, discount_percent: 0 }]
  })

  useEffect(() => {
    let cancelled = false

    const loadData = async () => {
      try {
        const [cRes, sRes, pRes] = await Promise.all([
          api.get('/clients?limit=100'),
          api.get('/suppliers?limit=100'),
          api.get('/products?limit=100')
        ])

        if (cancelled) return

        const clientData = cRes?.data?.data ?? cRes?.data ?? []
        const supplierData = sRes?.data?.data ?? sRes?.data ?? []
        const productData = pRes?.data?.data ?? pRes?.data ?? []

        setClients(Array.isArray(clientData) ? clientData : [])
        setSuppliers(Array.isArray(supplierData) ? supplierData : [])
        setProducts(Array.isArray(productData) ? productData : [])

        if (isEdit) {
          try {
            const invRes = await api.get(`/invoices/${id}`)
            if (cancelled) return

            const inv = invRes?.data ?? invRes
            if (!inv || !inv.id) {
              toast.error('Facture introuvable')
              navigate('/invoices')
              return
            }

            setForm({
              type: inv.type || 'sale',
              client_id: inv.client_id || '',
              supplier_id: inv.supplier_id || '',
              issue_date: inv.issue_date || new Date().toISOString().split('T')[0],
              due_date: inv.due_date || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
              notes: inv.notes || '',
              terms: inv.terms || '',
              currency: inv.currency || 'TND',
              items: Array.isArray(inv.items) && inv.items.length > 0
                ? inv.items.map(i => ({
                    product_id: i.product_id ?? '',
                    description: i.description || '',
                    quantity: Number(i.quantity) || 1,
                    unit_price: Number(i.unit_price) || 0,
                    tax_rate: Number(i.tax_rate) || 19,
                    discount_percent: Number(i.discount_percent) || 0
                  }))
                : [{ product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 19, discount_percent: 0 }]
            })
          } catch (err) {
            const message = 'Erreur lors du chargement de la facture'
            setError(message)
            toast.error(message)
          }
        }
      } catch (err) {
        if (!cancelled) {
          const message = 'Erreur lors du chargement des donnees'
          setError(message)
          toast.error(message)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadData()
    return () => { cancelled = true }
  }, [id, isEdit, navigate])

  const addItem = () => setForm({
    ...form,
    items: [...form.items, { product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 19, discount_percent: 0 }]
  })

  const removeItem = (idx) => {
    if (form.items.length === 1) return
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })
  }

  const updateItem = (idx, field, value) => {
    const items = [...form.items]
    items[idx] = { ...items[idx], [field]: value }
    setForm({ ...form, items })
  }

  const selectProduct = (idx, productId) => {
    if (!productId) {
      const items = [...form.items]
      items[idx] = { ...items[idx], product_id: '', description: '', unit_price: 0, tax_rate: 19 }
      setForm({ ...form, items })
      return
    }
    const product = products.find(p => String(p.id) === String(productId))
    if (product) {
      const items = [...form.items]
      items[idx] = {
        ...items[idx],
        product_id: product.id,
        description: product.name || '',
        unit_price: Number(product.unit_price) || 0,
        tax_rate: Number(product.tax_rate) || 19
      }
      setForm({ ...form, items })
    }
  }

  const calcSubtotal = (item) => (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
  const calcDiscount = (item) => calcSubtotal(item) * ((Number(item.discount_percent) || 0) / 100)
  const calcTax = (item) => (calcSubtotal(item) - calcDiscount(item)) * ((Number(item.tax_rate) || 0) / 100)
  const calcTotal = (item) => calcSubtotal(item) - calcDiscount(item) + calcTax(item)

  const totals = form.items.reduce((acc, item) => ({
    subtotal: acc.subtotal + calcSubtotal(item),
    discount: acc.discount + calcDiscount(item),
    tax: acc.tax + calcTax(item),
    total: acc.total + calcTotal(item)
  }), { subtotal: 0, discount: 0, tax: 0, total: 0 })

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (form.type === 'purchase' ? !form.supplier_id : !form.client_id) {
      toast.error(`Selectionnez un ${form.type === 'purchase' ? 'fournisseur' : 'client'}`)
      return
    }

    if (form.items.length === 0) {
      toast.error('Ajoutez au moins un article')
      return
    }

    if (form.items.some(i => !i.description || !i.description.trim())) {
      toast.error('Tous les articles doivent avoir une description')
      return
    }

    setSaving(true)
    try {
      const payload = {
        ...form,
        client_id: form.client_id || null,
        supplier_id: form.supplier_id || null,
        items: form.items.map(item => ({
          product_id: item.product_id || null,
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unit_price: Number(item.unit_price) || 0,
          tax_rate: Number(item.tax_rate) || 19,
          discount_percent: Number(item.discount_percent) || 0
        }))
      }

      if (isEdit) {
        await api.post(`/invoices/${id}/edit`, payload)
        toast.success('Facture mise a jour')
      } else {
        await api.post('/invoices/create', payload)
        toast.success('Facture creee')
      }
      navigate('/invoices')
    } catch (err) {
      toast.error(err?.message || 'Erreur lors de l\'enregistrement')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/invoices')} className="p-2 hover:bg-[var(--surface2)] rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <h1 className="text-xl font-bold">Facture</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le formulaire</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/invoices')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouvelle'} facture</h1>
          {isEdit && <p className="text-sm text-[var(--text-muted)]">Modification de la facture en cours</p>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card">
          <h3 className="font-semibold mb-4">Informations generales</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select className="input-field" value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value, client_id: '', supplier_id: '' })}>
                <option value="sale">Vente (entree)</option>
                <option value="purchase">Achat (sortie)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {form.type === 'purchase' ? 'Fournisseur' : 'Client'} *
              </label>
              {form.type === 'purchase' ? (
                <select className="input-field" value={form.supplier_id}
                  onChange={e => setForm({ ...form, supplier_id: e.target.value })} required>
                  <option value="">Selectionner un fournisseur</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              ) : (
                <select className="input-field" value={form.client_id}
                  onChange={e => setForm({ ...form, client_id: e.target.value })} required>
                  <option value="">Selectionner un client</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.firstname} {c.lastname} {c.company_name ? `- ${c.company_name}` : ''}</option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date d'emission</label>
              <input type="date" className="input-field" value={form.issue_date}
                onChange={e => setForm({ ...form, issue_date: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date d'echeance</label>
              <input type="date" className="input-field" value={form.due_date}
                onChange={e => setForm({ ...form, due_date: e.target.value })} required />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Articles</h3>
            <button type="button" onClick={addItem} className="btn-secondary text-sm flex items-center gap-1">
              <Plus className="w-3 h-3" /> Ajouter un article
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-[var(--text-muted)]">
                  <th className="pb-2">Produit / Description</th>
                  <th className="pb-2 w-20">Qte</th>
                  <th className="pb-2 w-28">Prix unit.</th>
                  <th className="pb-2 w-20">TVA %</th>
                  <th className="pb-2 w-20">Remise %</th>
                  <th className="pb-2 w-28 text-right">Total</th>
                  <th className="pb-2 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-[var(--border)]">
                    <td className="py-2">
                      <div className="flex gap-2">
                        <select className="input-field text-sm py-1 w-40" value={item.product_id}
                          onChange={e => selectProduct(idx, e.target.value)}>
                          <option value="">-- Produit --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({Number(p.unit_price).toFixed(2)} TND)
                            </option>
                          ))}
                        </select>
                        <input className="input-field text-sm py-1 flex-1" placeholder="Description de l'article"
                          value={item.description}
                          onChange={e => updateItem(idx, 'description', e.target.value)} required />
                      </div>
                    </td>
                    <td className="py-2">
                      <input type="number" className="input-field text-sm py-1 w-20" min="0.01" step="0.01"
                        value={item.quantity}
                        onChange={e => updateItem(idx, 'quantity', e.target.value)} required />
                    </td>
                    <td className="py-2">
                      <input type="number" className="input-field text-sm py-1 w-28" min="0" step="0.001"
                        value={item.unit_price}
                        onChange={e => updateItem(idx, 'unit_price', e.target.value)} required />
                    </td>
                    <td className="py-2">
                      <input type="number" className="input-field text-sm py-1 w-20" min="0" max="100" step="0.01"
                        value={item.tax_rate}
                        onChange={e => updateItem(idx, 'tax_rate', e.target.value)} />
                    </td>
                    <td className="py-2">
                      <input type="number" className="input-field text-sm py-1 w-20" min="0" max="100" step="0.01"
                        value={item.discount_percent}
                        onChange={e => updateItem(idx, 'discount_percent', e.target.value)} />
                    </td>
                    <td className="py-2 text-right font-medium">{calcTotal(item).toFixed(2)}</td>
                    <td className="py-2">
                      <button type="button" onClick={() => removeItem(idx)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                        disabled={form.items.length <= 1}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {form.items.length === 0 && (
            <div className="text-center py-8 text-[var(--text-subtle)]">
              <p>Aucun article. Cliquez sur "Ajouter un article".</p>
            </div>
          )}

          <div className="border-t pt-4 mt-4 space-y-1 text-right">
            <p className="text-sm text-[var(--text-muted)]">Sous-total: <span className="font-medium">{totals.subtotal.toFixed(2)} TND</span></p>
            <p className="text-sm text-[var(--text-muted)]">Remise: <span className="font-medium">-{totals.discount.toFixed(2)} TND</span></p>
            <p className="text-sm text-[var(--text-muted)]">TVA: <span className="font-medium">{totals.tax.toFixed(2)} TND</span></p>
            <p className="text-lg font-bold">Total: {totals.total.toFixed(2)} TND</p>
          </div>
        </div>

        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Notes</label>
              <textarea className="input-field" rows="3" value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Notes internes (optionnel)" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Conditions</label>
              <textarea className="input-field" rows="3" value={form.terms}
                onChange={e => setForm({ ...form, terms: e.target.value })}
                placeholder="Conditions de paiement (optionnel)" />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/invoices')} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : (isEdit ? 'Mettre a jour' : 'Creer la facture')}
          </button>
        </div>
      </form>
    </div>
  )
}
