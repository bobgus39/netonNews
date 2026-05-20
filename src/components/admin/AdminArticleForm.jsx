import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { articlesAPI, categoriesAPI } from '../../services/api'
import { getImageUrl } from '../../utils/helpers'
import { generateCorporateImage } from '../../utils/corporateImage'

export default function AdminArticleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const fileRef = useRef(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [isAutoImage, setIsAutoImage] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [form, setForm] = useState({
    title: '', subtitle: '', summary: '', content: '',
    author: '', category_id: '', is_featured: false,
    image_caption: '', tags: [],
  })

  useEffect(() => {
    categoriesAPI.getAll().then(res => setCategories(res.data))
    if (isEdit) {
      articlesAPI.getById(id).then(res => {
        const article = res.data
        if (!article) return
        setForm({
          title: article.title || '', subtitle: article.subtitle || '',
          summary: article.summary || '', content: article.content || '',
          author: article.author || '', category_id: String(article.category_id || ''),
          is_featured: Boolean(article.is_featured), image_caption: article.image_caption || '',
          tags: article.tags || [],
        })
        if (article.image_url) {
          setImagePreview(getImageUrl(article.image_url))
          setIsAutoImage(false)
        } else {
          setIsAutoImage(true)
        }
      })
    } else {
      setIsAutoImage(true)
    }
  }, [id])

  // Auto-generate corporate image when category changes and no manual image exists
  useEffect(() => {
    if (!form.category_id || !isAutoImage) return
    const cat = categories.find(c => String(c.id) === form.category_id)
    if (!cat) return
    generateCorporateImage(cat).then(({ file, preview }) => {
      setImageFile(file)
      setImagePreview(preview)
    })
  }, [form.category_id, isAutoImage, categories])

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setIsAutoImage(false)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
    setImageFile(null)
    setIsAutoImage(true)
  }

  const addTag = () => {
    const tag = tagInput.trim()
    if (tag && !form.tags.includes(tag)) set('tags', [...form.tags, tag])
    setTagInput('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { alert('El título es obligatorio'); return }
    if (!form.content.trim()) { alert('El contenido es obligatorio'); return }
    setLoading(true)
    try {
      const data = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'tags') data.append('tags', JSON.stringify(v))
        else data.append(k, v)
      })
      if (imageFile) data.append('image', imageFile)
      if (isEdit) await articlesAPI.update(id, data)
      else await articlesAPI.create(data)
      navigate('/admin/articulos')
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar')
    } finally { setLoading(false) }
  }

  const Field = ({ label, required, children, hint }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  )

  const inputClass = "w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-400 transition-all"

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {isEdit ? 'Editar noticia' : 'Nueva noticia'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Imagen */}
        <Field label="Imagen principal">
          <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-4 cursor-pointer hover:border-brand-400 transition-colors"
            onClick={() => fileRef.current.click()}>
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                {isAutoImage && (
                  <div className="absolute top-2 left-2 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-lg backdrop-blur-sm">
                    Imagen corporativa · Haz clic para cambiar
                  </div>
                )}
                <button type="button"
                  onClick={e => { e.stopPropagation(); handleRemoveImage() }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center hover:bg-red-600">✕</button>
              </div>
            ) : (
              <div className="text-center py-6 text-gray-400">
                <p className="text-3xl mb-2">📷</p>
                <p className="text-sm">Haz clic para subir imagen</p>
                <p className="text-xs mt-1">JPG, PNG o WebP — máx. 5 MB</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
          {imagePreview && !isAutoImage && (
            <input className={`${inputClass} mt-2`} placeholder="Pie de foto (opcional)"
              value={form.image_caption} onChange={e => set('image_caption', e.target.value)} />
          )}
        </Field>

        {/* Categoría + Destacada */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Categoría">
            <select value={form.category_id} onChange={e => set('category_id', e.target.value)} className={inputClass}>
              <option value="">Sin categoría</option>
              {categories.map(cat => <option key={cat.id} value={String(cat.id)}>{cat.name}</option>)}
            </select>
          </Field>
          <Field label="Estado">
            <label className="flex items-center gap-3 h-10 cursor-pointer">
              <div className={`relative w-10 h-6 rounded-full transition-colors ${form.is_featured ? 'bg-yellow-400' : 'bg-gray-300 dark:bg-gray-600'}`}
                onClick={() => set('is_featured', !form.is_featured)}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'left-5' : 'left-1'}`} />
              </div>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {form.is_featured ? '⭐ Destacada en portada' : 'Normal'}
              </span>
            </label>
          </Field>
        </div>

        <Field label="Título" required>
          <input className={inputClass} value={form.title} onChange={e => set('title', e.target.value)} placeholder="Título de la noticia" required />
        </Field>

        <Field label="Subtítulo / Entradilla">
          <input className={inputClass} value={form.subtitle} onChange={e => set('subtitle', e.target.value)} placeholder="Breve entradilla..." />
        </Field>

        <Field label="Resumen (para card de Instagram y buscadores)" hint="Máx. 200 caracteres. Aparece en la card de Instagram y en los resultados.">
          <textarea className={`${inputClass} resize-none`} rows={3} value={form.summary}
            onChange={e => set('summary', e.target.value)} placeholder="Escribe un resumen breve..." maxLength={200} />
        </Field>

        <Field label="Autor / Firma">
          <input className={inputClass} value={form.author} onChange={e => set('author', e.target.value)} placeholder="Ej: Ana García, Redacción..." />
        </Field>

        <Field label="Contenido del artículo" required hint="Puedes usar HTML: <p>, <h2>, <h3>, <strong>, <em>, <blockquote>, <ul>, <li>">
          <textarea className={`${inputClass} font-mono resize-y`} rows={14} value={form.content}
            onChange={e => set('content', e.target.value)} placeholder="Escribe el cuerpo completo de la noticia..." required />
        </Field>

        {/* Tags */}
        <Field label="Etiquetas">
          <div className="flex gap-2 mb-2">
            <input className={`${inputClass} flex-1`} value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              placeholder="Añadir etiqueta..." />
            <button type="button" onClick={addTag}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              Añadir
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.tags.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                {tag}
                <button type="button" onClick={() => set('tags', form.tags.filter(t => t !== tag))}
                  className="text-gray-400 hover:text-red-500 transition-colors leading-none">✕</button>
              </span>
            ))}
          </div>
        </Field>

        <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-60">
            {loading ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Publicar noticia'}
          </button>
          <button type="button" onClick={() => navigate('/admin/articulos')}
            className="px-6 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
