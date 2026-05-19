import { useState, useEffect, useCallback } from 'react'
import { articlesAPI } from '../services/api'

export function useArticles(params = {}) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 })

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await articlesAPI.getAll(params)
      setArticles(res.data.articles)
      setPagination(res.data.pagination)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(params)])

  useEffect(() => { fetchArticles() }, [fetchArticles])

  return { articles, loading, error, pagination, refetch: fetchArticles }
}

export function useFeaturedArticles() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    articlesAPI.getFeatured()
      .then(res => setArticles(res.data))
      .finally(() => setLoading(false))
  }, [])

  return { articles, loading }
}

export function useArticle(slug) {
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setError(null)
    articlesAPI.getBySlug(slug)
      .then(res => setArticle(res.data))
      .catch(err => setError(err.response?.data?.message || 'Artículo no encontrado'))
      .finally(() => setLoading(false))
  }, [slug])

  return { article, loading, error }
}
