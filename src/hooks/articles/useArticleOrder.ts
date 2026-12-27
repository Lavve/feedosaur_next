import { useRouter } from 'next/navigation'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import { sendSettings } from '@/lib/api/client'
import type { ArticleOrder } from '@/types/articles'

export const useArticleOrder = () => {
  const router = useRouter()
  const { showSaveFailed } = useSaveMessages()

  return async (articleOrder: ArticleOrder) => {
    try {
      await sendSettings({ articleOrder })
      router.refresh()
    } catch {
      showSaveFailed()
    }
  }
}
