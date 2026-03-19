export default function Loading({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
      <p className="text-gray-500">{message}</p>
    </div>
  )
}

export function LoadingInline() {
  return (
    <div className="inline-flex items-center gap-2 text-gray-500">
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
      <span>Loading...</span>
    </div>
  )
}
