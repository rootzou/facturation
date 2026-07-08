import { Fragment, useEffect, useState } from 'react'
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  X,
  Save,
  Search,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

const emptyForm = {
  name: '',
  reference: '',
  description: '',
  type: 'product',
  unit_price: '',
  tax_rate: '19',
  unit: 'piece',
  stock_quantity: '',
  active: true,
}

const TYPE_OPTIONS = [
  { value: 'product', label: 'Produit' },
  { value: 'service', label: 'Service' },
]

const UNIT_OPTIONS = ['piece', 'kg', 'litre', 'heure', 'jour', 'mois', 'annee', 'm2', 'unite']

const defaultFilters = {
  searchInput: '',
  searchTerm: '',
  type: '',
  stockStatus: '',
  minPrice: 0,
  maxPrice: 10000,
  sortBy: 'created_at',
  sortDir: 'DESC',
  pageSize: 10,
  currentPage: 1,
}

const PRICE_STEP = 10
const PRICE_MIN = 0
const PRICE_MAX = 10000

function PriceRangeSlider({ min, max, onChange }) {
  const [localMin, setLocalMin] = useState(min)
  const [localMax, setLocalMax] = useState(max)

  useEffect(() => {
    setLocalMin(min)
    setLocalMax(max)
  }, [min, max])

  const handleMinChange = (e) => {
    const val = Math.min(Number(e.target.value), localMax - PRICE_STEP)
    setLocalMin(val)
    onChange('minPrice', val)
  }

  const handleMaxChange = (e) => {
    const val = Math.max(Number(e.target.value), localMin + PRICE_STEP)
    setLocalMax(val)
    onChange('maxPrice', val)
  }

  const minPercent = ((localMin - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100
  const maxPercent = ((localMax - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[var(--text-subtle)] whitespace-nowrap">{localMin.toLocaleString('fr-FR')}</span>
      <div className="relative h-5 flex-1 flex items-center">
        <div className="absolute w-full h-1 bg-[var(--border)] rounded-full" />
        <div
          className="absolute h-1 bg-blue-500 rounded-full"
          style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
        />
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={localMin}
          onChange={handleMinChange}
          className="price-slider-input absolute w-full"
          style={{ zIndex: localMin > PRICE_MAX - 100 ? 5 : 3 }}
        />
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={localMax}
          onChange={handleMaxChange}
          className="price-slider-input absolute w-full"
          style={{ zIndex: 4 }}
        />
      </div>
      <span className="text-xs text-[var(--text-subtle)] whitespace-nowrap">{localMax.toLocaleString('fr-FR')} TND</span>
    </div>
  )
}

export default function ProductsList() {
  const { hasModule } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState(defaultFilters)

  useEffect(() => {
    if (!hasModule('invoices')) {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => ({
        ...prev,
        searchTerm: prev.searchInput.trim(),
        currentPage: 1,
      }))
    }, 350)

    return () => clearTimeout(timer)
  }, [filters.searchInput])

  useEffect(() => {
    if (!hasModule('invoices')) return
    loadProducts()
  }, [
    filters.searchTerm,
    filters.type,
    filters.stockStatus,
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy,
    filters.sortDir,
    filters.pageSize,
    filters.currentPage,
  ])

  if (!hasModule('invoices')) {
    return (
      <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6 text-yellow-900">
        <h1 className="text-2xl font-bold">Produits & Services</h1>
        <p className="mt-2 text-sm">
          L'acces a ce module est desactive pour votre abonnement.
        </p>
      </div>
    )
  }

  const normalizeProducts = (res) => {
    const payload = res?.data ?? res
    const rows = payload?.data?.data ?? payload?.data ?? payload?.products ?? payload?.products?.data ?? []
    if (Array.isArray(rows)) return rows
    return []
  }

  const normalizeTotal = (res) => {
    const payload = res?.data ?? res
    return Number(payload?.data?.total ?? payload?.total ?? 0)
  }

  const buildQuery = () => {
    const params = new URLSearchParams()
    params.set('limit', String(filters.pageSize))
    params.set('offset', String((filters.currentPage - 1) * filters.pageSize))
    params.set('sort', filters.sortBy)
    params.set('dir', filters.sortDir)

    if (filters.searchTerm) params.set('search', filters.searchTerm)
    if (filters.type) params.set('type', filters.type)
    if (filters.stockStatus) params.set('stock_status', filters.stockStatus)
    if (filters.minPrice > PRICE_MIN) params.set('min_price', String(filters.minPrice))
    if (filters.maxPrice < PRICE_MAX) params.set('max_price', String(filters.maxPrice))

    return params.toString()
  }

  const loadProducts = async () => {
    setLoading(true)
    setError('')

    try {
      const res = await api.get(`/products?${buildQuery()}`)
      setProducts(normalizeProducts(res))
      setTotal(normalizeTotal(res))
      setSelectedProduct(null)
    } catch (err) {
      const message = err?.message || 'Erreur lors du chargement des produits'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditingProduct(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (product) => {
    setEditingProduct(product)
    setForm({
      name: product.name || '',
      reference: product.reference || '',
      description: product.description || '',
      type: product.type || 'product',
      unit_price: product.unit_price ?? '',
      tax_rate: product.tax_rate ?? '19',
      unit: product.unit || 'piece',
      stock_quantity: product.stock_quantity ?? '',
      active: product.active != null ? Boolean(product.active) : true,
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingProduct(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.name.trim()) {
      toast.error('Le nom du produit est requis')
      return
    }

    const payload = {
      ...form,
      unit_price: form.unit_price === '' ? 0 : Number(form.unit_price),
      tax_rate: form.tax_rate === '' ? 0 : Number(form.tax_rate),
      stock_quantity: form.stock_quantity === '' ? null : Number(form.stock_quantity),
      active: form.active ? 1 : 0,
    }

    try {
      if (editingProduct) {
        await api.post(`/products/${editingProduct.id}/edit`, payload)
        toast.success('Produit mis a jour')
      } else {
        await api.post('/products/create', payload)
        toast.success('Produit cree')
      }
      closeModal()
      loadProducts()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const handleDelete = async (product) => {
    if (!confirm(`Supprimer le produit "${product.name}" ?`)) return

    try {
      await api.delete(`/products/${product.id}/delete`)
      toast.success('Produit supprime')
      loadProducts()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const formatPrice = (value) => {
    const amount = Number(value || 0)
    return `${amount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TND`
  }

  const getStockStatus = (quantity) => {
    const qty = Number(quantity || 0)
    if (qty > 10) return { label: 'En stock', color: 'badge-success' }
    if (qty > 0) return { label: 'Stock faible', color: 'badge-warning' }
    return { label: 'Rupture', color: 'badge-danger' }
  }

  const getTypeColor = (type) => {
    const types = {
      product: 'badge-info',
      service: 'bg-purple-100 text-purple-800',
    }
    return types[type?.toLowerCase()] || 'badge-gray'
  }

  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize))
  const startItem = total === 0 ? 0 : (filters.currentPage - 1) * filters.pageSize + 1
  const endItem = Math.min(filters.currentPage * filters.pageSize, total)

  const updateFilter = (key, value, resetPage = true) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(resetPage ? { currentPage: 1 } : {}),
    }))
  }

  const resetFilters = () => {
    setFilters(defaultFilters)
  }

  const goToPage = (page) => {
    setFilters((prev) => ({
      ...prev,
      currentPage: Math.min(Math.max(page, 1), totalPages),
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Produits & Services</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Gerez votre catalogue avec recherche, filtres et pagination.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nouveau produit
        </button>
      </div>

      <div className="bg-[var(--surface)] rounded-xl shadow border border-[var(--border)] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input
              className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface2)] focus:bg-[var(--surface)] transition-colors"
              placeholder="Rechercher..."
              value={filters.searchInput}
              onChange={(e) => updateFilter('searchInput', e.target.value, false)}
            />
          </div>

          <div className="w-px h-5 bg-[var(--border)]" />

          <select
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-28"
            value={filters.type}
            onChange={(e) => updateFilter('type', e.target.value)}
          >
            <option value="">Type</option>
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <select
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-28"
            value={filters.stockStatus}
            onChange={(e) => updateFilter('stockStatus', e.target.value)}
          >
            <option value="">Stock</option>
            <option value="in_stock">En stock</option>
            <option value="low_stock">Stock faible</option>
            <option value="out_of_stock">Rupture</option>
          </select>

          <div className="flex items-center gap-1 flex-shrink-0">
            <select
              className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors w-28"
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value, false)}
            >
              <option value="created_at">Date</option>
              <option value="name">Nom</option>
              <option value="reference">Ref</option>
              <option value="unit_price">Prix</option>
              <option value="stock_quantity">Stock</option>
            </select>
            <button
              type="button"
              onClick={() => updateFilter('sortDir', filters.sortDir === 'DESC' ? 'ASC' : 'DESC', false)}
              className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] hover:bg-[var(--surface)] hover:border-[var(--border2)] transition-colors"
              title={filters.sortDir === 'DESC' ? 'Descendant' : 'Ascendant'}
            >
              {filters.sortDir === 'DESC'
                ? <ArrowDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                : <ArrowUp className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              }
            </button>
          </div>

          <div className="w-px h-5 bg-[var(--border)]" />

          <div className="flex-shrink-0 w-44">
            <PriceRangeSlider
              min={filters.minPrice}
              max={filters.maxPrice}
              onChange={updateFilter}
            />
          </div>

          <div className="w-px h-5 bg-[var(--border)]" />

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <select
              className="py-2 px-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors w-20"
              value={filters.pageSize}
              onChange={(e) => updateFilter('pageSize', Number(e.target.value))}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <button
              type="button"
              onClick={resetFilters}
              className="py-2 px-3 text-sm text-[var(--text-secondary)] border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] hover:border-[var(--border2)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
            >
              Reinitialiser
            </button>
          </div>

          <div className="ml-auto text-xs text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            {total > 0 ? `${total} resultats` : 'Aucun resultat'}
          </div>
        </div>
      </div>

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] rounded-lg shadow p-4 border border-[var(--border)]">
            <div className="text-sm text-[var(--text-muted)]">Total matching</div>
            <div className="text-2xl font-bold text-[var(--text-primary)]">{total}</div>
          </div>
          <div className="bg-[var(--surface)] rounded-lg shadow p-4 border border-[var(--border)]">
            <div className="text-sm text-[var(--text-muted)]">Page actuelle</div>
            <div className="text-2xl font-bold text-[#7c3aed]">{filters.currentPage} / {totalPages}</div>
          </div>
          <div className="bg-[var(--surface)] rounded-lg shadow p-4 border border-[var(--border)]">
            <div className="text-sm text-[var(--text-muted)]">Produits affiches</div>
            <div className="text-2xl font-bold text-[#10b981]">{products.length}</div>
          </div>
        </div>
      )}

      <div className="bg-[var(--surface)] rounded-lg shadow border border-[var(--border)] overflow-hidden">
        {loading ? (
          <div className="py-12">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <div className="text-[#ef4444] bg-red-50 rounded-lg p-4 border border-[#ef4444]/30">
              <p className="font-medium">{error}</p>
              <button
                onClick={loadProducts}
                className="mt-2 text-sm text-[#7c3aed] hover:text-blue-800 underline"
              >
                Reessayer
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1300px] table-fixed">
              <thead>
                <tr className="bg-[var(--surface2)] border-b-2 border-[var(--border)]">
                  <th className="py-4 px-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)] w-[100px]">
                    Ref.
                  </th>
                  <th className="py-4 px-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)]">
                    Nom
                  </th>
                  <th className="py-4 px-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)] w-[120px]">
                    Type
                  </th>
                  <th className="py-4 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)] w-[140px]">
                    Prix
                  </th>
                  <th className="py-4 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)] w-[100px]">
                    TVA
                  </th>
                  <th className="py-4 px-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)] w-[100px]">
                    Unite
                  </th>
                  <th className="py-4 px-4 text-center text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider border-r border-[var(--border)] w-[100px]">
                    Stock
                  </th>
                  <th className="py-4 px-4 text-center text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider w-[120px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="text-4xl">📦</div>
                        <p className="text-[var(--text-subtle)] font-medium">Aucun produit</p>
                        <p className="text-sm text-[var(--text-subtle)]">
                          Ajustez vos filtres ou creez votre premier produit.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const stockStatus = getStockStatus(product.stock_quantity)
                    const typeColor = getTypeColor(product.type)
                    const isSelected = selectedProduct === product.id

                    return (
                      <Fragment key={product.id}>
                        <tr
                          className={`hover:bg-blue-50 transition-colors duration-150 cursor-pointer border-b border-[var(--border)] ${isSelected ? 'bg-blue-50' : ''}`}
                          onClick={() => setSelectedProduct(isSelected ? null : product.id)}
                        >
                          <td className="py-4 px-4 text-sm font-mono text-[var(--text-secondary)] border-r border-[var(--border)]">
                            {product.reference || '-'}
                          </td>
                          <td className="py-4 px-4 border-r border-[var(--border)]">
                            <div className="font-medium text-[var(--text-primary)]">{product.name}</div>
                            {product.description && (
                              <div className="text-xs text-[var(--text-muted)] truncate max-w-xs">
                                {product.description}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-4 border-r border-[var(--border)]">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColor}`}>
                              {product.type || 'Non defini'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right font-medium text-[var(--text-primary)] border-r border-[var(--border)]">
                            {formatPrice(product.unit_price)}
                          </td>
                          <td className="py-4 px-4 text-right text-sm text-[var(--text-secondary)] border-r border-[var(--border)]">
                            {product.tax_rate != null ? `${Number(product.tax_rate).toFixed(2)}%` : '-'}
                          </td>
                          <td className="py-4 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)] truncate">
                            {product.unit || '-'}
                          </td>
                          <td className="py-4 px-4 border-r border-[var(--border)]">
                            <div className="flex flex-col items-center">
                              <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium ${stockStatus.color}`}>
                                {product.stock_quantity == null ? '-' : product.stock_quantity}
                              </span>
                              <span className="text-xs text-[var(--text-muted)] mt-1">{stockStatus.label}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                className="p-1.5 text-[var(--text-subtle)] hover:text-[#7c3aed] hover:bg-blue-50 rounded transition-colors"
                                title="Voir les details"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelectedProduct(isSelected ? null : product.id)
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                className="p-1.5 text-[var(--text-subtle)] hover:text-[#f59e0b] hover:bg-yellow-50 rounded transition-colors"
                                title="Modifier"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openEdit(product)
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                className="p-1.5 text-[var(--text-subtle)] hover:text-[#ef4444] hover:bg-red-50 rounded transition-colors"
                                title="Supprimer"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDelete(product)
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isSelected && (
                          <tr key={`${product.id}-details`} className="bg-[var(--surface2)]">
                            <td colSpan="8" className="px-4 py-4 border-b border-[var(--border)]">
                              <div className="space-y-4">
                                {/* Section: Identite */}
                                <div>
                                  <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-2">Identite</h4>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                     <div>
                                       <div className="text-[var(--text-muted)]">Reference</div>
                                       <div className="font-medium">{product.reference || '-'}</div>
                                     </div>
                                     <div>
                                       <div className="text-[var(--text-muted)]">Type</div>
                                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(product.type)}`}>
                                         {product.type || '-'}
                                       </span>
                                     </div>
                                     <div>
                                       <div className="text-[var(--text-muted)]">Unite</div>
                                       <div className="font-medium">{product.unit || '-'}</div>
                                     </div>
                                     <div>
                                       <div className="text-[var(--text-muted)]">Statut</div>
                                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.active ? 'badge-success' : 'badge-danger'}`}>
                                         {product.active ? 'Actif' : 'Inactif'}
                                       </span>
                                     </div>
                                   </div>
                                 </div>
 
                                 {/* Section: Prix & TVA */}
                                 <div>
                                   <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-2">Prix & TVA</h4>
                                   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                                    <div>
                                      <div className="text-[var(--text-muted)]">Prix unitaire HT</div>
                                      <div className="font-semibold text-[var(--text-primary)]">{formatPrice(product.unit_price)}</div>
                                    </div>
                                    <div>
                                      <div className="text-[var(--text-muted)]">TVA</div>
                                      <div className="font-medium">{product.tax_rate != null ? `${Number(product.tax_rate).toFixed(1)}%` : '-'}</div>
                                    </div>
                                    <div>
                                      <div className="text-[var(--text-muted)]">Prix TTC</div>
                                      <div className="font-semibold text-[var(--text-primary)]">{formatPrice(Number(product.unit_price) * (1 + Number(product.tax_rate || 0) / 100))}</div>
                                    </div>
                                  </div>
                                </div>

                                {/* Section: Stock */}
                                <div>
                                  <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-2">Stock</h4>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                      <div className="text-[var(--text-muted)]">Quantite en stock</div>
                                      <div className="font-medium">
                                        {product.stock_quantity != null ? product.stock_quantity : 'Non applicable (service)'}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[var(--text-muted)]">Statut stock</div>
                                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStockStatus(product.stock_quantity).color}`}>
                                        {getStockStatus(product.stock_quantity).label}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Section: Description */}
                                {product.description && (
                                  <div>
                                    <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-2">Description</h4>
                                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{product.description}</p>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        currentPage={filters.currentPage}
        totalPages={totalPages}
        total={total}
        pageSize={filters.pageSize}
        startItem={startItem}
        endItem={endItem}
        onPageChange={goToPage}
        onPageSizeChange={(size) => updateFilter('pageSize', size)}
      />

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold">
                  {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  {editingProduct ? 'Modifiez les informations du produit.' : 'Remplissez les champs pour creer un produit.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--surface2)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              {/* Section 1: Identite */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-3">
                  Identite du produit
                </h3>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">Nom *</label>
                    <input
                      className="input-field"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Reference</label>
                    <input
                      className="input-field"
                      value={form.reference}
                      onChange={(e) => setForm({ ...form, reference: e.target.value })}
                      placeholder="Ex: PROD-001"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Type</label>
                    <select
                      className="input-field"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                      {TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Unite</label>
                    <select
                      className="input-field"
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    >
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Prix & TVA */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-3">
                  Prix & TVA
                </h3>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">Prix unitaire (TND)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="input-field"
                      value={form.unit_price}
                      onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">TVA (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      className="input-field"
                      value={form.tax_rate}
                      onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Stock */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-3">
                  Gestion du stock
                </h3>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">Quantite en stock</label>
                    <input
                      type="number"
                      min="0"
                      className="input-field"
                      value={form.stock_quantity}
                      onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                      placeholder="Laisser vide si service"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(e) => setForm({ ...form, active: e.target.checked })}
                        className="rounded border-[var(--border2)]"
                      />
                      Produit actif
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 4: Description */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-3">
                  Description
                </h3>
                <textarea
                  rows="3"
                  className="input-field"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Description detaillee du produit ou service..."
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-[var(--border)] pt-4">
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Annuler
                </button>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  {editingProduct ? 'Mettre a jour' : 'Creer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
