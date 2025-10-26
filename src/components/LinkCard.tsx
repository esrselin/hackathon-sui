import { ExternalLink } from 'lucide-react'

interface LinkCardProps {
  title: string
  url: string
  description?: string
  icon?: string
}

export default function LinkCard({ title, url, description, icon }: LinkCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block p-4 bg-white rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all duration-200 group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {icon && (
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <img src={icon} alt={title} className="w-6 h-6" />
            </div>
          )}
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {title}
            </h3>
            {description && (
              <p className="text-sm text-gray-600 mt-1">{description}</p>
            )}
            <p className="text-xs text-gray-500 mt-1 truncate">{url}</p>
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-primary-600 transition-colors flex-shrink-0 ml-2" />
      </div>
    </a>
  )
}
