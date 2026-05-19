import { Spinner } from '@heroui/react'

export default function LoadingSpinner({ label = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Spinner size="lg" />
      <p className="text-gray-500 dark:text-gray-400 text-sm">{label}</p>
    </div>
  )
}

export function ArticleCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-gray-200 dark:bg-gray-700 rounded-xl aspect-video mb-3" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-2" />
      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-full mb-1" />
      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-1" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
    </div>
  )
}
