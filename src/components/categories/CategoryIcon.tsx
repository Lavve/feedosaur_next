import SellOutlined from '@mui/icons-material/SellOutlined'
import { CATEGORY_COLORS } from '@/constants/categories'
import { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'
import type { CategoryIconProps } from '@/types/components'

/** Without a color it looks like the text beside it. */
const CategoryIcon = ({ color, icon, size = 20 }: CategoryIconProps) => {
  const Icon = (icon && CATEGORY_ICONS[icon]) || SellOutlined
  const tones = color && CATEGORY_COLORS[color]
  return (
    <Icon
      // With style, since a chip sets the color of its icon
      style={{
        fontSize: size,
        color: tones ? `light-dark(${tones.light}, ${tones.dark})` : 'inherit',
      }}
    />
  )
}

export default CategoryIcon
